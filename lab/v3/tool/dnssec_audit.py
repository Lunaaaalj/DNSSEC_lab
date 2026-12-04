#!/usr/bin/env python3
"""
dnssec_audit.py -- verificador DNSSEC de la Actividad 4.

Recorre la jerarquía de forma iterativa (sin recursivo intermedio) desde la raíz
hasta cada dominio consultado y verifica, por zona:

  * DNSKEY : algoritmo (autorizado o no), tipo (KSK/ZSK), uso, tamaño y estado
             (válida / expirada / inválida / sin uso).
  * RRSIG  : qué llave firma cada RRset, autor (signer), inicio y expiración,
             validez criptográfica.
  * NSEC/NSEC3/NSEC3PARAM : qué mecanismo de negación usa y sus parámetros.
  * DS     : si el DS del padre corresponde a una DNSKEY del hijo y si esa
             llave firma el DNSKEY RRset -> integridad de la cadena de confianza.
  * TTL    : TTL de cada registro y coherencia con las firmas (RFC 4034/4035/9077).
  * Zone walking con NSEC y su mitigación (parcial) con NSEC3.

Uso (dentro del namespace del laboratorio):
  ./lab.sh exec python3 tool/dnssec_audit.py audit   --out evidence/
  ./lab.sh exec python3 tool/dnssec_audit.py walk    epsilon.signed delta.signed
  ./lab.sh exec python3 tool/dnssec_audit.py resolvers
  ./lab.sh exec python3 tool/dnssec_audit.py audit www.beta.signed   (un dominio)
"""
from __future__ import annotations

import argparse
import csv
import datetime as dt
import json
import os
import random
import re
import string
import sys
import time
from dataclasses import dataclass, field

import dns.dnssec
import dns.flags
import dns.message
import dns.name
import dns.query
import dns.rcode
import dns.rdataclass
import dns.rdatatype as T
import dns.rrset

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT_IP = "172.30.0.10"
RESOLVERS = {"recursive1 (sin validación)": "172.30.0.100",
             "recursive2 (valida DNSSEC)": "172.30.0.200"}
NOW = time.time()

# ---------------------------------------------------------------------------
# Política de algoritmos: RFC 8624 (§3.1) actualizado por RFC 9905 (SHA-1).
# ---------------------------------------------------------------------------
ALGS = {
    1: ("RSAMD5", "RSA", False, "MUST NOT (RFC 8624)"),
    3: ("DSA", "DSA", False, "MUST NOT (RFC 8624)"),
    5: ("RSASHA1", "RSA", False, "MUST NOT firmar; validar como no soportado (RFC 9905)"),
    6: ("DSA-NSEC3-SHA1", "DSA", False, "MUST NOT (RFC 8624)"),
    7: ("RSASHA1-NSEC3-SHA1", "RSA", False, "MUST NOT firmar; validar como no soportado (RFC 9905)"),
    8: ("RSASHA256", "RSA", True, "MUST (RFC 8624)"),
    10: ("RSASHA512", "RSA", True, "NOT RECOMMENDED firmar / MUST validar (RFC 8624)"),
    12: ("ECC-GOST", "GOST", False, "MUST NOT (RFC 8624)"),
    13: ("ECDSAP256SHA256", "Curva elíptica", True, "MUST (RFC 8624)"),
    14: ("ECDSAP384SHA384", "Curva elíptica", True, "MAY firmar / RECOMMENDED validar (RFC 8624)"),
    15: ("ED25519", "Curva elíptica", True, "RECOMMENDED (RFC 8624)"),
    16: ("ED448", "Curva elíptica", True, "MAY firmar / RECOMMENDED validar (RFC 8624)"),
}
DIGESTS = {1: ("SHA-1", False, "MUST NOT crear (RFC 8624/9905)"),
           2: ("SHA-256", True, "MUST (RFC 8624)"),
           4: ("SHA-384", True, "MAY (RFC 8624)")}
MIN_RSA_BITS = 2048


def alg_name(a): return ALGS.get(a, (f"ALG{a}",))[0]
def alg_ok(a): return ALGS.get(a, (None, None, False))[2]
def ts(t): return dt.datetime.fromtimestamp(t, dt.timezone.utc).strftime("%Y-%m-%d %H:%M")
def N(s): return dns.name.from_text(s)
def zname(n): return "." if n == dns.name.root else n.to_text().rstrip(".")


# ---------------------------------------------------------------------------
# Consultas
# ---------------------------------------------------------------------------
def ask(server, qname, rdtype, rd=False, timeout=2.0):
    q = dns.message.make_query(qname, rdtype, want_dnssec=True, payload=1232)
    if not rd:
        q.flags &= ~dns.flags.RD
    try:
        r = dns.query.udp(q, server, timeout=timeout)
        if r.flags & dns.flags.TC:
            r = dns.query.tcp(q, server, timeout=timeout)
        return r
    except Exception:
        return None


def split(msg, sections=("answer", "authority")):
    """Agrupa un mensaje en {(owner, tipo): RRset} y {(owner, tipo cubierto): RRSIG}."""
    data, sigs = {}, {}
    for sec in sections:
        for rr in getattr(msg, sec):
            if rr.rdtype == T.RRSIG:
                sigs.setdefault((rr.name, rr.covers), dns.rrset.RRset(rr.name, rr.rdclass, T.RRSIG, rr.covers))
                for r in rr:
                    sigs[(rr.name, rr.covers)].add(r, rr.ttl)
            else:
                data[(rr.name, rr.rdtype)] = rr
    return data, sigs


