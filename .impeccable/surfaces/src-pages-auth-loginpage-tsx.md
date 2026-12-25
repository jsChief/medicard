---
version: 1
slug: "src-pages-auth-loginpage-tsx"
primary_target: "src/pages/auth/LoginPage.tsx"
related_targets: ["src/pages/auth/RegisterPage.tsx","src/components/layout/AuthLayout.tsx"]
---

# Auth surface brief — mobile sign in & sign up

## Scope & mode

Routes `/login` and `/register` on the mobile-first web app (sub-`lg`). Desktop split-panel layout is preserved. Mode: **Operate** — staff completing a task (sign in / create account). Refinement-with-replacement of the mobile composition inside the established CardEase teal world; no new visual world.

## Audience, job, action

Hospital staff on a phone at the front desk or during handoff, often one-handed. Job: get into the secure workspace fast, or provision/join a hospital workspace. Primary actions: "Sign in"; "Create account" / "Join team". Constraints: email verification required; password rules; two registration intents; keep all form logic and the New organization / Join a team split.

## Chosen direction & memorable moment

A deep-teal branded masthead — wordmark, one-line promise, HIPAA/GDPR chip over a fine dot lattice — with the white form **sheet rising over it** on rounded top corners. The memorable moment: the sheet's lip and the calm, roomy, thumb-reachable field stack that follows.

## Unresolved decisions

None blocking. Desktop aside copy is corrected to drop the unverified "500+ hospitals" figure.

## Known limits

The sign-in primary action sits wholly inside the 390×844 first viewport. The register primary action does not: the two-mode form carries nine controls (mode toggle, first/last name, email, hospital or invite note, password plus strength, confirm, terms) and is ~1,220px tall at 390px wide. Fitting it inside 844px would require a multi-step flow, which changes the confirmed single-form registration UX, so the CTA remains one short scroll below the fold. A sticky action bar was tested and rejected: it kept the CTA visible but made an empty-form submit appear inert.

## Direction contract

THESIS: Signing in should feel like walking through a well-lit, secure hospital entrance, not filling in a card floating on a blurred page. The category default — a centered card on a decorative background — is refused; on mobile the form is the page.

OWN-WORLD: CardEase teal. A deep-teal masthead (`#0f766e → #115e59`) over a 22px dot lattice, carrying the wordmark and a compliance chip; a white sheet rising over it with a 28px rounded lip and a soft upward shadow; teal focus rings; 16px fields and 48px targets; teal-tinted slate neutrals. Recognisable with all copy removed.

STORY: Staff recognise CardEase at a glance, read that the workspace is secure and calm, then sign in or register in one obvious motion. Register names the two intents plainly so no one guesses whether to create or join.

FIRST VIEWPORT: Full-bleed teal masthead (~200px) with logo lockup, a one-line promise, and a HIPAA/GDPR chip; the white sheet overlaps it by ~28px and leads with a tight "Welcome back" headline and the first field. The primary action and the "create account" door are reachable without hunting.

FORM: seed: none (pinned) — the user pinned both the world and its first surface in words: "Refined & trustworthy: Operate-mode precision, calm teal-tinted neutrals, excellent fields and touch targets, a branded masthead + form sheet." No ordered-list position; shaped directly as a precisely specified narrow request.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
