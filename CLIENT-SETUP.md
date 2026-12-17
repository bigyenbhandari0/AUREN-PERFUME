# AUREN client delivery
This is a fragrance showroom with enquiry selection, not an online shop. No order, payment or stock reservation occurs on the website.
1. Edit src/lib/store.ts: verified business name, currency, WhatsApp international digits or email, credit.
2. Edit src/lib/perfumes.ts: approved product names, descriptions, notes and prices. Currency changes do not convert prices.
3. Replace product assets in src/lib/perfume-assets.ts and cap-animation profiles/assets as needed. Current gallery is designed for five products; changing count or sizes requires layout and interaction testing. Obtain client approval and rights for all imagery.
4. Replace editorial copy, favicon and social metadata with approved brand material. Add client-approved privacy/contact and any applicable enquiry or delivery terms. Do not claim stock or delivery guarantees.
5. Run npm ci if a compatible npm lock exists; otherwise use bun install --frozen-lockfile with the existing bun lock. Run bun run test, bun run build and bun run lint. Review failures before release.
6. Test all products and sizes, keyboard navigation, mobile touch, reduced motion, selection persistence, quantity limits, copy fallback and the actual WhatsApp/email recipient. Verify the enquiry reaches the client with correct totals. Check image loading and slow connections.
7. Deploy to client-controlled hosting/domain and verify live behavior. Give client source and configuration instructions. Hosting/domain costs depend on provider.
Blank contact values intentionally disable sending; preview mode supports copying only. Do not deliver a live client site until a real contact is configured and tested. No customer data is collected by this enquiry form; external messaging providers have their own policies.
