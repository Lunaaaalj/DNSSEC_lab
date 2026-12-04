# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS/JS in `docs/presentacion/`. `construir.py` generates one self-contained `index.html` (fonts and evidence embedded) from `src/` and `evidencia/`; it opens with a double click and works offline. No framework. Keyboard-navigable; a static mode (`?estatico`) renders any scene and step without motion for screenshots and PDF export.

## Users

The professor (Mohd Anas Wajid) and classmates of the course Applications of Cryptography and Cybersecurity at Tecnológico de Monterrey, in a classroom, projected and read from a distance. One presenter: Jannette Cristina Flores Rodríguez, speaking Spanish, alone for the whole slot. The other four team members appear on the cover and in the credits.

## Product Purpose

The final presentation of the whole DNSSEC challenge: Activity 2 (an unsigned DNS tree with BIND and the DNSSEC analysis of `starcke.mx`), Activity 3 (a signed tree, a validating resolver against a non-validating one, and a tampering test), Activity 3.1.1 (social engineering) and Activity 4 (pending, with a removable slot). It must show that the team built and understood the chain of trust and prove it with the lab's own evidence. Success: in 10–15 minutes the grader sees rigor and real data; the class leaves understanding why a validating resolver refuses forged data.

## Positioning

An academic deliverable from a hands-on lab repository, presented as an invented operating system (zona·os) whose apps are the lab's real tools: terminal, Wireshark, editor, the chain of trust and a browser.

## Operating Context

Projected in a classroom with the lights on, before 22 December 2026, in a 10–15 minute slot. Demonstrations run inside the deck as replays of real captured output; nothing is executed live on stage. The presenter needs notes and a clock of her own because nobody else carries the thread.

## Brand Commitments

The user's earlier decks (`stochastic_refinit/docs/presentacion`, `geostats/docs/presentacion`) remain the quality bar: one persistent world behind every scene that a camera moves across; animation that explains the reasoning; a single star moment; keyboard navigation (arrows/space, `O` index, `N` notes, `F` fullscreen); scene and step in the URL hash; self-contained and offline. The visual identity is recorded in `DESIGN.md` (Ópalo Perla, light only).

## Capabilities and Constraints

- Language: Spanish.
- Every terminal, capture and file shown comes from `lab/evidence/`, `lab/v2/`, the Activity 2 screenshots (transcribed in `docs/presentacion/evidencia/act2/`) or `tshark` run over the saved captures. Each window names its source file.
- Output may be shortened, but elisions are marked on screen; nothing is retyped from memory.
- The social-engineering case is the synthetic Meridian Logistics scenario from Activity 3.1.1 (`.example` domains), labeled as a simulation.
- The lab's signatures expire on 22 December 2026; this does not affect the deck, which replays captured output.

## Evidence on Hand

`lab/evidence/` (dig, delv, named-checkzone and dnssec-verify output; three `.pcapng` captures), `lab/v1/` and `lab/v2/` (configs, zones, keys), `docs/actividad2/*.png` (screenshots), the Typst reports of Activities 2 and 3, and the Activity 3.1.1 deck. Activity 4 has no material yet.

## Product Principles

- Prove, don't claim: every number on screen can be traced to a file in the repository.
- Legible from the back of a classroom before it is clever.
- One focus per scene; the world behind it stays put.
- Honest replays: say once, out loud, that the demos replay real output.

## Accessibility & Inclusion

Projector-grade contrast and large type; no information carried by color alone (states always carry their word); reduced motion respected (cuts instead of camera moves, no typing animation).
