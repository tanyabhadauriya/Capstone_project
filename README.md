# FoodShare full-stack capstone

FoodShare includes the existing React/Vite interface and a Node.js/Express API backed by MongoDB through Mongoose. The browser calls the API; Express enforces authentication, roles, listing ownership, request states, and food quantities. 

## Requirements

- Node.js 20 or newer and npm
- A MongoDB connection URI from the MongoDB setup you choose
- Postman (optional, for trying the API independently from the UI)

## Configure and run locally

1. Open this folder in VS Code.
2. Copy `.env.example` to `.env` and fill the required values. PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   Paste your MongoDB connection URI into `MONGODB_URI`. Paste the ImageKit private API key into `IMAGEKIT_PRIVATE_KEY`; find it in your ImageKit dashboard under Developer Options/API keys. Keep this private key on the server and never add it to frontend code. Generate a private JWT secret with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` and paste it into `JWT_SECRET`. The admin email and password are optional; fill in both if you want an admin account created on startup. Use a password of at least 12 characters.

3. Install dependencies from this project folder:

   ```bash
   npm install
   ```

4. Start both the API and frontend:

   ```bash
   npm run dev
   ```

   Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The API runs on `http://localhost:4000`; check `http://localhost:4000/api/health` to see whether it is available. The frontend uses Vite's proxy for `/api`.

## First use

Register a provider account and a receiver account through the app. Providers can add food listings; receivers can request them. A provider can accept or decline incoming requests. Accepted requests move through **collected** (receiver) and **completed** (provider). Impact totals count completed request quantities.

If you configured `ADMIN_EMAIL` and `ADMIN_PASSWORD`, sign in with those values for the admin panel. Admin accounts are created from the server environment, not from public registration.

## Postman

Import `postman/FoodShare.postman_collection.json` and `postman/FoodShare.postman_environment.json`, then select the **FoodShare Local** environment. Start with Health, register or log in, and copy the returned token into the environment's `token` variable. Use the account role required by each endpoint. Copy created IDs into `listingId` and `requestId` when following the sample flow. Use **Upload listing image** to send a JPG, PNG, or WebP file to ImageKit, then copy its returned `imageUrl` into the Create listing request. The collection includes example request bodies with blank password fields.

Route list and permission rules: [`docs/api-contract.md`](docs/api-contract.md).

## Deploy both services together on Vercel

This repository includes a root `vercel.json` for Vercel Services. In the Vercel project settings, set the framework preset to **Services** and deploy from the repository root. Vercel routes `/api/...` requests to the Express backend and all other paths to the Vite frontend. The frontend should keep `VITE_API_URL` blank so it calls the same deployment origin.

Add these environment variables in Vercel Project Settings before deploying:

- `MONGODB_URI`: the MongoDB Atlas connection string.
- `JWT_SECRET`: a private random string at least 32 characters long.
- `IMAGEKIT_PRIVATE_KEY`: optional until image uploads are needed.
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: optional; set both to provision an admin account. The password must be at least 12 characters. `ADMIN_NAME` is optional.

The frontend reaches the backend through the public `/api` rewrite, so no service binding is needed. Configure MongoDB Atlas network access so the Vercel backend can connect. Do not prefix backend secrets with `VITE_`.

## Configuration and safety

- Keep real values in the root `.env`; it is ignored by Git. Never put database credentials or the JWT secret in React/Vite environment variables.
- `.env.example` intentionally has empty connection, secret, admin credential, and ImageKit key values. Fill in only the values you use.
- Public registration accepts only the `provider` and `receiver` roles. The backend never accepts `admin` from a registration request.
- Passwords are hashed with bcrypt. Protected requests use a signed bearer token. The server checks role and listing ownership on every protected action.
- When a provider accepts a request, MongoDB atomically reduces `availableQuantity`; an update that would over-allocate food is rejected.
- Uploaded JPG, PNG, and WebP images are sent to ImageKit from the authenticated backend. MongoDB stores the returned public image URL; the ImageKit private key stays in the root `.env`.

## Project structure

```text
frontend/src/main.jsx   Small React mount entry point
frontend/src/App.jsx    Top-level app composition
frontend/src/hooks/     App state and data actions
frontend/src/routes/    Page composition
frontend/src/components/ Reusable UI components
frontend/src/styles/    Focused stylesheets, imported through styles.css
backend/src/models/     Mongoose models
backend/src/routes/     Express API routes
backend/src/middleware/ Authentication, roles, and errors
docs/                   API contract
postman/                Postman collection and environment template
```





