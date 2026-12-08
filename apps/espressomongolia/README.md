# Espresso Mongolia

Mongolian storefront for Espresso Mongolia's capsule coffee, candles, machines, tea and accessories. The catalog snapshots the merchant's public product IDs, categories, prices and photos. The storefront keeps the cart in browser storage and prepares a product inquiry to send to the merchant. [Public catalog](https://espressomongolia.mn/products?p)

## Run locally

From this directory with Node 22 and Corepack installed, run:

```bash
corepack pnpm install --frozen-lockfile --ignore-workspace
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm build
corepack pnpm dev
```

Open `http://127.0.0.1:4195`. Vercel builds and serves the same static `dist` application.

## Manual steps

- [1.1 Import categories, products and prices](docs/catalog-import.md)
- [1.2 Configure QPay](docs/qpay.md)
- [1.3 Configure eBarimt](docs/ebarimt.md)
- [1.4 Configure delivery and order statuses](docs/fulfillment.md)
- [1.5 Validate cart to receipt](docs/validation.md)
