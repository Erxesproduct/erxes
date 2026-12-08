# Setsen Edumall · Mongolian Pop

Mongolian-language storefront for the 1,093 public listings from Setsen Edumall. The site uses the merchant's listed prices, sale prices, images and visible stock flags. The Mongolian landscapes and collection artwork are original illustrations. [Official Setsen Edumall catalog](https://setsen-edumall.mn/products)

## Local development

Use Node 22 and run these commands from this directory.

```bash
corepack pnpm install --frozen-lockfile --ignore-workspace
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm build
corepack pnpm dev
```

The local address is `http://127.0.0.1:4196`. The built app serves `dist` plus the Vercel Node function at `/api/commerce`. Use Vercel development tooling to run that function with local configuration. Cart and favorites use browser storage.

## Catalog and artwork

Run `python scripts/export-catalog.py` with Python and Pillow to refresh the public catalog. Review the product count, category rules, prices, variants, stock and images before publishing. The age selections and toy finder use age labels present in the listings. Products without an age statement remain in the regular catalog. Items with variants link to the merchant's product page to choose the variant.

Run `python scripts/draw-art.py` to recreate the Mongolian themed WebP illustrations. The home and featured product photos come from the public product listings.

## Checkout and orders

Customers can review and copy a cart inquiry for Messenger, then check orders through the merchant's existing customer account. The current official checkout uses the cart on the merchant's domain. The redesign shows an estimate using the zones and rates from the public store. Its hosted checkout activates when the merchant supplies an authorized HTTPS order service and an approved delivery fee table.

Set these variables in the server deployment environment.

| Variable | Purpose |
| --- | --- |
| `SETSEN_CHECKOUT_API_URL` | Merchant-owned HTTPS endpoint for creating a checkout session |
| `SETSEN_CHECKOUT_API_TOKEN` | Server-only credential for that endpoint |
| `SETSEN_CHECKOUT_ORIGIN` | HTTPS origin allowed for the checkout URL returned to the user |
| `SETSEN_DELIVERY_ZONES` | JSON array of approved zones, with `id`, `name`, integer `fee` and optional integers `minimum` and `freeFrom` in MNT minor units |
| `SETSEN_SITE_URL` | Canonical public origin, when it differs from the production Vercel URL |

The checkout route validates quantities, product IDs, prices and the configured delivery zone on the server. It submits source IDs, minor-unit totals, a QPay payment preference, an eBarimt receipt preference, and an `Idempotency-Key` to the authorized merchant service. The service must verify current inventory, eligible delivery addresses and effective prices, honor idempotency, and respond with an HTTPS `checkoutUrl`. The hosted checkout handles account verification, payment confirmation, order administration, order tracking and fiscal receipt issuance. Provider credentials belong in the merchant service's protected environment. Test the complete workflow with an approved test order before making the payment button available to customers.
