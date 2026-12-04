// ============================================================
//  Technical report — Activity 4
//  arXiv-style template + DNS/BIND/DNSSEC lab content
// ============================================================

#let arxiv(
  title: [],
  authors: (),
  institution: "",
  abstract: none,
  keywords: (),
  date: "",
  professor: "",
  body,
) = {
  set document(title: title, author: authors.map(a => a.name))
  set page(
    paper: "us-letter",
    margin: (x: 1.1in, y: 1in),
    numbering: "1",
    number-align: center,
  )
  set text(font: "New Computer Modern", size: 11pt, lang: "en")
  set par(justify: true, leading: 0.62em, spacing: 0.9em)

  set heading(numbering: "1.1")
  show heading: it => {
    v(1.1em, weak: true)
    it
    v(0.6em, weak: true)
  }
  show heading.where(level: 1): set text(size: 13pt, weight: "bold")
  show heading.where(level: 2): set text(size: 11.5pt, weight: "bold")
  show heading.where(level: 3): set text(
    size: 11pt,
    weight: "bold",
    style: "italic",
  )

  set math.equation(numbering: "(1)")
  show link: set text(fill: rgb("#1a4fa0"))
  show ref: set text(fill: rgb("#1a4fa0"))
  show figure.caption: set text(size: 10pt)
  show raw: set text(size: 9pt)
  show raw.where(block: true): it => block(
    width: 100%,
    fill: luma(246),
    stroke: 0.4pt + luma(210),
    inset: 7pt,
    radius: 2pt,
    breakable: true,
    it,
  )
  set enum(indent: 1em)
  set list(indent: 1em)

  align(center)[
    #v(0.5em)
    #text(size: 17pt, weight: "bold")[#title]
    #v(1.2em)
    #grid(
      columns: calc.min(authors.len(), 2) * (1fr,),
      gutter: 1.5em,
      ..authors.map(a => [
        #text(size: 12pt)[*#a.name*] \
        #text(size: 10pt)[#a.at("affiliation", default: "")]
      ]),
    )

    #v(0.8em)
    \
    #text(size: 13pt)[Professor: #professor] \ \
    #text(size: 12pt)[#institution] \
    #text(size: 12pt)[#date] \

    #v(1em)
  ]

  if abstract != none {
    pad(x: 2.2em)[
      #align(center)[#text(weight: "bold")[Abstract]]
      #v(0.3em)
      #abstract
      #if keywords.len() > 0 [
        #v(0.4em)
        *Keywords:* #keywords.join(", ")
      ]
    ]
    v(1em)
  }
  body
}

// ---------- Draft utilities ----------
#let todo(x) = text(fill: rgb("#b00020"))[\[*TODO:* #x\]]
#let evidencia(desc, cap) = figure(
  rect(
    width: 100%,
    height: 2.6cm,
    stroke: (dash: "dashed", paint: gray),
    radius: 2pt,
  )[
    #align(center + horizon)[#text(
      fill: gray,
      size: 9.5pt,
    )[Insert screenshot: #desc]]
  ],
  caption: cap,
)
#let tabla(align: left + horizon, ..args) = {
  set text(size: 9pt)
  set par(justify: false)
  table(
    stroke: none,
    align: align,
    inset: (x: 5pt, y: 4pt),
    table.hline(),
    ..args,
    table.hline(),
  )
}

#let hd(x) = text(weight: "bold")[#x]
#show figure.where(kind: table): set figure.caption(position: top)
#let captura(path, cap, lbl, w: 80%) = [#figure(
    image(path, width: w),
    caption: cap,
  )#label(lbl)]

#let ok = text(fill: rgb("#2e7d32"))[✓]
#let no = text(fill: rgb("#c62828"))[✗]
#let sec = text(fill: rgb("#2e7d32"), weight: "bold")[SECURE]
#let ins = text(fill: luma(110), weight: "bold")[INSECURE]
#let bog = text(fill: rgb("#c62828"), weight: "bold")[BOGUS]

// ============================================================
#show: arxiv.with(
  title: [Extended DNSSEC Tree, Misconfiguration Cases and a Chain-of-Trust Auditing Tool \ #text(size: 13pt, weight: "regular")[Technical report, activity 4.]],
  authors: (
    (name: "Montserrat Rodríguez Ramírez", affiliation: "A01661271"),
    (name: "Jannette Cristina Flores Rodríguez", affiliation: "A01255711"),
    (name: "Angel Eduardo Luna", affiliation: "A00842657"),
    (name: "Carolina Sarahí Sánchez Meneses", affiliation: "A00227980"),
    (name: "Elías Alejandro Corral Rodríguez", affiliation: "A01743624"),
  ),
  professor: strong("Mohd Anas Wajid"),
  institution: "Tecnológico de Monterrey",
  date: "December 3, 2026",
  abstract: [
    Starting from the signed tree of Activity 3 (version 2), which was backed up first, the private DNS
    hierarchy was extended to 17 zones served by 17 authoritative BIND 9.20.30 instances and two recursive
    resolvers (one non-validating, one validating). The root keeps its original keys, so the trust anchor is
    unchanged. The tree now includes three TLDs (`unsigned`, `signed` and `test`), four children under each of
    `unsigned` and `signed`, two new signed zones (RSASHA256 with NSEC3 and Ed25519 with NSEC), and four
    deliberately broken zones under `test`: expired signatures, a missing DS, a forbidden algorithm
    (RSASHA1) and a DS that matches no key. A Python tool built on dnspython walks the hierarchy iteratively
    from the root. It checks DNSKEY, RRSIG, NSEC/NSEC3/NSEC3PARAM, DS and TTL records, classifies every zone as
    secure, insecure or bogus, shows that NSEC allows zone walking while NSEC3 only mitigates it, and compares
    every measurement with the design. The measurements matched the design in 111 of 111 checks. We also found
    that BIND 9.20 still validates RSASHA1 by default, which goes against RFC 9905.
  ],
  keywords: ("DNSSEC", "BIND 9.20", "chain of trust", "DS", "NSEC3", "zone walking", "RFC 9905"),
)

= Introduction

The activity asked for six deliverables, which map to the sections of this report as follows:

