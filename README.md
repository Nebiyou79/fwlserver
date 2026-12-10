# Finance World Booking API — Node.js + MySQL

This replacement intentionally uses the **existing production MySQL tables** (`appointments`, `blocked_dates`, `settings`) rather than the uploaded project's MongoDB collections. It preserves the current frontend API shape and existing booking records.

## Setup
1. Rotate the **MongoDB Atlas password and old SMTP password immediately**: the uploaded `.env(1)` contains real credentials. Do not reuse them. This package does not include those secrets.
2. Place this project **outside** `public_html` (for example, `~/financeworld-node-api`). Copy `.env.example` to `.env` and set new passwords and correct DB username; never place `.env` under the web root.
3. Use cPanel **Setup Node.js App**, choose a supported Node version >=18, application root `financeworld-node-api`, startup file `server.js`. Configure environment variables in cPanel or securely in `.env`. Install dependencies with `npm install --omit=dev`, then restart the app.
4. **Do not switch the live `/api` routing until Node is confirmed running on a staging application URL.** Test `/api/health`, then `/api/appointments/availability?date=YYYY-MM-DD` for a future weekday, then a test POST. Check customer and admin inboxes. The app URL and reverse-proxy arrangement depend on cPanel's Node.js/Passenger configuration.
5. Only after confirming the Node application handles the `/api` path, remove/replace the old PHP `.htaccess` API rewrite. If cPanel maps the Node app under `/api`, the app's route prefix may need adjustment; verify actual mapping first.

## Endpoints
- GET `/api/health` (also checks MySQL)
- GET `/api/appointments/availability?date=YYYY-MM-DD`
- POST `/api/appointments` with `{name,email,phone,service,appointmentType,date,timeSlot:{startTime,endTime},notes}`

## Notes
- No public admin endpoints are included: the old Node project exposed unauthenticated appointment lists, updates, deletes, and test-email operations. Add authenticated admin routes separately.
- Existing MySQL schema must match the PHP bootstrap you provided. The code assumes `appointments.status`, `appointments.start_time`, `blocked_dates.date`, and `settings(name,value)`.
- An advisory lock serializes bookings for each date/time within this Node app. If PHP and Node both accept bookings simultaneously, enforce a suitable unique database constraint or stop PHP writes during cutover.
- Node mail sends are asynchronous after booking confirmation. Errors are logged; production-grade guaranteed delivery requires an email outbox/queue.
- No automatic reminders, virtual meeting links, or admin portal are claimed or included.
# fwlserver
