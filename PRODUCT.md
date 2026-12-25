# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Hospital and clinic staff who manage patient records: front-desk receptionists, nurses, physicians, and administrators. They sign in on shared front-desk machines and on their own phones during shift handoffs, often one-handed, sometimes in a hurry and on imperfect hospital Wi-Fi. Administrators also create the organization's workspace or join an existing one by invitation. (Inferred from the auth flows, roles, and pages in the repository.)

## Product Purpose

CardEase is a secure workspace for managing patient cards — intake, records, check-ins, check-outs, visits, and the audit trail around them. Success means a staff member can find and act on the right patient record quickly, with confidence that access is logged and role-appropriate.

## Positioning

Compliance-first, mobile-ready patient-card management built around the real hospital front-desk shift: fast lookups, clear check-in/check-out flow, and an audit trail that is part of the product rather than a report bolted on afterward. (Inferred from the repository's features, roles, and audit/visit modules.)

## Operating Context

Clinical and front-desk environments; shared devices and personal phones; multi-tenant hospital workspaces separated by organization; invitation-based team joining; email verification before access; roles of admin, physician, nurse, receptionist, and auditor; MFA available. Accounts are provisioned from a hospital account, not consumer sign-up.

## Capabilities and Constraints

- Auth is email + password via Supabase; email verification is required before sign-in.
- Registration has two intents: create a new organization (requires a hospital name) or join an existing one (requires a pending invitation for the exact email).
- Password policy: at least 8 characters with upper case, lower case, a number, and a special character.
- Role-based page access, tenant (hospital) boundaries enforced by database RLS, MFA gate, session timeouts, and audit logging.
- Stack: React 19 + TypeScript, Vite 8, Tailwind CSS v4, React Router 7, React Hook Form + Zod, Supabase, Lucide icons.

## Brand Commitments

- Name: CardEase. Logo asset: `src/assets/cardease.png`.
- Primary colour: teal `#18bba4` (hover `#06b39b`); deep-teal brand gradient built from `#0f766e`, `#115e59`, and `#0d8d86`; dot-lattice motif used in the desktop auth panel and marketing CTA.
- Compliance language in use: "HIPAA & GDPR compliant", encryption, role-based access. These may appear only as the product states them; do not invent figures, customers, or benchmarks.

## Evidence on Hand

The repository deliberately hides unverified material: the `AuthLayout` comments state the "500+ hospitals" testimonial and stats cards are hidden because figures are not verified, and `HomePage` still ships invented counts and testimonials. Treat "500+ hospitals", "2M+ patient cards", "99.9% uptime", and named testimonials as unreviewed and do not repeat them on new surfaces. No verified customer logos or quotes are available.

## Product Principles

1. Security is visible, not just claimed — compliance appears where the user acts.
2. Speed for the front desk beats decoration; the primary action is always one obvious motion.
3. Mobile ergonomics are a clinical requirement — thumb reach, large targets, no zoom, safe areas.
4. Clarity for staff with varied digital literacy; plain words, no jargon in the flow.
5. Role-appropriate access; never imply capabilities that permissions do not grant.

## Accessibility & Inclusion

Target WCAG 2.1 AA: body text ≥4.5:1, large text ≥3:1, visible keyboard focus, 44–48px touch targets, and inputs at 16px on mobile so iOS does not zoom. (Standard inferred from the project's existing contrast and form conventions.)