#figure(
  tabla(
    columns: (auto, 1fr, auto),
    hd[Point], hd[Requirement], hd[Section],
    [1], [Back up version 2 of Activity 3.], [@sec:backup],
    [2], [Extend the signed tree: keep the root, add `unsigned` and a new signed `test` TLD, three new children under `unsigned` and `signed`, sign two of them under `signed`, and re-sign the parents.], [@sec:design],
    [3], [Query through the two recursive resolvers (non-validating and validating).], [@sec:resolvers],
    [4], [Configure three domains under `test` that use DNSSEC incorrectly.], [@sec:misconfig],
    [5], [Build a tool that verifies DNSKEY, RRSIG, NSEC/NSEC3/NSEC3PARAM and DS records, and demonstrates zone walking.], [@sec:tool, @sec:results],
    [6], [Check the TTL of every record, draw the tree from the root to the queried domains, verify that each DS works, and compare the metrics with the design.], [@sec:results, @sec:metrics],
  ),
  caption: [Requirements of the activity and where each one is addressed.],
) <tab:requisitos>

All artifacts are in the `lab/` directory of the repository: `lab/v2/` holds the backup and `lab/v3/` holds this
activity (zone sources, keys, build scripts, the tool and the collected evidence under `lab/v3/evidence/`).

= Backup of Activity 3, version 2 <sec:backup>

Before anything was changed, the complete Activity 3 deployment was copied from `/etc/bind/dns-lab/` into
`lab/v2/config/`: the `named.conf` of every server, the source and signed zone files, the `dsset-*` files and
the trust anchor (@tab:backup). The private keys were already stored under `lab/v2/<zone>/keys/`, but the public
`.key` files had not been kept. Since a public key is published in the zone as a DNSKEY record, each `.key` file
was rebuilt from the DNSKEY records of the signed zone files. To confirm that every rebuilt public key
belongs to its private key, `beta.signed` was re-signed with the rebuilt pair and checked with `dnssec-verify`:

```text
$ dnssec-signzone -S -K . -o beta.signed -f b.s db.beta.signed
$ dnssec-verify -o beta.signed b.s
Zone fully signed:
Algorithm: ECDSAP256SHA256: KSKs: 1 active, 0 stand-by, 0 revoked
                            ZSKs: 1 active, 0 stand-by, 0 revoked
```

#figure(
  tabla(
    columns: (auto, 1fr),
    hd[Path], hd[Content],
    [`lab/v2/config/`], [Copy of `/etc/bind/dns-lab/`: root, unsigned, alpha, signed, beta, gamma, recursive1, recursive2.],
    [`lab/v2/config/managed-keys.bind`], [Copy of `/var/cache/bind/managed-keys.bind`.],
    [`lab/v2/root/keys/`], [Root KSK 8232 and ZSK 1467 (ECDSAP256SHA256), `.private` plus rebuilt `.key`.],
    [`lab/v2/signed/keys/`], [`signed` KSK 23779 and ZSK 41363.],
    [`lab/v2/beta/keys/`], [`beta.signed` KSK 4639 and ZSK 40382.],
  ),
  caption: [Contents of the backup of Activity 3 (v2).],
) <tab:backup>

These keys are reused in Activity 4. Because the root KSK is the same, the trust anchor configured in the
validating resolver does not change:

```text
trust-anchors {
    . static-ds 8232 13 2 "992CFA2F64B30F04506FA4FF0C615B874950C69B4225CFA0775080C93C6FAB1C";
};
```

= Design of the DNS Tree <sec:design>

== Execution environment

The previous activities bound each `named` instance to a `/32` address on the host loopback interface, which
requires root privileges. In this activity the same addressing plan (`172.30.0.0/24`) runs inside an
unprivileged user, network and mount namespace (`unshare -rnm`). Inside it, the process is root for its own
network stack only. It can add the 19 addresses to its private `lo` interface and bind port 53, and it does not
touch the host network or `/etc/bind`. A private `/etc/resolv.conf` is bind-mounted into the namespace, pointing to the validating
resolver. The script `lab.sh` manages the environment (`up`, `status`, `exec`, `shell`, `down`), and `build.sh`
generates all keys, signed zones and configuration files under `lab/v3/run/`.

== Tree and addressing

@fig:arbol shows the resulting hierarchy as measured by the tool. @tab:diseno lists every zone with its
address and DNSSEC parameters, together with the security state predicted for it before any measurement.

#captura(
  "figures/arbol-dnssec.png",
  [DNS tree from the root to the queried domains, drawn by `dnssec_audit.py` (`tree.dot`). Green boxes are
    secure zones, grey boxes are insecure and red boxes are bogus. Solid green edges carry a working DS, red
    edges carry a DS that does not work, and dashed edges are delegations without a DS.],
  "fig:arbol",
  w: 100%,
)

#figure(
  tabla(
    columns: (auto, auto, auto, auto, auto, auto, auto),
    hd[Zone], hd[IP], hd[Signed], hd[Algorithm], hd[Denial], hd[DS in parent], hd[Expected],
    [`.`], [`.10`], [yes (Act. 3)], [ECDSA P-256 (13)], [NSEC3], [trust anchor], sec,
    [`unsigned`], [`.20`], [no], [–], [–], [no], ins,
    [`alpha.unsigned`], [`.30`], [no], [–], [–], [no], ins,
    [`kappa.unsigned`], [`.31`], [no], [–], [–], [no], ins,
    [`lambda.unsigned`], [`.32`], [no], [–], [–], [no], ins,
    [`mu.unsigned`], [`.33`], [no], [–], [–], [no], ins,
    [`signed`], [`.40`], [yes (Act. 3)], [ECDSA P-256 (13)], [NSEC3], [yes], sec,
    [`beta.signed`], [`.50`], [yes (Act. 3)], [ECDSA P-256 (13)], [NSEC3], [yes], sec,
    [`gamma.signed`], [`.60`], [no], [–], [–], [no], ins,
    [`delta.signed`], [`.51`], [*yes (new)*], [RSA-2048 SHA-256 (8)], [NSEC3], [yes], sec,
    [`epsilon.signed`], [`.52`], [*yes (new)*], [Ed25519 (15)], [NSEC], [yes], sec,
    [`zeta.signed`], [`.53`], [no], [–], [–], [no], ins,
    [`test`], [`.70`], [yes (new TLD)], [ECDSA P-384 (14)], [NSEC], [yes], sec,
    [`expired.test`], [`.71`], [expired sigs.], [ECDSA P-256 (13)], [NSEC], [yes], bog,
    [`nods.test`], [`.72`], [yes], [ECDSA P-256 (13)], [NSEC], [*missing*], ins,
    [`badalgo.test`], [`.73`], [yes], [*RSA-1024 SHA-1 (5)*], [NSEC], [yes], ins,
    [`wrongds.test`], [`.74`], [yes], [ECDSA P-256 (13)], [NSEC], [*wrong digest*], bog,
    [recursive1], [`.100`], table.cell(colspan: 5)[Recursive, `dnssec-validation no`],
    [recursive2], [`.200`], table.cell(colspan: 5)[Recursive, `dnssec-validation yes`, static trust anchor (KSK 8232), `disable-algorithms` for RSASHA1 (@sec:rsasha1)],
  ),
  caption: [Zones of the tree (addresses in `172.30.0.0/24`) and their expected security state.],
) <tab:diseno>

