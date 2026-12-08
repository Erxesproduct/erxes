# Тавтай морил үр минь · Warm Orange Editorial

Standalone Mongolian storefront for the 26 public listings on tmum.mn. The nine storefront collections organize the merchant's journals, photo cards, planners and gifts. Product titles, listed prices, sale prices, photos and inventory flags come from the public catalog. [Official TMUM catalog](https://tmum.mn/products)

## Local development

Use Node 22 and run these commands from this directory.

```bash
corepack pnpm install --frozen-lockfile --ignore-workspace
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm build
corepack pnpm dev
```

The local address is `http://127.0.0.1:4197`. Vercel serves the static `dist` directory and the Node function at `/api/commerce`. Use Vercel development tooling to run that function with local configuration.

Run `python scripts/export-catalog.py` with Python and Pillow to refresh the snapshot and optimized images. Review the nine curated category mappings and the seasonal storefront selections when the merchant changes the catalog. The home and Instagram-inspired gallery use the store's public imagery. Cart and favorites use browser storage.

## Checkout and orders

Shoppers can review their cart, choose a published delivery zone, copy their cart inquiry for the merchant, and open the official customer account and order history. The delivery estimate uses the merchant's published rate and free-delivery threshold. The merchant confirms availability, delivery and payment.

The hosted checkout activates with an authorized merchant order service and a merchant-approved delivery fee table. Keep the following values in the server deployment environment.

| Variable | Purpose |
| --- | --- |
| `TMUM_CHECKOUT_API_URL` | Merchant-owned HTTPS endpoint for creating a checkout session |
| `TMUM_CHECKOUT_API_TOKEN` | Server-only credential for that endpoint |
| `TMUM_CHECKOUT_ORIGIN` | HTTPS origin allowed for the returned checkout URL |
| `TMUM_DELIVERY_ZONES` | JSON array of zones with `id`, `name`, integer `fee`, optional integer `minimum` and optional integer `freeFrom` in MNT minor units |
| `TMUM_SITE_URL` | Canonical public origin when it differs from the production Vercel URL |

The checkout route validates selections and computes item totals and delivery on the server. It submits source IDs, minor-unit totals, QPay and eBarimt preferences, and an `Idempotency-Key`. The merchant service verifies live inventory, addresses, prices and promotions and returns an HTTPS `checkoutUrl`. The merchant service owns payment reconciliation, order administration, order tracking and fiscal receipt issuance. Provider credentials belong in that service's protected environment. Test the complete workflow with an approved test order before making the payment button available to customers.
