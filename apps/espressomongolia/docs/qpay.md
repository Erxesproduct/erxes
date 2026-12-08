# [1.2] QPay

## Manual steps

1. **erxes → Payments → Settings → Payment methods** (`/payment/settings/methods`). Use the correct Espresso Mongolia tenant. Add a QPay method with the merchant-approved credentials and invoice configuration supplied by QPay. Enter credentials in protected tenant or server configuration.
2. **erxes → Sales → Settings → POS → Espresso Mongolia channel** (`/sales/settings/pos`), if the tenant fulfills online sales through POS. Assign the configured QPay method to the actual online order channel. Confirm the checkout surface connected to the channel before publishing a pay action.
3. Use a test merchant or an approved test amount. Verify that successful payment is tied to the correct order, currency and amount. Recheck the same invoice to verify the paid transition occurs once. Verify an expired or cancelled invoice leaves the order unpaid.