== Design decisions

*Algorithms.* The activity left the choice of algorithms open, so the new zones use algorithms that differ from the original
ECDSAP256SHA256. The `test` TLD uses ECDSAP384SHA384 (14), `delta.signed` uses RSASHA256 (8) with 2048-bit keys
and `epsilon.signed` uses Ed25519 (15). All of them are allowed for signing by RFC 8624 @rfc8624. The four
families shown in @tab:politica (ECDSA P-256 and P-384, RSA and EdDSA) are therefore all present in the tree.

*NSEC versus NSEC3.* `delta.signed` and `epsilon.signed` hold exactly the same 14 names (`www`, `mail`, `ftp`,
`vpn`, `intranet`, `admin`, `backup`, `dev`, `api`, `db`, `ns`, the apex, and two hard-to-guess names:
`nomina-2026q4` and `srv-x7k9`). They differ only in the denial mechanism: NSEC3 in `delta` and NSEC in `epsilon`.
This makes the zone-walking comparison in @sec:walking direct. Every NSEC3 zone uses SHA-1 hashing with zero
extra iterations and no salt, as RFC 9276 @rfc9276 requires.

*Insecure delegations under `signed`.* Of the three new children of `signed`, two are signed (`delta`,
`epsilon`) and one is not (`zeta`), as the activity requires. Together with `gamma`, `signed` therefore has two
insecure delegations, which its NSEC3 chain must prove to have no DS.

*TTLs.* The root keeps 86400 s and the unsigned TLD keeps the 86400 s of Activity 2. The other zones use a
default TTL of 3600 s, while `www` in `delta` and `epsilon` uses 300 s, so the tool has to deal with mixed TTLs. Every
SOA uses a `MINIMUM` of 300 s, except the root, which keeps 86400 s.

== Build and signing procedure

`build.sh` reads the design table, generates the missing keys and signs the zones from the deepest to the root.
Before a parent is signed, the DS records of its signed children are generated from their
signed zone files and appended to its source. The DS is omitted for `nods.test`, and its digest is altered for
`wrongds.test`. The commands, simplified, are:

```bash
# new key pairs (root, signed and beta reuse the Activity 3 keys)
dnssec-keygen -a RSASHA256 -b 2048 -f KSK delta.signed.
dnssec-keygen -a RSASHA256 -b 2048        delta.signed.
# DS of each child, appended to the parent before the parent is signed
dnssec-dsfromkey -2 -f run/zones/delta.signed.signed delta.signed. >> run/zones/signed.db
# NSEC3 zones: no salt, 0 iterations (RFC 9276); NSEC zones omit -3/-H
dnssec-signzone -S -K keys/delta.signed -o delta.signed. -N increment -3 - -H 0 \
                -f run/zones/delta.signed.signed run/zones/delta.signed.db
# expired.test: signatures valid only from 1 to 30 November 2026, post-sign check disabled
dnssec-signzone -P -S -K keys/expired.test -o expired.test. -s 20261101000000 -e 20261130000000 ...
```

The root and `signed` were re-signed with their Activity 3 keys after the new DS records were added: `signed`
and `test` at the root, and `beta`, `delta` and `epsilon` at `signed`. The valid zones were signed with the BIND
default validity of 30 days: every RRSIG has an inception of 2026-12-04 03:18 UTC and an expiration of 2027-01-03
03:18 UTC. Each of the 19 servers runs its own `named` process with its own configuration file, as in the
previous activities. `named-checkzone` and `named-checkconf` reported no errors.

= Queries Through the Two Recursive Resolvers <sec:resolvers>

The `www` name of every leaf zone was queried through both resolvers with `dig +dnssec`. The full outputs are in
`evidence/dig/` and the summary is in `evidence/resolvers-dig.txt` (@tab:resolvers). The same names were also
validated on the client side with `delv +rtrace`, using the laboratory trust anchor (`evidence/delv/`).

#figure(
  tabla(
    columns: (auto, auto, auto, auto, auto),
    hd[Name], hd[recursive1 (no validation)], hd[recursive2 (validating)], hd[`delv`], hd[Chain],
    [`www.alpha.unsigned`], [NOERROR], [NOERROR], [unsigned answer], ins,
    [`www.kappa.unsigned`], [NOERROR], [NOERROR], [unsigned answer], ins,
    [`www.lambda.unsigned`], [NOERROR], [NOERROR], [unsigned answer], ins,
    [`www.mu.unsigned`], [NOERROR], [NOERROR], [unsigned answer], ins,
    [`www.beta.signed`], [NOERROR], [NOERROR + *AD*], [fully validated], sec,
    [`www.gamma.signed`], [NOERROR], [NOERROR], [unsigned answer], ins,
    [`www.delta.signed`], [NOERROR], [NOERROR + *AD*], [fully validated], sec,
    [`www.epsilon.signed`], [NOERROR], [NOERROR + *AD*], [fully validated], sec,
    [`www.zeta.signed`], [NOERROR], [NOERROR], [unsigned answer], ins,
    [`www.expired.test`], [NOERROR], [*SERVFAIL* (EDE 7)], [resolution failed], bog,
    [`www.nods.test`], [NOERROR], [NOERROR], [unsigned answer], ins,
    [`www.badalgo.test`], [NOERROR], [NOERROR (no AD)], [fully validated], ins,
    [`www.wrongds.test`], [NOERROR], [*SERVFAIL*], [resolution failed], bog,
  ),
  caption: [Answers of both resolvers for the 13 queried names. Every NOERROR answer contains the expected
    `A` record (`172.30.0.X` of the zone).],
) <tab:resolvers>

The non-validating resolver answers all 13 names, including the four broken ones: without validation, a forged or stale
answer is indistinguishable from a correct one. The validating resolver separates the three outcomes
defined in RFC 4035 @rfc4035:

