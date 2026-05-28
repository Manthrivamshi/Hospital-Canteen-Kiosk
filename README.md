# Hospital Canteen Kiosk

Touchscreen web app prototype for ordering and paying at a hospital canteen screen.

## Open

Open `index.html` in a browser.

## Included

- Food menu with categories and search
- Cart with quantity controls
- Dine-in, takeaway, and ward delivery modes
- UPI, card, and cash payment selection
- Order token and printable receipt
- Recent order history stored in the browser

## Production Notes

The payment flow is a front-end simulation. For live use, connect `placeOrder()` in `app.js` to a backend API, payment gateway, and kitchen receipt printer.
