# FoodShare API contract

Local API origin: `http://localhost:4000`. Every route is prefixed with `/api`. Protected requests use `Authorization: Bearer <token>`. JSON errors have the shape `{ "message": "Readable explanation" }`.

## Accounts

| Method | Route | Access | Body / result |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | `{ name, email, password, role }`; role is `provider` or `receiver`; returns `{ token, user }` |
| POST | `/auth/login` | Public | `{ email, password }`; returns `{ token, user }` |
| GET | `/auth/me` | Signed in | Returns `{ user }` |

The admin role is not available through registration. The optional `ADMIN_EMAIL` and `ADMIN_PASSWORD` root environment values create the administrator at server startup.

## Listings

| Method | Route | Access | Details |
| --- | --- | --- | --- |
| GET | `/listings?search=&category=&location=&availability=` | Public | Available, unexpired food with remaining quantity; optional filters; public responses include provider name only |
| GET | `/listings/:id` | Public | One listing |
| GET | `/listings/mine` | Provider | Current provider's listings |
| POST | `/listings` | Provider | Create a listing; `quantity` must be a positive integer and `availableUntil` in the future |
| PATCH | `/listings/:id` | Owner or admin | Update listing fields; active accepted/collected pickups prevent edits |
| DELETE | `/listings/:id` | Owner or admin | Soft-remove from discovery; active pickups prevent removal |
| POST | `/uploads` | Provider | Multipart form field `image`; JPG, PNG, or WebP, up to 4 MB. Uploads to ImageKit and returns `{ imageUrl, fileId }`; requires `IMAGEKIT_PRIVATE_KEY` in the project-root `.env`. |

Create listing body fields: `{ name, category, quantity, unit, availableUntil, pickupLocation, latitude, longitude, description, imageUrl }`. Listing responses include `_id`, `provider: { _id, name }`, `quantity`, `availableQuantity`, and `status`.

## Requests

| Method | Route | Access | Details |
| --- | --- | --- | --- |
| POST | `/requests` | Receiver | `{ listingId, quantity, pickupTime, note }`; creates a pending request |
| GET | `/requests` | Signed in | Receivers see their requests; providers see requests for their listings; admins see all |
| PATCH | `/requests/:id/status` | Role and ownership checked | Provider: pending → accepted/rejected; receiver: accepted → collected; provider: collected → completed |
| DELETE | `/requests/:id` | Signed in, request participant checked | Hides the request from the current user’s list |

Acceptance atomically reserves the requested quantity from the listing. Requests that exceed remaining stock are rejected. Rejection does not reserve stock.

## Community and admin

| Method | Route | Access | Details |
| --- | --- | --- | --- |
| GET | `/stats` | Public | Counts listings, completed requests, providers, receivers, and completed portions |
| GET | `/messages` | Signed in | Notifications addressed to the user or role |
| PATCH | `/messages/:id/read` | Signed in, recipient checked | Marks one message read |
| DELETE | `/messages/:id` | Signed in, recipient checked | Hides one message from the current user's inbox |
| GET | `/admin/overview` | Admin | Summary counts and recent users, listings, and requests |

`GET /health` is public and returns `{ status: "ok", service: "foodshare-api" }` when the API process is running.