# ---------------------------------------------------------------------------
# Modelo
# ---------------------------------------------------------------------------
@dataclass
class Zone:
    name: dns.name.Name
    server: str
    parent: "Zone | None" = None
    ds: dns.rrset.RRset | None = None
    ds_sig: dns.rrset.RRset | None = None
    denial_at_parent: dict = field(default_factory=dict)   # prueba de no-DS
    data: dict = field(default_factory=dict)
    sigs: dict = field(default_factory=dict)
    keys: list = field(default_factory=list)
    rrsigs: list = field(default_factory=list)
    ds_checks: list = field(default_factory=list)
    denial: dict = field(default_factory=dict)
    ttl: list = field(default_factory=list)
    status: str = "?"
    reasons: list = field(default_factory=list)
    issues: list = field(default_factory=list)
    queried: list = field(default_factory=list)

    @property
    def label(self): return zname(self.name)

    @property
    def dnskey(self): return self.data.get((self.name, T.DNSKEY))

    @property
    def signed(self): return self.dnskey is not None


class Auditor:
    def __init__(self, root_ip=ROOT_IP, anchor=None):
        self.zones: dict[dns.name.Name, Zone] = {}
        self.root = Zone(dns.name.root, root_ip)
        self.zones[dns.name.root] = self.root
        self.anchor = anchor or load_anchor()
        self.answers = []

    # -- descubrimiento iterativo ------------------------------------------
    def discover(self, target):
        qname = N(target)
        z = self.root
        for _ in range(16):
            r = ask(z.server, qname, T.A)
            if r is None:
                z.issues.append(f"sin respuesta de {z.server} para {qname}")
                return
            ns = [rr for rr in r.authority if rr.rdtype == T.NS]
            if not r.answer and ns and not (r.flags & dns.flags.AA) and ns[0].name != z.name:
                child = ns[0].name
                if child not in self.zones:
                    glue = {rr.name: rr[0].address for rr in r.additional if rr.rdtype == T.A}
                    ip = glue.get(ns[0][0].target)
                    c = Zone(child, ip, parent=z)
                    d, s = split(r, ("authority",))
                    c.ds, c.ds_sig = d.get((child, T.DS)), s.get((child, T.DS))
                    c.denial_at_parent = {"data": {k: v for k, v in d.items() if k[1] in (T.NSEC, T.NSEC3)},
                                          "sigs": {k: v for k, v in s.items() if k[1] in (T.NSEC, T.NSEC3)}}
                    self.zones[child] = c
                z = self.zones[child]
                continue
            d, s = split(r)
            z.data.update(d); z.sigs.update(s)
            z.queried.append(target)
            self.answers.append((target, z.label, dns.rcode.to_text(r.rcode()),
                                 [rr.to_text() for rr in r.answer if rr.rdtype != T.RRSIG]))
            return

    def collect(self):
        """Por cada zona: DNSKEY, SOA, NS, NSEC3PARAM y una prueba de inexistencia."""
        for z in self.zones.values():
            if not z.server:
                continue
            for t in (T.DNSKEY, T.SOA, T.NS, T.NSEC3PARAM):
                self.merge(z, ask(z.server, z.name, t))
            probe = dns.name.Name(("zz-no-existe-" + "".join(random.choices(string.ascii_lowercase, k=6)),) + z.name.labels)
            r = ask(z.server, probe, T.A)
            if r is not None:
                self.merge(z, r)
                z.denial["probe"] = (probe.to_text(), dns.rcode.to_text(r.rcode()))

    @staticmethod
    def merge(z, r):
        """La sección answer manda; authority solo completa. El SOA de authority
        (respuestas NXDOMAIN/NODATA) lleva el TTL negativo = min(TTL, MINIMUM)
        (RFC 2308 §3), así que se guarda aparte para no sustituir el SOA real."""
        if r is None:
            return
        d, s = split(r, ("answer",))
        z.data.update(d); z.sigs.update(s)
        d, s = split(r, ("authority",))
        neg = d.pop((z.name, T.SOA), None); s.pop((z.name, T.SOA), None)
        if neg is not None and r.rcode() in (dns.rcode.NOERROR, dns.rcode.NXDOMAIN) and not r.answer:
            z.denial["ttl_negativo"] = neg.ttl
        for k, v in d.items(): z.data.setdefault(k, v)
        for k, v in s.items(): z.sigs.setdefault(k, v)

    # -- verificación ----------------------------------------------------
    def keyset(self, z):
        return {z.name: z.dnskey} if z.dnskey else {}

    def check_sig(self, rrset, sig, keyset):
        """Devuelve (cripto_ok, tiempo_ok, motivo). Separa la verificación
        criptográfica de la temporal para poder distinguir 'expirada' de 'inválida'."""
        mid = (sig.inception + sig.expiration) / 2
        try:
            dns.dnssec.validate_rrsig(rrset, sig, keyset, now=mid, policy=dns.dnssec.allow_all_policy)
            crypto, why = True, "firma correcta"
        except Exception as e:
            crypto, why = False, f"firma inválida: {e}"
        time_ok = sig.inception <= NOW <= sig.expiration
        if crypto and not time_ok:
            why = "EXPIRADA" if NOW > sig.expiration else "aún no válida"
        return crypto, time_ok, why

    def audit_zone(self, z: Zone):
        ks = self.keyset(z)
        keyinfo = {}
        if z.dnskey:
            for k in z.dnskey:
                tag = dns.dnssec.key_id(k)
                bits = key_bits(k)
                problems = []
                if not alg_ok(k.algorithm):
                    problems.append(f"algoritmo no autorizado {alg_name(k.algorithm)}: {ALGS.get(k.algorithm, ('', '', '', 'no asignado'))[3]}")
                if ALGS.get(k.algorithm, ("", ""))[1] == "RSA" and bits < MIN_RSA_BITS:
                    problems.append(f"RSA de {bits} bits < {MIN_RSA_BITS}")
                if k.flags & 0x0080:
                    problems.append("llave REVOCADA (RFC 5011)")
                if k.protocol != 3:
                    problems.append("protocolo != 3")
                keyinfo[tag] = {"zona": z.label, "tag": tag, "flags": k.flags,
                                "rol": "KSK" if k.flags & 1 else "ZSK",
                                "algoritmo": f"{k.algorithm} {alg_name(k.algorithm)}",
                                "familia": ALGS.get(k.algorithm, ("", "desconocida"))[1],
                                "autorizado": alg_ok(k.algorithm), "bits": bits,
                                "ttl": z.dnskey.ttl, "firma": [], "problemas": problems}
        # RRSIG de todos los RRsets recolectados
        for (owner, rtype), rrset in sorted(z.data.items(), key=lambda kv: (kv[0][0].to_text(), kv[0][1])):
            sigset = z.sigs.get((owner, rtype))
            if rtype == T.DS and owner == z.name:
                continue   # el DS lo firma el padre
            if not sigset:
                if z.signed and not (rtype in (T.NS, T.A) and owner != z.name and is_delegation(z, owner)):
                    z.rrsigs.append({"zona": z.label, "rrset": f"{owner} {T.to_text(rtype)}", "ttl": rrset.ttl,
                                     "tag": "-", "estado": "SIN FIRMA"})
                continue
            for sig in sigset:
                crypto, time_ok, why = self.check_sig(rrset, sig, ks)
                if sig.key_tag in keyinfo:
                    keyinfo[sig.key_tag]["firma"].append((T.to_text(rtype), crypto, time_ok))
                z.rrsigs.append({
                    "zona": z.label, "rrset": f"{owner} {T.to_text(rtype)}", "ttl": rrset.ttl,
                    "ttl_original": sig.original_ttl, "algoritmo": alg_name(sig.algorithm), "tag": sig.key_tag,
                    "rol_llave": keyinfo.get(sig.key_tag, {}).get("rol", "desconocida"),
                    "autor": sig.signer.to_text(), "inicio": ts(sig.inception), "expira": ts(sig.expiration),
                    "dias_restantes": round((sig.expiration - NOW) / 86400, 1),
                    "cripto": crypto, "vigente": time_ok,
                    "estado": "VÁLIDA" if crypto and time_ok else ("EXPIRADA" if crypto else "INVÁLIDA"),
                    "detalle": why,
                    "autor_ok": sig.signer == z.name})
        # estado de cada llave
        for k in keyinfo.values():
            uses = k["firma"]
            if any(not c for _, c, _ in uses):
                k["estado"] = "INVÁLIDA"
            elif k["problemas"]:
                k["estado"] = "INVÁLIDA (política)"
            elif not uses:
                k["estado"] = "SIN USO"
            elif all(c and not t for _, c, t in uses):
                k["estado"] = "EXPIRADA"
            else:
                k["estado"] = "VÁLIDA"
            k["firma_rrsets"] = sorted({u[0] for u in uses})
            del k["firma"]
        z.keys = list(keyinfo.values())
        self.audit_denial(z)
        self.audit_ds(z)
        self.audit_ttl(z)

    def audit_denial(self, z):
        p = z.data.get((z.name, T.NSEC3PARAM))
        n3 = [rr for (o, t), rr in z.data.items() if t == T.NSEC3]
        n1 = [rr for (o, t), rr in z.data.items() if t == T.NSEC]
        d = z.denial
        if not z.signed:
            d["tipo"] = "ninguno (zona sin firmar)"
        elif p or n3:
            prm = p[0] if p else n3[0][0]
            d.update({"tipo": "NSEC3", "hash": prm.algorithm, "iteraciones": prm.iterations,
                      "sal": prm.salt.hex() or "-", "opt_out": bool(getattr(prm, "flags", 0) & 1),
                      "nsec3param": p is not None,
                      "rfc9276": prm.iterations == 0 and not prm.salt})
        elif n1:
            d.update({"tipo": "NSEC", "nsec3param": False})
        else:
            d["tipo"] = "desconocido"

    def audit_ds(self, z):
        par = z.parent
        if par is None:   # raíz: se compara contra el trust anchor
            dsset = self.anchor
            z.ds_checks = [self.ds_one(z, ds, "trust anchor") for ds in dsset]
            return
        if z.ds is None:
            proof = self.no_ds_proof(z)
            z.ds_checks = [{"zona": z.label, "padre": par.label, "ds": "(ninguno)", "funcional": False,
                            "detalle": proof}]
            return
        sig_ok = False
        for sig in (z.ds_sig or []):
            c, t, _ = self.check_sig(z.ds, sig, self.keyset(par))
            sig_ok = sig_ok or (c and t)
        z.ds_checks = [self.ds_one(z, ds, par.label, z.ds.ttl, sig_ok) for ds in z.ds]

    def ds_one(self, z, ds, parent, ttl=None, sig_ok=True):
        r = {"zona": z.label, "padre": parent, "ds": f"{ds.key_tag} {ds.algorithm} {ds.digest_type}",
             "digest": DIGESTS.get(ds.digest_type, (f"tipo {ds.digest_type}",))[0],
             "digest_autorizado": DIGESTS.get(ds.digest_type, ("", False))[1], "ttl": ttl,
             "firma_ds_padre": sig_ok, "llave": None, "coincide": False, "sep": False,
             "firma_dnskey": False, "funcional": False}
        for k in (z.dnskey or []):
            if dns.dnssec.key_id(k) == ds.key_tag and k.algorithm == ds.algorithm:
                r["llave"] = ds.key_tag
                try:
                    calc = dns.dnssec.make_ds(z.name, k, ds.digest_type, validating=True,
                                              policy=dns.dnssec.allow_all_policy)
                    r["coincide"] = calc.digest == ds.digest
                except Exception:
                    pass
                r["sep"] = bool(k.flags & 1)
                for sig in z.sigs.get((z.name, T.DNSKEY), []):
                    if sig.key_tag == ds.key_tag:
                        c, t, _ = self.check_sig(z.dnskey, sig, self.keyset(z))
                        r["firma_dnskey"] = c and t
        r["funcional"] = r["coincide"] and r["firma_dnskey"] and sig_ok
        why = []
        if r["llave"] is None: why.append("ninguna DNSKEY del hijo tiene ese key tag/algoritmo")
        elif not r["coincide"]: why.append("el digest NO coincide con la DNSKEY")
        if r["llave"] is not None and not r["firma_dnskey"]: why.append("la KSK no tiene una firma vigente sobre el DNSKEY RRset")
        if not sig_ok: why.append("RRSIG del DS en el padre no válida")
        if not r["sep"] and r["llave"] is not None: why.append("aviso: la llave no tiene el bit SEP")
        r["detalle"] = "; ".join(why) or "DS funcional (RFC 4034 §5, RFC 4035 §5.2)"
        return r

    def no_ds_proof(self, z):
        dp = z.denial_at_parent.get("data", {})
        for (o, t), rr in dp.items():
            if t == T.NSEC and o == z.name:
                return "sin DS; NSEC del padre prueba ausencia (bitmap sin DS)" if T.DS not in bitmap(rr[0]) else "NSEC contradictorio"
            if t == T.NSEC3:
                for r in rr:
                    h = dns.dnssec.nsec3_hash(z.name, r.salt, r.iterations, r.algorithm)
                    if o.labels[0].decode().upper() == h:
                        return "sin DS; NSEC3 del padre (hash exacto) prueba ausencia"
                    if r.flags & 1:
                        return "sin DS; cubierto por NSEC3 opt-out del padre"
        return "sin DS; el padre no envió prueba de inexistencia" if z.parent.signed else "sin DS (padre sin firmar)"

    def audit_ttl(self, z):
        soa = z.data.get((z.name, T.SOA))
        neg = min(soa.ttl, soa[0].minimum) if soa else None
        for (owner, rtype), rrset in z.data.items():
            notes = []
            sigs = z.sigs.get((owner, rtype), [])
            for sig in sigs:
                if rrset.ttl > sig.original_ttl:
                    notes.append("TTL > TTL original de RRSIG (RFC 4035 §5.3.3)")
                if NOW + rrset.ttl > sig.expiration:
                    notes.append("el TTL sobrevive a la firma (RFC 4033 §8 / RFC 6781 §4.4)")
            if rtype in (T.NSEC, T.NSEC3) and neg is not None and rrset.ttl != neg:
                notes.append(f"TTL negativo debería ser min(SOA TTL, MINIMUM)={neg} (RFC 9077)")
            z.ttl.append({"zona": z.label, "nombre": owner.to_text(), "tipo": T.to_text(rtype), "ttl": rrset.ttl,
                          "ttl_rrsig": sigs[0].original_ttl if sigs else "", "observacion": "; ".join(dict.fromkeys(notes)) or "OK"})
        if z.ds is not None:
            z.ttl.append({"zona": z.label, "nombre": z.name.to_text(), "tipo": "DS (en padre)", "ttl": z.ds.ttl,
                          "ttl_rrsig": z.ds_sig[0].original_ttl if z.ds_sig else "", "observacion": "OK"})

    # -- estado de la cadena (de arriba hacia abajo) --------------------
    def chain(self):
        for z in sorted(self.zones.values(), key=lambda z: len(z.name)):
            par = z.parent
            pst = par.status if par else "SECURE"
            bad_sigs = [r for r in z.rrsigs if r["estado"] != "VÁLIDA"]
            func = [c for c in z.ds_checks if c.get("funcional")]
            usable = [c for c in func if alg_ok(int(c["ds"].split()[1]))]
            if pst in ("INSECURE", "BOGUS") and par:
                z.status = pst if pst == "BOGUS" else "INSECURE"
                z.reasons.append(f"hereda estado del padre ({pst})")
            elif (par and z.ds is None) or (not par and not self.anchor):
                z.status = "INSECURE"
                z.reasons.append(z.ds_checks[0]["detalle"] if z.ds_checks else "sin DS")
                if z.signed:
                    z.issues.append("CADENA ROTA: zona firmada sin DS en el padre (isla de seguridad)")
            elif not func:
                z.status = "BOGUS"
                z.reasons += [c["detalle"] for c in z.ds_checks]
            elif not usable:
                z.status = "INSECURE"
                z.reasons.append("DS solo apunta a algoritmos no autorizados -> se trata como no soportado (RFC 4035 §5.2, RFC 9905)")
                z.issues.append("algoritmo no autorizado en la cadena")
            elif bad_sigs:
                z.status = "BOGUS"
                z.reasons.append(f"{len(bad_sigs)} RRSIG no válidas/expiradas")
            else:
                z.status = "SECURE"
                z.reasons.append("DS funcional y todas las firmas válidas")
            for k in z.keys:
                for p in k["problemas"]:
                    z.issues.append(f"DNSKEY {k['tag']}: {p}")
            if any(r["estado"] == "EXPIRADA" for r in z.rrsigs):
                z.issues.append("firmas RRSIG expiradas")
            for c in z.ds_checks:
                if c["ds"] != "(ninguno)" and not c["funcional"]:
                    z.issues.append(f"DS {c['ds']} no funcional: {c['detalle']}")
                if c["ds"] != "(ninguno)" and not c["digest_autorizado"]:
                    z.issues.append(f"DS {c['ds']}: digest {c['digest']} no autorizado")
            if z.denial.get("tipo") == "NSEC3" and not z.denial.get("rfc9276"):
                z.issues.append("NSEC3 no cumple RFC 9276 (iteraciones>0 o con sal)")

    def run(self, targets):
        for t in targets:
            self.discover(t)
        self.collect()
        for z in self.zones.values():
            self.audit_zone(z)
        self.chain()


