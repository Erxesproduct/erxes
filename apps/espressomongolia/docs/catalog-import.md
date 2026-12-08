# [1.1] Catalog import

The December 8, 2026 export includes 91 listings, 15 named categories and 11 published sale prices in MNT. The storefront groups them into five departments. It uses optimized versions of the merchant's photos, including photos from Barista Mixology set and Love Spell for the homepage. [Espresso Mongolia public catalog](https://espressomongolia.mn/products?p)

## Manual steps

1. **erxes → Settings → Products → Categories** (`/settings/products/categories`). Create or match the named categories in [categories.csv](../data/import/categories.csv) in parent-first order. Ask the merchant to confirm the missing category ID `216869` for Premium Matcha Latte and the seven rows without a source category. The storefront's department assignments are merchandising choices.
2. **erxes → Settings → Products** (`/settings/products`). Download the tenant's current import template and map [products.csv](../data/import/products.csv) to it. Use the stable `ESPRESSO-ZOCHIL-<id>` codes to reconcile imports and avoid duplicates. Keep `unitPrice` as the base price. Load `publishedSalePrice` only through the tenant's approved discount mechanism after confirming active offers with Espresso Mongolia.
3. Check all 91 codes, the category tree, MNT prices, stock against the current merchant inventory, and product photos before activating the order channel. For published stock, reconcile with the merchant's current system.

Run `python scripts/export-catalog.py` from the app directory to refresh the snapshot and CSVs using Python and Pillow. Check the catalog diff, photos, and category mapping before publishing.