- *Secure* (`beta`, `delta`, `epsilon`): answer with the `AD` flag. `delv` traces the chain
  `www.beta.signed/A → beta.signed/DNSKEY → beta.signed/DS → signed/DNSKEY → signed/DS → ./DNSKEY` and ends with
  `fully validated`.
- *Insecure* (the `unsigned` subtree, `gamma`, `zeta`, `nods`, and `badalgo` under RFC 9905): answer without `AD`.
  The parent proves with a signed NSEC or NSEC3 record that no DS exists, so the resolver accepts unsigned data.
- *Bogus* (`expired`, `wrongds`): `SERVFAIL` and no data. For `expired.test` BIND also returns the
  Extended DNS Error `EDE: 7 (Signature Expired): (expired.test/DNSKEY)` (RFC 8914 @rfc8914). For `wrongds.test`
  it returns no EDE code, so the client only sees a generic failure.

= Misconfigured Domains Under `test` <sec:misconfig>

The activity asked for three misconfigured domains. Four were built: `wrongds.test` was added because it shows the
difference between a DS that is _missing_ and a DS that is _present but does not work_, and point 6 asks for exactly
that distinction. @tab:misconfig summarizes them.

#figure(
  tabla(
    columns: (auto, 1fr, 1fr, auto),
    hd[Zone], hd[Defect and how it was produced], hd[What the tool detects], hd[State],
    [`expired.test`], [Signed with `-s 20261101000000 -e 20261130000000`. Every RRSIG expired four days before the measurement.], [7 RRSIG *expired* (cryptographically correct, out of their validity period). Both keys are classified as *expired*. The DS matches the KSK, but the KSK has no current signature over the DNSKEY RRset, so the DS does not work.], bog,
    [`nods.test`], [Correctly signed, but its DS was never added to `test`.], [The NSEC of `test` for `nods.test.` lists `NS RRSIG NSEC` without `DS`. This is a valid proof that no DS exists, so the zone is an *island of security*: its signatures cannot be verified from the root.], ins,
    [`badalgo.test`], [Signed with RSASHA1 (algorithm 5) and 1024-bit RSA keys. The DS is correct.], [Both keys use an algorithm that is not allowed (RFC 8624, RFC 9905) and are shorter than 2048 bits. The DS matches, but it only points to an algorithm that must be treated as unsupported, so the zone is insecure.], ins,
    [`wrongds.test`], [The last 8 hexadecimal digits of the DS digest were replaced with `DEADBEEF`.], [DS 25233 points to an existing KSK (same key tag and algorithm), but *the digest does not match*. No other DS exists, so the chain is broken.], bog,
  ),
  caption: [Misconfigured domains, how each defect was produced and what the tool reports.],
) <tab:misconfig>

The DS of `wrongds.test` as published in the `test` zone, and the DS computed from its real KSK:

```text
published:  wrongds.test. 3600 IN DS 25233 13 2 ...........................................DEADBEEF
computed:   dnssec-dsfromkey -2 -f wrongds.test.signed wrongds.test.   -> different digest
tool:       DS 25233 13 2 no funcional: el digest NO coincide con la DNSKEY
```

== RSASHA1 and RFC 9905 <sec:rsasha1>

RFC 9905 @rfc9905 (November 2025) updates RFC 4034 and RFC 5155. It states that RSASHA1 and RSASHA1-NSEC3-SHA1
must not be used to create DNSKEY or RRSIG records, and that validating resolvers must treat them as
unsupported. Under RFC 4035 §5.2, a zone whose DS records only point to unsupported algorithms is insecure,
not bogus. The theoretical result for `badalgo.test` is therefore an answer _without_ the `AD` flag.

On the first run, the validating resolver used the default BIND 9.20.30 configuration and _did_ set `AD`
(`evidence/antes-rfc9905/`):

```text
www.badalgo.test  recursive2 (valida DNSSEC)   NOERROR  sí  172.30.0.73  3600     <- AD set
```

This was the only mismatch against the design (110 of 111 checks). BIND still supports RSASHA1 when the
OpenSSL library allows it, so the RFC 9905 behaviour has to be configured explicitly:

```text
// recursive2/named.conf
disable-algorithms "." { RSASHA1; NSEC3RSASHA1; };
```

With this option the answer is still delivered, but without `AD` (`flags: qr rd ra`), as the RFC requires. `delv`
does not read the resolver configuration and still reports `fully validated`, so the default
client-side validator of BIND also accepts SHA-1 signatures. An operator cannot rely on BIND's defaults to comply
with RFC 9905. Our tool applies the RFC 8624 and RFC 9905 policy itself, whatever the resolver does.

= Verification Tool <sec:tool>

`lab/v3/tool/dnssec_audit.py` is a Python program built on dnspython 2.8 @dnspython. It is run inside the
namespace:

```bash
./lab.sh exec python3 tool/dnssec_audit.py audit --out evidence/audit   # full report
./lab.sh exec python3 tool/dnssec_audit.py audit www.delta.signed       # one domain
./lab.sh exec python3 tool/dnssec_audit.py walk  epsilon.signed delta.signed
./lab.sh exec python3 tool/dnssec_audit.py resolvers
```

== Operation

+ *Iterative discovery.* For each target name, the tool sends a query with `RD=0` and `DO=1` to the root
  (`172.30.0.10`). It then follows the referrals, taking the address of the next server from the glue records. From each referral
  it keeps the child's DS RRset and its RRSIG or, if there is no DS, the NSEC/NSEC3 records that prove its absence. No recursive resolver
  is involved, so the result does not depend on what a resolver has cached or on how it is configured.
+ *Collection.* For each zone it queries DNSKEY, SOA, NS and NSEC3PARAM at the apex, plus a random non-existent
  name (`zz-no-existe-xxxxxx.<zone>`) to obtain the denial-of-existence records. The answer section takes
  precedence. The SOA from the authority section of a negative response is stored separately, because its TTL is
  `min(TTL, MINIMUM)` (RFC 2308 @rfc2308) rather than the TTL of the SOA itself.
+ *Per-zone checks* of DNSKEY, RRSIG, denial records, DS and TTL (below).
+ *Chain evaluation* from the root downwards: each zone inherits the state of its parent unless its own DS link
  makes it secure.
+ *Comparison* of every measured value with the design in `tool/design.json`.

== Checks

*DNSKEY.* For each key the tool reports the key tag, the flags, the role (KSK if the SEP bit is set, ZSK
otherwise), the REVOKE bit (RFC 5011 @rfc5011), the algorithm and its family (RSA or elliptic curve), the key
size, the RRsets the key actually signs, and whether the algorithm is allowed under the policy of @tab:politica.
The state of the key is then derived as follows:
- *invalid*: one of its signatures fails cryptographic verification, or the key breaks the policy (algorithm
  not allowed, RSA shorter than 2048 bits, revoked, or protocol other than 3);
