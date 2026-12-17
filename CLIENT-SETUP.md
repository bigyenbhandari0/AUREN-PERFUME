# AUREN showroom — delivery and recovery

## What this is
A premium interactive fragrance showroom, not an e-commerce checkout. Customers explore five fragrances and two sizes, create a selection and ask the seller about availability and price. No account, payment, confirmed order or order database exists.

## Client setup before sale
1. Confirm the customer wants a showroom and enquiry workflow, not online checkout.
2. Edit src/lib/showroom.ts: use the seller's approved brand name and currency label, and their verified WhatsApp number (international digits only, without a plus sign) and/or email. Empty values intentionally disable the contact links.
3. Edit src/lib/perfumes.ts: approved product names, fragrance notes, descriptions and numeric prices. Currency labels do NOT convert numbers.
4. Keep the gallery's five-photo composition unless custom animation assets have been designed and tested. Adding or changing products needs photography and layout work.
5. Obtain rights to all photos. The original capped product photos use Lovable-managed URLs in src/assets/*.asset.json. These may NOT work outside Lovable. Replace them with local client-owned assets before independent hosting. The public/images/*-background.webp files are empty niches, not product replacements.
6. Replace social image and favicon as appropriate, and obtain client-approved business contact, privacy/disclosure and delivery information. Do not invent these details.
7. Agree on the AUREN design credit, hosting/domain costs, and support scope.
8. Run the commands below and verify all five products, both sizes, transitions, touch, keyboard, reduced motion, selections, refresh, copy fallback and actual recipient links on real devices.
9. Deploy only when the preview is definitely AUREN. A matching GitHub repository name does not prove Lovable has loaded the correct preview.

## Checks
- bun install --frozen-lockfile
- bun run test
- bunx tsc --noEmit
- bun run build

## Recovery — never force-push Lovable-connected history
- Original verified commit: 39900c461a1dd29f754d649cf9d6d8fcd0d9828c.
- Recovery branch: backup-original-auren-2026-12-17.
- New work isolated on: auren-showroom-v2-tested.
- If LYRORA or another unrelated website appears in the AUREN preview, STOP. Do not publish or accept an overwrite from Lovable. Inspect Developer > Git, synchronization status and saved version previews.
- To restore GitHub without history rewrites, create a restore branch and pull request bringing files back from the recovery branch. Do not force-push main.
- GitHub source recovery does not itself resolve Lovable preview synchronization issues.

## Limitations
Contacts are intentionally blank until verified. Some artwork remains Lovable-hosted. No live enquiry delivery, independent hosting compatibility, or cross-device browser test is automatically proven by source review.
