---
version: 1
slug: "docs-presentacion-index-html"
primary_target: "docs/presentacion/index.html"
related_targets: ["docs/presentacion/src/plantilla.html"]
---

# Surface brief: final DNSSEC challenge deck (docs/presentacion)

Scope: the whole presentation surface, 16 scenes / 61 steps, generated into one index.html. Mode: Experience (projected classroom deck; the audience is inside the work). One presenter (Jannette), Spanish, 10–15 min, demos replayed inside the deck from real lab evidence.

Job: make the grader see rigor and real data; make the class leave knowing why a validating resolver refuses forged data. Constraints: every figure traceable to a repo file and named on its window; elisions marked; synthetic social-engineering case labeled; legible from the back row; reduced motion respected; offline single file.

## Direction contract

THESIS: The deck is an invented OS (zona·os) whose wallpaper is the lab's real DNS tree; it refuses the category default of slides with a terminal skin — demos are app windows on that world and the camera moves across the tree.

OWN-WORLD: Ópalo Perla — milky glass panes (white 56 %, 32 px blur) over a pearl field with five grey orbs and a hairline cobalt tree; Urbanist light for ideas, Red Hat Mono for tool output; one cobalt signal; green/ochre/carmine only for secure/insecure/bogus, always with their word.

STORY: a DNS answer carries no proof → we build our own root → a real domain signs → we sign ours (KSK/ZSK, DS matches KSK) → a validating resolver walks the chain → we forge a record and it answers SERVFAIL while the other serves the lie → DNSSEC still cannot stop a look-alike domain.

FIRST VIEWPORT: scene 01 step 0 — empty pearl desktop with the tree behind the glass, the top bar, a centered terminal typing `./presentar --reto dnssec`; step 1 a 1408 × 748 glass cover: DNSSEC at 132 px, subtitle 46 px light, presenter, five members with IDs, and on the right the real chain teaser (KSK 8232 · DS 23779 ↔ KSK 23779 · DS 4639 ↔ KSK 4639).

FORM: OS-as-deck with a persistent world and camera (the user's deck grammar); Ópalo Perla chosen by the team from 28 explored identity proposals; seed:111ec8a9f851bf35. Signature interaction: scene 12, a zone record edited without re-signing breaks the beta link on the wallpaper tree in carmine while two terminals show SERVFAIL against the forged answer.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
