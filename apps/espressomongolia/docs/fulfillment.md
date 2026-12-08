# [1.4] Delivery and status configuration

The source shop describes delivery within 24 hours depending on the order queue, and lists one option, A zone, at 8,000 ₮ with a 125,000 ₮ threshold. Confirm the zone boundaries, fee waiver behavior, whether the threshold is inclusive, excluded addresses and any regional options with the merchant. [Espresso Mongolia](https://espressomongolia.mn/products?p)

## Manual steps

1. **erxes → Sales → Settings → POS → Espresso Mongolia channel** (`/sales/settings/pos`) when POS owns fulfillment. Apply the confirmed zones and rates in the merchant's connected delivery configuration. Test an A-zone address, a subtotal below and at the threshold, and an address outside service before enabling automatic quotes.
2. **erxes → Sales → Settings → Deals → Boards and pipelines** (`/sales/settings/deals`) when Sales owns the order workflow. Confirm the current stages with the merchant and map New, Awaiting payment, Paid, Preparing, Out for delivery, Delivered, Cancelled and Refunded as appropriate.
3. Move an order to Paid after provider verification. Track eBarimt issuance separately and reconcile refunds against both the payment and fiscal record.