# ---------------------------------------------------------------------------
# utilidades
# ---------------------------------------------------------------------------
def key_bits(k):
    if ALGS.get(k.algorithm, ("", ""))[1] == "RSA":
        kb = k.key
        if kb[0] == 0:
            elen = int.from_bytes(kb[1:3], "big"); mod = kb[3 + elen:]
        else:
            elen = kb[0]; mod = kb[1 + elen:]
        return len(mod.lstrip(b"\0")) * 8
    return {13: 256, 14: 384, 15: 256, 16: 456}.get(k.algorithm, len(k.key) * 8)


def bitmap(rd):
    out = set()
    for window, bits in rd.windows:
        for i, byte in enumerate(bits):
            for b in range(8):
                if byte & (0x80 >> b):
                    out.add(window * 256 + i * 8 + b)
    return out


def is_delegation(z, owner):
    return any(o == owner and t == T.NS for (o, t) in z.data) and owner != z.name


def load_anchor(path=None):
    path = path or os.path.join(HERE, "..", "run", "trust-anchor.conf")
    out = []
    try:
        txt = open(path).read()
    except OSError:
        return out
    for m in re.finditer(r'(\S+)\s+static-ds\s+(\d+)\s+(\d+)\s+(\d+)\s+"([0-9A-Fa-f]+)"', txt):
        out.append(dns.rdata.from_text("IN", "DS", f"{m[2]} {m[3]} {m[4]} {m[5]}"))
    return out