- *expired*: all of its signatures are cryptographically correct but outside their validity period;
- *unused*: published but signs nothing (for example a stand-by key);
- *valid*: none of the above.

#figure(
  tabla(
    columns: (auto, auto, auto, 1fr),
    hd[Number], hd[Algorithm], hd[Allowed], hd[Source],
    [1, 3, 6, 12], [RSAMD5, DSA, DSA-NSEC3-SHA1, ECC-GOST], [no], [MUST NOT (RFC 8624)],
    [5, 7], [RSASHA1, RSASHA1-NSEC3-SHA1], [no], [MUST NOT sign; treat as unsupported (RFC 9905)],
    [8], [RSASHA256], [yes], [MUST (RFC 8624)],
    [10], [RSASHA512], [yes], [NOT RECOMMENDED for signing, MUST validate],
    [13], [ECDSAP256SHA256], [yes], [MUST],
    [14], [ECDSAP384SHA384], [yes], [MAY sign, RECOMMENDED to validate],
    [15], [ED25519], [yes], [RECOMMENDED],
    [16], [ED448], [yes], [MAY sign, RECOMMENDED to validate],
  ),
  caption: [Algorithm policy applied by the tool (RFC 8624 §3.1 @rfc8624 as updated by RFC 9905 @rfc9905).
    DS digests: SHA-256 is required, SHA-384 is optional and SHA-1 must not be used to create DS records.],
) <tab:politica>

*RRSIG.* For every RRSIG the tool records the RRset it covers, the key tag and role of the signing key, the
signer name, the inception and expiration dates (shown at full resolution in `rrsig.csv`) and the days remaining. The signer must be the apex of the zone. The check is split
in two. First the signature is verified cryptographically with the validation time set to the middle of its own
validity period; then the current time is compared with that period. This separates an *expired* signature
(correct but outside its validity period, as in `expired.test`) from an *invalid* one (wrong key or altered data).

*NSEC/NSEC3/NSEC3PARAM.* For each zone the tool reports which mechanism is used, whether NSEC3PARAM is
published, the hash algorithm, the number of iterations, the salt, the opt-out flag and whether the parameters
follow RFC 9276. For delegations without a DS, it checks the proof in the parent. With NSEC, the NSEC record for
the child name must exist and its type bitmap must not include DS. With NSEC3, the child name is hashed with the parent's
parameters (RFC 5155 @rfc5155) and must match an NSEC3 owner name (or fall under an opt-out NSEC3).

*DS.* For each DS of a child zone the tool checks that:
(a) a DNSKEY of the child has the same key tag and algorithm,
(b) the digest recomputed from that DNSKEY equals the published one (RFC 4034 §5.1.4 @rfc4034),
(c) the key has the SEP bit,
(d) the key has a valid, current RRSIG over the child's DNSKEY RRset,
(e) the DS RRset is validly signed by the parent, and
(f) the digest type is allowed.
A DS is *working* only if (b), (d) and (e) hold. For the root, the trust anchor takes the place of the parent's DS.

*Chain state.* The zones are evaluated from the root downwards (RFC 4035 §5):

