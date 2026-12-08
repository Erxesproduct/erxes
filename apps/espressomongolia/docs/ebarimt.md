# [1.3] eBarimt

## Manual steps

1. **erxes → Mongolian → Settings → eBarimt** (`/mongolian/settings/ebarimt`). Configure the merchant's verified tax entity, branch, register and PosAPI connection with the accounting team.
2. **Mongolian → Settings → eBarimt → Product groups** (`/mongolian/settings/ebarimt/product-groups`) and **Product rules on tax** (`/mongolian/settings/ebarimt/product-rules-on-tax`). Map the imported codes to the approved fiscal product and tax classifications.
3. **Mongolian → Settings → eBarimt → POS input** (`/mongolian/settings/ebarimt/pos-in`) or **Stage input** (`/mongolian/settings/ebarimt/stage-in`). Connect the Espresso Mongolia channel used by the tenant and confirm the test issue and cancellation procedures.
4. After a verified payment, compare the receipt number, QR and total with the order and fiscal record. Retry issuance for the same order to verify only one receipt exists. Exercise the approved refund or cancellation procedure.