# ---------------------------------------------------------------------------
# Zone walking
# ---------------------------------------------------------------------------
def walk(server, zone, wordlist=None, max_steps=500):
    zone = N(zone)
    res = {"zona": zname(zone), "servidor": server}
    names, cur = [], zone
    for _ in range(max_steps):           # NSEC: seguir la cadena "next"
        r = ask(server, cur, T.NSEC)
        rr = r and next((x for x in r.answer if x.rdtype == T.NSEC), None)
        if rr is None:
            break
        names.append((cur.to_text(), " ".join(T.to_text(t) for t in sorted(bitmap(rr[0])))))
        cur = rr[0].next
        if cur == zone:
            break
    if names:
        res.update({"metodo": "NSEC", "enumerados": names, "completo": cur == zone,
                    "conclusion": f"zone walking EXITOSO: {len(names)} nombres en claro recorriendo la cadena NSEC"})
        return res
    # NSEC3: solo se pueden recolectar hashes; luego ataque de diccionario offline
    owners, nexts, params, queries = set(), set(), None, 0
    for i in range(400):
        q = dns.name.Name(("".join(random.choices(string.ascii_lowercase + string.digits, k=10)),) + zone.labels)
        r = ask(server, q, T.A); queries += 1
        if r is None:
            continue
        for rr in r.authority:
            if rr.rdtype == T.NSEC3:
                params = rr[0]
                owners.add(rr.name.labels[0].decode().upper())
                nexts.update(base32hex(x.next) for x in rr)
        if i >= 40 and owners and nexts <= owners:   # la cadena de hashes ya está cerrada
            break
    owners = sorted(owners | nexts)   # los "next" también son hashes de nombres existentes
    cracked = {}
    if params and wordlist:
        for w in wordlist:
            cand = dns.name.from_text(w, origin=zone) if w != "@" else zone
            h = dns.dnssec.nsec3_hash(cand, params.salt, params.iterations, params.algorithm)
            if h in owners:
                cracked[h] = cand.to_text()
    res.update({"metodo": "NSEC3", "consultas": queries, "hashes": owners, "descifrados": cracked,
                "iteraciones": params.iterations if params else None,
                "sal": params.salt.hex() if params and params.salt else "-",
                "conclusion": (f"zone walking BLOQUEADO: solo {len(owners)} hashes NSEC3; un diccionario de "
                               f"{len(wordlist or [])} palabras recupera {len(cracked)}/{len(owners)} -> NSEC3 mitiga, "
                               f"pero los nombres predecibles siguen expuestos a ataques offline")})
    return res


