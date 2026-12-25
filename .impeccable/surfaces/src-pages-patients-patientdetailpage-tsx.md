---
version: 1
slug: "src-pages-patients-patientdetailpage-tsx"
primary_target: "src/pages/patients/PatientDetailPage.tsx"
related_targets: []
---

# Patient detail — chart bands

## Scope & mode

Route `/patients/:id` at every breakpoint. Mode: **Operate** — a staff member reading, verifying, or acting on one patient record. Redesign inside the established CardEase world (teal signal, teal-tinted neutrals, hairline-bordered sheets); no new visual world.

## Audience, job, action

Front-desk staff, nurses, billing, and doctors opening a record during check-in, handoff, billing, or treatment. Primary job: **verify identity and admin** — confirm this is the right person and read MRN, contact details, insurance, and visit dates without hunting. One primary action: **Edit record**. Secondary: status change (role-gated), archive/restore (role-gated), print, export, share, document upload/open/download/delete, doctor-only clinical history.

## Chosen direction & memorable moment

**Chart bands.** A full-width patient banner carries identity, allergies, and admin facts above the fold. Below it the record reads top-to-bottom in lettered bands (A–H) divided by hairlines, with a sticky section index and a fore-edge letter rail. No tab silos: the whole chart is one scroll and prints as one document. Memorable moment: the lettered fore-edge running down the record like a paper chart.

## Unresolved decisions

None blocking. Structure and primary job were confirmed by the user (chart bands; identity & admin first).

## Known limits

All sections render even when empty so a reader can confirm absence ("no known allergies") rather than wonder what was hidden. Clinical history stays doctor-gated: the band and its index entry do not render for other roles. The page is auth-gated, so the visual check depends on a signed-in session with seeded patient data.

## Direction contract

THESIS: A patient record is a document to read, not a dashboard to tab through. Identity and admin facts sit above the fold; the rest of the chart follows in one ordered column with an index that keeps every section one click away.

OWN-WORLD: CardEase teal. Teal-tinted slate neutrals, white sheet on tinted ground, hairline rules, teal reserved for one primary action, links, focus, and the fore-edge index letters. Status pills are the only saturated colour outside safety red. Recognisable with all copy removed.

STORY: Staff see the right patient, the red allergy flag, and the admin facts in the first glance; the sticky index tells them what the record contains; each lettered band answers one question in place.

FIRST VIEWPORT: Banner with avatar, name, status control, MRN, age/sex, phone/email, and a six-field admin grid (department, attending, last visit, admitted, blood type, insurer), plus the allergy alert. The section index sits directly beneath it.

FORM: seed: none (pinned) — the user pinned the world and chose chart bands with identity/admin as the primary read. Shaped directly from that decision.

FINISH: ends with the mechanical detector clean on changed files, a production build, and no regression to permissions, actions, or print.
