# FlightApp Schema Alignment

This branch updates the application to match the manager-approved data model.

## Database setup

1. Connect to your PostgreSQL instance.
2. Run `postgres_schema.sql` to drop any legacy tables and create the exact schema required by the ER diagrams (User, Notification, Service, Location, Booking, Payment, Invoices, Cancellation, Reviews).
3. Start the server once (`npm install && npm run dev` inside `server/`) so Sequelize can sync and seed:
   - Admin account email pulled from `ADMIN_EMAILS`/`ADMIN_EMAIL` or defaults to `admin@flightapp.local` (phone `555-0000`).
   - Sample travelers, services, locations, booking, payment, invoice, and notifications.

## Authentication changes

- Registration collects **name, email, phone**.
- Login verifies email + phone and still issues JWTs.
- Admin role is inferred by email (matches `ADMIN_EMAILS` or `ADMIN_EMAIL`).

## Application changes

- Booking now links a user, service, and location; payments and cancellations reference bookings.
- Notifications surface key events (registration, booking creation, payment, cancellation, reviews) and are visible from the new bell icon in the navigation bar.
- Only administrator accounts can cancel bookings; refunds are recorded in the `Cancellation` table.
- Front-end flows (bookings, payments, invoices, reviews, admin dashboard) now use the new field names.

## Running locally

```bash
# server
cd server
npm install
npm run dev

# client (in a separate shell)
cd client
npm install
npm run dev
```

Ensure `VITE_API_BASE` points at the server (`http://localhost:4000/api` by default).