def base32hex(b):
    import base64
    return base64.b32hexencode(b).decode().rstrip("=").upper()


# ---------------------------------------------------------------------------
# Comparación de recursivos (punto 3)
# ---------------------------------------------------------------------------
def resolvers(targets):
    rows = []
    for t in targets:
        for label, ip in RESOLVERS.items():
            r = ask(ip, t, T.A, rd=True, timeout=4)
            if r is None:
                rows.append({"nombre": t, "recursivo": label, "rcode": "TIMEOUT", "ad": False, "respuesta": ""})
                continue
            ans = [x[0].to_text() for x in r.answer if x.rdtype == T.A]
            rows.append({"nombre": t, "recursivo": label, "rcode": dns.rcode.to_text(r.rcode()),
                         "ad": bool(r.flags & dns.flags.AD), "respuesta": " ".join(ans),
                         "ttl": r.answer[0].ttl if r.answer else ""})
    return rows


# ---------------------------------------------------------------------------
# Salida
# ---------------------------------------------------------------------------
ICON = {"SECURE": "🔒 SECURE", "INSECURE": "🔓 INSECURE", "BOGUS": "❌ BOGUS"}


def tree(a: Auditor):
    kids = {}
    for z in a.zones.values():
        if z.parent:
            kids.setdefault(z.parent.name, []).append(z)
    lines = []

    def desc(z):
        alg = sorted({k["algoritmo"].split()[1] for k in z.keys}) or ["sin firmar"]
        ds = ",".join(c["ds"].split()[0] + ("✓" if c["funcional"] else "✗") for c in z.ds_checks if c["ds"] != "(ninguno)")
        return (f"{z.label:<16} {z.server:<13} {ICON.get(z.status, z.status):<12} "
                f"{'/'.join(alg):<16} {z.denial.get('tipo', '-').split()[0]:<7} DS[{ds or '-'}]")

    def rec(z, prefix, last):
        lines.append(prefix + ("└── " if last else "├── ") + desc(z) if z.parent else desc(z))
        ch = sorted(kids.get(z.name, []), key=lambda c: c.label)
        for i, c in enumerate(ch):
            rec(c, prefix + ("    " if last else "│   ") if z.parent else "", i == len(ch) - 1)
    rec(a.root, "", True)
    return "\n".join(lines)