#figure(
  tabla(
    columns: (1fr, auto),
    hd[Condition], hd[State],
    [Parent is insecure or bogus], [same as the parent],
    [Parent secure, no DS, absence proven by the parent], [#ins (if the zone is signed: _broken chain / island of security_)],
    [Parent secure, DS present but none working], [#bog],
    [Working DS, but only for algorithms that are not allowed], [#ins (RFC 4035 §5.2, RFC 9905)],
    [Working DS, but some RRSIG of the zone is invalid or expired], [#bog],
    [Working DS and all RRSIGs valid], [#sec],
  ),
  caption: [Rules used to derive the security state of each zone.],
) <tab:reglas>

*TTL.* For every RRset the tool reports the TTL and the original TTL stored in its RRSIG. It flags a TTL larger
than the original TTL (RFC 4035 §5.3.3) and a TTL that would keep the record cached after its signature has
expired (RFC 6781 §4.4 @rfc6781). It also checks that NSEC/NSEC3 records use the negative TTL
`min(SOA TTL, SOA MINIMUM)` (RFC 9077 @rfc9077), and reports the TTL of each DS as published by the parent.

*Zone walking.* For an NSEC zone, the tool starts at the apex, asks for its NSEC record and follows the `next`
field until the chain returns to the apex, listing every name and its types. For an NSEC3 zone this does not
work. Instead, the tool queries random non-existent names and collects the NSEC3 owner and `next` hashes until
the hash chain is complete, then runs an offline dictionary attack with the 71 entries in `tool/wordlist.txt`.

*Outputs.* `report.txt` contains the eleven sections of the report. The same data is saved as CSV
(`dnskey`, `rrsig`, `ds`, `denial`, `ttl`, `resolvers`, `design_vs_measured`), `metrics.json` and the tree in
text, DOT and PNG formats.

= Results <sec:results>

All results in this section come from `lab/v3/evidence/audit/`, measured on 2026-12-04 (UTC), within the validity period of the signatures created by the last build.

== DNSKEY records

The tool found 20 keys: one KSK and one ZSK in each of the 10 signed zones (@tab:dnskey). Every KSK has flags 257
and every ZSK 256. No key is revoked.

#figure(
  tabla(
    columns: (auto, auto, auto, auto, auto, auto, auto),
    hd[Zone], hd[KSK], hd[ZSK], hd[Algorithm], hd[Bits], hd[DNSKEY TTL], hd[State],
    [`.`], [8232], [1467], [ECDSA P-256 (13)], [256], [86400], [valid],
    [`signed`], [23779], [41363], [ECDSA P-256 (13)], [256], [86400], [valid],
    [`beta.signed`], [4639], [40382], [ECDSA P-256 (13)], [256], [86400], [valid],
    [`delta.signed`], [25289], [16624], [RSASHA256 (8)], [2048], [3600], [valid],
    [`epsilon.signed`], [16025], [30668], [Ed25519 (15)], [256], [3600], [valid],
    [`test`], [41980], [34381], [ECDSA P-384 (14)], [384], [3600], [valid],
    [`expired.test`], [28950], [59236], [ECDSA P-256 (13)], [256], [3600], [*expired*],
    [`nods.test`], [25620], [34248], [ECDSA P-256 (13)], [256], [3600], [valid],
    [`badalgo.test`], [36473], [15910], [*RSASHA1 (5)*], [*1024*], [3600], [*invalid (policy)*],
    [`wrongds.test`], [25233], [1635], [ECDSA P-256 (13)], [256], [3600], [valid],
  ),
  caption: [DNSKEY records by zone (`evidence/audit/dnskey.csv`).],
) <tab:dnskey>

In every zone the KSK signs only the DNSKEY RRset. The ZSK signs the DNSKEY RRset as well and every other
RRset (SOA, NS, A, NSEC or NSEC3, NSEC3PARAM). This is the KSK/ZSK split produced by `dnssec-signzone -S`.
The `wrongds.test` keys are valid: the problem is in the parent, not in the zone itself, and the DS check is where it shows up.

== RRSIG records

The tool collected and verified 72 RRSIGs. All of them passed cryptographic verification. 65 are within their
validity period and 7 are expired; all 7 belong to `expired.test` and cover its NS, SOA, NSEC, DNSKEY (two
signatures, one by the KSK and one by the ZSK), `www` A and `www` NSEC. In every case the signer is the
apex of the zone it belongs to. An excerpt from `report.txt`:

```text
RRSET                  TAG    ROL  ALG.  AUTOR          INICIO      EXPIRA      DIAS   ESTADO
www.delta.signed. A    16624  ZSK  8     delta.signed.  2026-12-04  2027-01-03  30.0   VÁLIDA
delta.signed. DNSKEY   25289  KSK  8     delta.signed.  2026-12-04  2027-01-03  30.0   VÁLIDA
expired.test. DNSKEY   28950  KSK  13    expired.test.  2026-11-01  2026-11-30  -4.2   EXPIRADA
www.badalgo.test. A    15910  ZSK  5     badalgo.test.  2026-12-04  2027-01-03  30.0   VÁLIDA
```

The RSASHA1 signatures of `badalgo.test` are cryptographically correct. The zone fails only because of the
algorithm policy, which is why that check has to be separate from signature verification.

== NSEC, NSEC3 and NSEC3PARAM

#figure(
  tabla(
    columns: (auto, auto, auto, auto, auto, auto, auto),
    hd[Zones], hd[Mechanism], hd[NSEC3PARAM], hd[Hash / iterations / salt], hd[Opt-out], hd[RFC 9276], hd[Negative TTL],
    [`.`], [NSEC3], [yes], [1 (SHA-1) / 0 / –], [no], [compliant], [86400],
    [`signed`, `beta`, `delta`], [NSEC3], [yes], [1 / 0 / –], [no], [compliant], [300],
    [`epsilon`, `test`, `expired`, `nods`, `badalgo`, `wrongds`], [NSEC], [no], [–], [–], [–], [300],
    [7 unsigned zones], [none], [–], [–], [–], [–], [300],
  ),
  caption: [Denial-of-existence mechanism per zone (`evidence/audit/denial.csv`). In total: 4 NSEC3, 6 NSEC and 7 without DNSSEC.],
) <tab:denial>

The probe for a non-existent name returned NXDOMAIN in all 17 zones. In the signed zones the response included the
signed NSEC or NSEC3 records that prove the name does not exist.

== DS records and the chain of trust

@tab:ds lists every parent-to-child link. The 9 DS records use SHA-256 (digest type 2). 7 of them work. The two
that do not work fail for different reasons: in `expired.test` the digest matches but the KSK's signature over the
DNSKEY RRset has expired; in `wrongds.test` the digest does not match the key. The 8 delegations without a DS are
proven by the parent where the parent is signed (NSEC3 in `.` and `signed`, NSEC in `test`), and are simply
unsigned under `unsigned`.

#figure(
  tabla(
    columns: (2.9cm, 1.6cm, 2.1cm, 1fr, 1fr, 1.6cm, 1fr, 1fr),
    hd[Child], hd[Parent], hd[DS], hd[Digest], hd[SEP], hd[KSK sig.], hd[Parent sig.], hd[Works],
    [`.`], [anchor], [8232 13 2], ok, ok, ok, [–], ok,
    [`signed`], [`.`], [23779 13 2], ok, ok, ok, ok, ok,
    [`test`], [`.`], [41980 14 2], ok, ok, ok, ok, ok,
    [`beta.signed`], [`signed`], [4639 13 2], ok, ok, ok, ok, ok,
    [`delta.signed`], [`signed`], [25289 8 2], ok, ok, ok, ok, ok,
    [`epsilon.signed`], [`signed`], [16025 15 2], ok, ok, ok, ok, ok,
    [`badalgo.test`], [`test`], [36473 5 2], ok, ok, ok, ok, [#ok#super[a]],
    [`expired.test`], [`test`], [28950 13 2], ok, ok, [#no#super[b]], ok, no,
    [`wrongds.test`], [`test`], [25233 13 2], no, ok, ok, ok, no,
    [`unsigned`], [`.`], table.cell(colspan: 6)[no DS: the root's NSEC3 (exact hash match) proves its absence],
    [`gamma`, `zeta`], [`signed`], table.cell(colspan: 6)[no DS: NSEC3 of `signed` (exact hash match) proves its absence],
    [`nods.test`], [`test`], table.cell(colspan: 6)[no DS: NSEC of `test` without DS in its bitmap. *The zone is signed, so the chain is broken (island of security)*],
    [`alpha`, `kappa`, `lambda`, `mu`], [`unsigned`], table.cell(colspan: 6)[no DS; parent unsigned],
  ),
  caption: [Cryptographic dependency between each parent and its children (`evidence/audit/ds.csv`). DS = key tag, algorithm, digest type. Digest: recomputed digest matches. KSK sig.: the KSK has a current RRSIG over the child's DNSKEY RRset. Parent sig.: the DS RRset is validly signed by the parent. #super[a] Works cryptographically, but the algorithm is not allowed. #super[b] Signature expired.],
) <tab:ds>

The resulting chain (@fig:arbol) has 6 secure zones (`.`, `signed`, `test`, `beta`, `delta`, `epsilon`), 9 insecure
zones (the 5 zones of the `unsigned` subtree, `gamma`, `zeta`, `nods` and `badalgo`) and 2 bogus zones (`expired`,
`wrongds`). The state measured for each zone matches the state predicted in @tab:diseno.

== TTL analysis

The tool recorded 90 TTL values (`evidence/audit/ttl.csv`). The values match the zone files:

- *Zone data.* The root uses 86400 s, `unsigned` uses 86400 s and every other zone uses 3600 s, except the `www` records of
  `delta` and `epsilon`, which use 300 s. In the signed zones the TTL always equals the original TTL stored in the RRSIG,
  so none exceeds it.
- *DS.* The DS records of `signed` and `test` take the 86400 s TTL of the root zone, and the DS records of the grandchildren take
  the 3600 s of their parent. The DS TTL is set by the zone that publishes the DS, not by the child.
- *Negative TTL.* NSEC and NSEC3 records carry 300 s in every zone with a 300 s `MINIMUM`, and 86400 s at the
  root, that is `min(SOA TTL, MINIMUM)` as RFC 9077 requires. The SOA returned in negative answers carries the
  same value, as RFC 2308 specifies.
- *Observations.* The 6 observations all concern `expired.test`. The TTL of its records (3600 s or 300 s) reaches past the
  expiration of their signatures, which had already passed. Even in a correctly signed zone this situation would allow a
  cache to keep serving records whose signatures have expired (RFC 6781 §4.4). The validity periods of the other zones (30 days) are far longer than
  their largest TTL (86400 s), so no other zone triggered this check.

The validating resolver passes on the authoritative TTL with its first answer (for example 3600 s for
`www.badalgo.test` and `www.beta.signed`) and decreases it while the answer stays in its cache, as observed in
Activity 2.

== Zone walking with NSEC and its mitigation with NSEC3 <sec:walking>

*NSEC (`epsilon.signed`).* Following the NSEC chain from the apex took 14 queries. It returned every name in the
zone in plain text, together with its record types, including the two names that would be hard to guess:

```text
epsilon.signed.                NS SOA MX TXT RRSIG NSEC DNSKEY
admin.epsilon.signed.          A RRSIG NSEC
api.epsilon.signed.            A RRSIG NSEC
...
nomina-2026q4.epsilon.signed.  A RRSIG NSEC
ns.epsilon.signed.             A RRSIG NSEC
srv-x7k9.epsilon.signed.       A RRSIG NSEC
vpn.epsilon.signed.            A RRSIG NSEC
www.epsilon.signed.            A RRSIG NSEC
```

The same procedure listed the 6 names of the `test` TLD. The NSEC bitmaps also show which delegations have a DS
(`badalgo`, `expired` and `wrongds` do, `nods` does not), so the tree's security configuration can be mapped from outside.

*NSEC3 (`delta.signed`).* The NSEC chain does not exist in this zone. With 400 queries for random names, the tool
collected the 14 hashes of the zone, which matches its 14 names exactly, but not the names themselves. The offline dictionary attack
then recovered 12 of them:

```text
0P7V4M67D9TTNIOIA9M1RBDEGH8U4L1Q  ->  dev.delta.signed.
5G8MLPBVVQE4PCAHI7VG36RCKMIBD5JS  ->  mail.delta.signed.
8B0JKAD0NP8TNERS3TB6G93C24BFJGGU  ->  ?? (not in the dictionary)
9TD98F6AFCIMC8M90OUGDKU2T74EGH7T  ->  ?? (not in the dictionary)
9VCEOCO7J0SHR0JGLK69B68ATBCCEF7T  ->  delta.signed.
QUK7LEOE38DO069O5LTH66LGQMPKALUC  ->  www.delta.signed.
...   (12 of 14 recovered)
```

The two hashes that were not recovered are `nomina-2026q4` and `srv-x7k9`. NSEC3 therefore mitigates zone
walking but does not prevent it. It hides names that cannot be guessed, but names drawn from common vocabulary can be
recovered offline. RFC 9276 sets the extra iterations to 0, so the attack costs only one SHA-1 hash per guess.
That cost is deliberate: the RFC accepts it because extra iterations add little protection while increasing the load on resolvers.
Stronger protection requires online signing with minimally covering NSEC records ("white lies", RFC 4470 @rfc4470).

== Traffic capture

The full audit was captured with `dumpcap` on the namespace loopback (`evidence/audit/auditoria.pcapng`, 3680
packets). Most queries were type `A` (737), most of them sent while collecting NSEC3 hashes and probing for
non-existent names. There were also 21 queries for NSEC (14 for `epsilon`, 6 for `test` and 1 rejected attempt on
`delta`), 19 for DNSKEY and 17 each for SOA, NS and NSEC3PARAM. 670 responses were NXDOMAIN, 156 NOERROR and 2 SERVFAIL (the validating resolver's answers for `expired`
and `wrongds`).

= Metrics and Consistency With the Design <sec:metrics>

#figure(
  tabla(
    columns: (1fr, auto, 1fr),
    hd[Metric], hd[Measured], hd[Expected by design],
    [Zones in the tree], [17], [17 (1 root, 3 TLDs, 13 second-level zones)],
    [Signed zones], [10], [10],
    [Secure / insecure / bogus], [6 / 9 / 2], [6 / 9 / 2],
    [Zones with problems], [4], [4 (the zones under `test`)],
    [Denial: NSEC3 / NSEC / none], [4 / 6 / 7], [4 / 6 / 7],
    [DNSKEY total (KSK / ZSK)], [20 (10 / 10)], [2 per signed zone],
    [DNSKEY by algorithm], [13: 12, 14: 2, 15: 2, 8: 2, 5: 2], [same],
    [DNSKEY valid / expired / invalid], [16 / 2 / 2], [16 / 2 (`expired`) / 2 (`badalgo`)],
    [RRSIG valid / expired / invalid], [65 / 7 / 0], [all expired ones in `expired.test`],
    [DS records / working], [9 / 7], [9 / 7 (`expired`, `wrongds` fail)],
    [Delegations without DS], [8], [8],
    [TTL values / observations], [90 / 6], [observations only in `expired.test`],
    [Zone walking `epsilon` (NSEC)], [14 / 14 names], [complete enumeration],
    [Zone walking `delta` (NSEC3)], [12 / 14 hashes recovered], [only dictionary names],
    [recursive1: NOERROR], [13 / 13], [13],
    [recursive2: AD / NOERROR / SERVFAIL], [3 / 8 / 2], [3 / 8 / 2],
  ),
  caption: [Metrics measured by the tool (`evidence/audit/metrics.json`) against the values predicted by the design.],
) <tab:metricas>

The tool compares 111 values automatically (`design_vs_measured.csv`). For each of the 17 zones it checks
5 fields (state, algorithm, denial mechanism, DS status and whether a problem was expected), which gives 85 checks.
For each of the 13 names it checks the answer of both resolvers, which gives another 26. With the RFC 9905
configuration the result is *111 of 111 (100 %)*. Before `disable-algorithms` was applied it was 110 of 111; the
only difference was `badalgo.test` on recursive2 (@sec:rsasha1). In that case the design was right and the
resolver's default behaviour was wrong.

= Conclusions

The DNSSEC tree of Activity 3 was extended from 7 to 17 zones without changing the root keys, so the existing
trust anchor still validates the new branches. All new links were checked with the DS
procedure of RFC 4034 and RFC 4035. Using four signature algorithms and both denial mechanisms showed that the chain of
trust does not depend on which algorithm each zone uses, as long as each DS matches its KSK and the KSK signs the
child's DNSKEY RRset.

The four broken zones show that a validator reacts differently to different defects. Expired signatures and a DS that
does not match make the zone _bogus_: the validating resolver returns SERVFAIL. A missing DS makes it
_insecure_: the zone is still resolved, but its signatures are never checked. A forbidden algorithm should also make it
insecure, but BIND 9.20 only does so when the algorithm is disabled explicitly. The non-validating resolver answered all four
cases normally, which shows the value of validation.

Checking the DS requires more than comparing the digest. In `expired.test` the DS matches its KSK exactly, but
the chain is broken because the KSK has no current signature over the DNSKEY RRset. The tool therefore separates the
cryptographic check of each signature from its time check and from the algorithm policy. With these three checks
it can tell an expired key from an invalid one, and a broken chain from one that is merely not allowed.

Finally, NSEC allowed a complete enumeration of `epsilon.signed` in 14 queries. NSEC3 forced the attacker to
collect hashes first and then guess the names offline; a 71-word dictionary still recovered 12 of 14 names.
NSEC3 reduces exposure only for names that cannot be guessed.

= Appendices

== Reproducing the laboratory

```bash
cd lab/v3
./build.sh --clean          # keys, DS, signing (leaves first), named.conf in run/
./lab.sh up                 # namespace, 19 addresses, 19 named instances
./evidence.sh               # dig/delv with both resolvers, full audit, pcap, tree.png
RFC9905=0 ./lab.sh restart  # optional: recursive2 without disable-algorithms
./lab.sh down
```

== Files produced by the tool

#figure(
  tabla(
    columns: (auto, 1fr),
    hd[File], hd[Content],
    [`report.txt`], [Full report: tree, DNSKEY, RRSIG, denial, DS, zone states and problems, TTL, zone walking, resolvers, design vs. measured, metrics.],
    [`dnskey.csv`, `rrsig.csv`, `ds.csv`, `denial.csv`, `ttl.csv`], [One row per key, signature, DS link, zone and RRset.],
    [`resolvers.csv`], [Answer code, `AD` flag, address and TTL from each resolver.],
    [`design_vs_measured.csv`], [The 111 automated comparisons.],
    [`metrics.json`], [Aggregated metrics, state and problems per zone, and the zone-walking results.],
    [`tree.txt`, `tree.dot`, `tree.png`], [Tree from the root to the queried domains.],
    [`auditoria.pcapng`], [DNS traffic generated by the audit.],
  ),
  caption: [Output files in `lab/v3/evidence/audit/`.],
) <tab:salidas>

= Declaration of AI Use

#todo[The team must review this section and rewrite it in their own words.] The team used Claude (Anthropic) @claude,
model Claude Opus 5.5 through Claude Code, during this activity (December 2026). Claude backed up Activity 3,
rebuilt the public keys, wrote the scripts `build.sh`, `lab.sh` and `evidence.sh`, wrote the tool
`dnssec_audit.py`, ran the laboratory, collected the evidence and drafted this report. The team checked the
results against the commands' output and the cited RFCs.

= Individual conclusions and CRediTs

#todo[Each team member adds their individual conclusion and CRediT contribution, as in Activity 2.]

#bibliography(
  bytes(
    "
rfc2308:
  type: web
  title: 'RFC 2308, Negative Caching of DNS Queries (DNS NCACHE)'
  url: https://datatracker.ietf.org/doc/rfc2308/
rfc4034:
  type: web
  title: 'RFC 4034, Resource Records for the DNS Security Extensions'
  url: https://datatracker.ietf.org/doc/rfc4034/
rfc4035:
  type: web
  title: 'RFC 4035, Protocol Modifications for the DNS Security Extensions'
  url: https://datatracker.ietf.org/doc/rfc4035/
rfc4470:
  type: web
  title: 'RFC 4470, Minimally Covering NSEC Records and DNSSEC On-line Signing'
  url: https://datatracker.ietf.org/doc/rfc4470/
rfc5011:
  type: web
  title: 'RFC 5011, Automated Updates of DNS Security (DNSSEC) Trust Anchors'
  url: https://datatracker.ietf.org/doc/rfc5011/
rfc5155:
  type: web
  title: 'RFC 5155, DNS Security (DNSSEC) Hashed Authenticated Denial of Existence'
  url: https://datatracker.ietf.org/doc/rfc5155/
rfc6781:
  type: web
  title: 'RFC 6781, DNSSEC Operational Practices, Version 2'
  url: https://datatracker.ietf.org/doc/rfc6781/
rfc8624:
  type: web
  title: 'RFC 8624, Algorithm Implementation Requirements and Usage Guidance for DNSSEC'
  url: https://datatracker.ietf.org/doc/rfc8624/
rfc8914:
  type: web
  title: 'RFC 8914, Extended DNS Errors'
  url: https://datatracker.ietf.org/doc/rfc8914/
rfc9077:
  type: web
  title: 'RFC 9077, NSEC and NSEC3: TTLs and Aggressive Use'
  url: https://datatracker.ietf.org/doc/rfc9077/
rfc9276:
  type: web
  title: 'RFC 9276, Guidance for NSEC3 Parameter Settings'
  url: https://datatracker.ietf.org/doc/rfc9276/
rfc9905:
  type: web
  title: 'RFC 9905, Deprecating the Use of SHA-1 in DNSSEC Signature Algorithms'
  url: https://www.rfc-editor.org/rfc/rfc9905.html
dnspython:
  type: web
  title: dnspython, a DNS toolkit for Python
  url: https://www.dnspython.org/
claude:
  type: web
  title: Claude (large language model)
  author: Anthropic
  url: https://claude.ai
  date: 2026
",
  ),
  title: "References",
  style: "ieee",
)
