# [1.5] Cart-to-receipt validation

The storefront smoke test exercised category navigation, search and sorting, product details and images, add and remove, quantity changes, cart persistence after reload, and copying the inquiry summary. It also checked the layout and catalog navigation at desktop and mobile widths.

## Manual steps

1. **erxes → Sales → POS → Orders** (or the approved Sales order pipeline). Use the Espresso Mongolia test channel, an approved test customer and a deliverable test address. Use the merchant-approved checkout connected to that channel to place a cart with one coffee and one candle. The storefront currently sends product inquiries to the merchant through Messenger.
2. Verify the order total against the catalog and the confirmed delivery fee. Complete the approved QPay test payment, then check the corresponding order and payment in **erxes → Payments**.
3. Open the order's fiscal record in **erxes → Mongolian → eBarimt**. Match the paid amount and order identifier with the receipt, check the QR, and confirm the merchant's delivery handoff. Record the test order, payment and receipt references inside the authorized tenant.
4. Replay the payment confirmation or refresh the receipt view to verify that the order has one payment and one receipt. Exercise cancellation or refund using the approved test flow.

Live validation requires the tenant, an enabled order channel, QPay, and fiscal configuration.