def dot(a: Auditor):
    color = {"SECURE": "#2e7d32", "INSECURE": "#9e9e9e", "BOGUS": "#c62828"}
    out = ["digraph dnssec {", '  rankdir=TB; node [shape=box, style="rounded,filled", fontname="monospace", fillcolor=white];']
    for z in a.zones.values():
        alg = "/".join(sorted({k["algoritmo"].split()[1] for k in z.keys})) or "sin firmar"
        out.append(f'  "{z.label}" [label="{z.label}\\n{z.status}\\n{alg}\\n{z.denial.get("tipo","").split()[0]}", color="{color.get(z.status,"black")}", penwidth=2];')
        if z.parent:
            ok = any(c["funcional"] for c in z.ds_checks)
            has = z.ds is not None
            style = 'color="#2e7d32", label="DS ✓"' if ok else ('color="#c62828", label="DS ✗"' if has else 'style=dashed, label="sin DS"')
            out.append(f'  "{z.parent.label}" -> "{z.label}" [{style}];')
    out.append("}")
    return "\n".join(out)


def metrics(a: Auditor, walks=None, res=None):
    zs = list(a.zones.values())
    keys = [k for z in zs for k in z.keys]
    sigs = [r for z in zs for r in z.rrsigs if r.get("tag") != "-"]
    dss = [c for z in zs for c in z.ds_checks if c["ds"] != "(ninguno)"]
    cnt = lambda it: {k: sum(1 for x in it if x == k) for k in sorted(set(it))}
    m = {
        "zonas": len(zs),
        "zonas_por_estado": cnt([z.status for z in zs]),
        "zonas_firmadas": sum(z.signed for z in zs),
        "zonas_con_problemas": sum(bool(z.issues) for z in zs),
        "negacion": cnt([z.denial.get("tipo", "-").split()[0] for z in zs]),
        "dnskey_total": len(keys), "dnskey_por_rol": cnt([k["rol"] for k in keys]),
        "dnskey_por_algoritmo": cnt([k["algoritmo"] for k in keys]),
        "dnskey_por_estado": cnt([k["estado"] for k in keys]),
        "rrsig_total": len(sigs), "rrsig_por_estado": cnt([s["estado"] for s in sigs]),
        "ds_total": len(dss), "ds_funcionales": sum(c["funcional"] for c in dss),
        "delegaciones_sin_ds": sum(1 for z in zs if z.parent and z.ds is None),
        "ttl_registros": sum(len(z.ttl) for z in zs),
        "ttl_observaciones": sum(1 for z in zs for t in z.ttl if t["observacion"] != "OK"),
    }
    if walks:
        m["zone_walking"] = {w["zona"]: (len(w["enumerados"]) if w["metodo"] == "NSEC" else
                                         f"{len(w['descifrados'])}/{len(w['hashes'])} hashes descifrados")
                             for w in walks}
    if res:
        m["recursivos"] = cnt([f"{r['recursivo'].split()[0]}:{r['rcode']}{'+AD' if r['ad'] else ''}" for r in res])
    return m


