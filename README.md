# AUREN — Interactive Fragrance Showroom

A cinematic five-fragrance digital showroom featuring product detail displays, bottle animations, lighting effects and a selection drawer. This is a catalogue and enquiry tool, NOT online checkout.

Features: product sizes and indicative pricing; selection persistence and validation; optional direct WhatsApp/email enquiry links; copyable enquiry; centralized business settings; automated tests.

## Setup
Read CLIENT-SETUP.md. Configure real seller contacts in src/lib/showroom.ts and update prices and products in src/lib/perfumes.ts. Currency is a label only, not conversion.

With Bun:
- bun install --frozen-lockfile
- bun run dev
- bun run test
- bunx tsc --noEmit
- bun run build

## Important
This version has no payment, inventory, user accounts, orders or admin system. Some original product images refer to Lovable-specific assets, so standalone hosting requires verified or replacement image files.

Main branch is deliberately unchanged during improvements. Recovery branch: backup-original-auren-2026-12-17; original commit: 39900c461a1dd29f754d649cf9d6d8fcd0d9828c. New work: auren-showroom-v2-tested. Do not merge or deploy until tests and the actual Lovable preview are verified. Never force push synced history.

Lovable project: https://lovable.dev/projects/3235326d-f32b-4275-b9ce-0a211e450db3