def compare_design(a: Auditor, res, design):
    rows = []
    for zn, exp in design["zonas"].items():
        z = a.zones.get(N(zn) if zn != "." else dns.name.root)
        if z is None:
            rows.append({"zona": zn, "campo": "existe", "esperado": True, "obtenido": False, "ok": False}); continue
        obs = {"estado": z.status,
               "algoritmo": "/".join(sorted({k["algoritmo"].split()[1] for k in z.keys})) or "-",
               "negacion": z.denial.get("tipo", "-").split()[0] if z.signed else "-",
               "ds": "funcional" if any(c["funcional"] for c in z.ds_checks) else ("ausente" if z.ds is None and z.parent else "no funcional"),
               "problemas": bool(z.issues)}
        for k, v in exp.items():
            if k in obs:
                rows.append({"zona": zn, "campo": k, "esperado": v, "obtenido": obs[k], "ok": obs[k] == v})
    for r in res or []:
        key = "rec1" if r["recursivo"].startswith("recursive1") else "rec2"
        exp = design.get("recursivos", {}).get(r["nombre"], {}).get(key)
        if exp:
            got = r["rcode"] + ("+AD" if r["ad"] else "")
            rows.append({"zona": r["nombre"], "campo": key, "esperado": exp, "obtenido": got, "ok": got == exp})
    return rows


def write_csv(path, rows):
    if not rows:
        return
    cols = list(dict.fromkeys(k for r in rows for k in r))
    with open(path, "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=cols); w.writeheader(); w.writerows(rows)


def cell(v):
    if isinstance(v, (list, tuple)):
        return ", ".join(map(str, v)) or "-"
    if v is True: return "sí"
    if v is False: return "no"
    return "" if v is None else str(v)


def table(rows, cols, widths=None):
    widths = widths or [max(len(str(c)), *(len(cell(r.get(c, ""))) for r in rows)) for c in cols]
    out = ["  ".join(str(c).upper().ljust(w) for c, w in zip(cols, widths))]
    out.append("  ".join("-" * w for w in widths))
    for r in rows:
        out.append("  ".join(cell(r.get(c, ""))[:w].ljust(w) for c, w in zip(cols, widths)))
    return "\n".join(out)


def h(t): return f"\n{'=' * 100}\n{t}\n{'=' * 100}"


def report(a, walks, res, cmp_rows, m):
    out = [f"Auditoría DNSSEC -- {ts(NOW)} UTC   (raíz {a.root.server}, trust anchor DS {', '.join(str(d.key_tag) for d in a.anchor)})"]
    out.append(h("1. ÁRBOL DNS Y CADENA DE CONFIANZA (raíz -> dominios consultados)"))
    out.append(tree(a))
    zs = sorted(a.zones.values(), key=lambda z: (len(z.name), z.label))
    out.append(h("2. DNSKEY: algoritmo, tipo, uso y estado"))
    out.append(table([k for z in zs for k in z.keys],
                     ["zona", "tag", "rol", "flags", "algoritmo", "familia", "bits", "autorizado", "ttl", "estado", "firma_rrsets", "problemas"]))
    out.append(h("3. RRSIG: llave firmante, autor y validez"))
    out.append(table([r for z in zs for r in z.rrsigs],
                     ["zona", "rrset", "tag", "rol_llave", "algoritmo", "autor", "inicio", "expira", "dias_restantes", "estado"]))
    out.append(h("4. NEGACIÓN DE EXISTENCIA: NSEC / NSEC3 / NSEC3PARAM"))
    out.append(table([{"zona": z.label, **{k: v for k, v in z.denial.items() if k != "probe"},
                       "prueba": " ".join(z.denial.get("probe", ("", "")))} for z in zs],
                     ["zona", "tipo", "nsec3param", "hash", "iteraciones", "sal", "opt_out", "rfc9276", "ttl_negativo", "prueba"]))
    out.append(h("5. DS: dependencia criptográfica padre -> hijo"))
    out.append(table([c for z in zs for c in z.ds_checks],
                     ["zona", "padre", "ds", "digest", "ttl", "llave", "coincide", "sep", "firma_dnskey", "firma_ds_padre", "funcional", "detalle"]))
    out.append(h("6. ESTADO DE CADA ZONA Y PROBLEMAS DETECTADOS"))
    for z in zs:
        out.append(f"{z.label:<16} {ICON.get(z.status, z.status):<12} {'; '.join(z.reasons)}")
        for i in dict.fromkeys(z.issues):
            out.append(f"{'':<16}   ⚠ {i}")
    out.append(h("7. TTL de cada registro"))
    out.append(table([t for z in zs for t in z.ttl], ["zona", "nombre", "tipo", "ttl", "ttl_rrsig", "observacion"]))
    if walks:
        out.append(h("8. ZONE WALKING: NSEC vs NSEC3"))
        for w in walks:
            out.append(f"[{w['zona']}] método {w['metodo']}: {w['conclusion']}")
            if w["metodo"] == "NSEC":
                for n, types in w["enumerados"]:
                    out.append(f"    {n:<36} {types}")
            else:
                out.append(f"    parámetros: iteraciones={w['iteraciones']} sal={w['sal']}  consultas={w['consultas']}")
                for hsh in w["hashes"]:
                    out.append(f"    {hsh}  ->  {w['descifrados'].get(hsh, '?? (no está en el diccionario)')}")
    if res:
        out.append(h("9. CONSULTAS CON LOS DOS RECURSIVOS"))
        out.append(table(res, ["nombre", "recursivo", "rcode", "ad", "respuesta", "ttl"]))
    if cmp_rows:
        ok = sum(r["ok"] for r in cmp_rows)
        out.append(h(f"10. DISEÑO TEÓRICO vs RESULTADO MEDIDO: {ok}/{len(cmp_rows)} coincidencias ({100 * ok / len(cmp_rows):.1f} %)"))
        bad = [r for r in cmp_rows if not r["ok"]]
        out.append(table(bad, ["zona", "campo", "esperado", "obtenido"]) if bad else "Todas las predicciones del diseño coinciden con lo medido.")
    out.append(h("11. MÉTRICAS"))
    out.append(json.dumps(m, indent=2, ensure_ascii=False))
    return "\n".join(out)


def default_targets(design):
    return design.get("objetivos", [])


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=["audit", "walk", "resolvers", "tree"])
    ap.add_argument("names", nargs="*", help="dominios a consultar (por defecto: objetivos de design.json)")
    ap.add_argument("--root", default=ROOT_IP)
    ap.add_argument("--design", default=os.path.join(HERE, "design.json"))
    ap.add_argument("--wordlist", default=os.path.join(HERE, "wordlist.txt"))
    ap.add_argument("--out", help="directorio donde guardar report.txt, CSV, JSON y DOT")
    args = ap.parse_args()

    design = json.load(open(args.design)) if os.path.exists(args.design) else {}
    targets = args.names or default_targets(design)
    words = [w.strip() for w in open(args.wordlist) if w.strip() and not w.startswith("#")] if os.path.exists(args.wordlist) else []

    if args.cmd == "resolvers":
        print(table(resolvers(targets), ["nombre", "recursivo", "rcode", "ad", "respuesta", "ttl"])); return
    if args.cmd == "walk":
        a = Auditor(args.root); a.run([f"www.{n}" for n in targets])
        for n in targets:
            w = walk(a.zones[N(n)].server, n, words)
            print(json.dumps(w, indent=2, ensure_ascii=False))
        return

    a = Auditor(args.root)
    a.run(targets)
    if args.cmd == "tree":
        print(tree(a)); return
    walk_zones = design.get("zone_walking", []) if not args.names else [z.label for z in a.zones.values() if z.signed and z.parent]
    walks = [walk(a.zones[N(w)].server, w, words) for w in walk_zones if N(w) in a.zones]
    res = resolvers(targets)
    cmp_rows = compare_design(a, res, design) if design and not args.names else []
    m = metrics(a, walks, res)
    if cmp_rows:
        m["consistencia_diseno"] = f"{sum(r['ok'] for r in cmp_rows)}/{len(cmp_rows)}"
    txt = report(a, walks, res, cmp_rows, m)
    print(txt)
    if args.out:
        os.makedirs(args.out, exist_ok=True)
        zs = list(a.zones.values())
        open(os.path.join(args.out, "report.txt"), "w").write(txt)
        open(os.path.join(args.out, "tree.txt"), "w").write(tree(a) + "\n")
        open(os.path.join(args.out, "tree.dot"), "w").write(dot(a) + "\n")
        write_csv(os.path.join(args.out, "dnskey.csv"), [k for z in zs for k in z.keys])
        write_csv(os.path.join(args.out, "rrsig.csv"), [r for z in zs for r in z.rrsigs])
        write_csv(os.path.join(args.out, "ds.csv"), [c for z in zs for c in z.ds_checks])
        write_csv(os.path.join(args.out, "ttl.csv"), [t for z in zs for t in z.ttl])
        write_csv(os.path.join(args.out, "denial.csv"), [{"zona": z.label, **{k: v for k, v in z.denial.items() if k != "probe"}} for z in zs])
        write_csv(os.path.join(args.out, "resolvers.csv"), res)
        write_csv(os.path.join(args.out, "design_vs_measured.csv"), cmp_rows)
        json.dump({"metricas": m, "zonas": {z.label: {"estado": z.status, "razones": z.reasons, "problemas": list(dict.fromkeys(z.issues))} for z in zs},
                   "zone_walking": walks}, open(os.path.join(args.out, "metrics.json"), "w"), indent=2, ensure_ascii=False)
        print(f"\n[ok] evidencias guardadas en {args.out}", file=sys.stderr)


if __name__ == "__main__":
    main()
