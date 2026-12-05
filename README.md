# HelpDesk – Customer Support Ticketing System

A MERN-stack capstone project with role-based access for Customers, Support Agents and Admins.

## Requirements
- Node.js 20 or newer
- MongoDB Atlas account or local MongoDB
- Two terminals

## 1. Configure the backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and fill in your MongoDB connection string and a long JWT secret.

Windows PowerShell:
```powershell
Copy-Item .env.example .env
```

Example `.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/helpdesk
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

Start the API:
```bash
npm run dev
```
Health check: http://localhost:5000/api/health

## 2. Start the frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (normally http://localhost:5173).

During development, Vite proxies `/api` and `/socket.io` to the backend at
`http://localhost:5000`, so HTTP requests and live ticket replies use the same
connection without extra frontend configuration. For a separately hosted
frontend, set `VITE_API_URL` to the backend API URL (for example,
`https://api.example.com/api`) and `VITE_SOCKET_URL` to the backend origin
(for example, `https://api.example.com`) in `frontend/.env`, then restart Vite.

## 3. Create the first admin
Register a normal account in the app. To make it an admin, connect to your MongoDB database and update that user's `role` field to `admin` in the `users` collection. Do not expose this ability in public registration.

You can also create an agent by changing another registered user's `role` to `agent`.

## Roles
- **Customer:** create tickets, view own tickets, reply to tickets.
- **Agent:** view assigned and unassigned tickets, reply, update ticket status.
- **Admin:** view all tickets, assign agents, view dashboard statistics.

## API overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/tickets`
- `POST /api/tickets`
- `GET /api/tickets/:id`
- `POST /api/tickets/:id/replies`
- `PATCH /api/tickets/:id/status`
- `PATCH /api/tickets/:id/assign` (admin)
- `GET /api/dashboard/stats`

All protected routes require `Authorization: Bearer <token>`.

## Notes
- `backend/.env` is intentionally not included. Never commit secrets.
- `node_modules` folders are not included; install dependencies with `npm install`.
- This is a learning project. Review and understand the code before submission, test with your own MongoDB database, and customize the project details to match your course brief.

## Deploy your own copy on Render

The Render Blueprint (`render.yaml`) builds the React app and starts Express.
Express serves the frontend, API, and live connections under the same URL.
Credit the original project author when publishing this copy and confirm you
have permission to share the source.

1. Create a MongoDB Atlas cluster in your account. Create a database user with
   read and write access to `helpdesk`. Copy the Drivers connection string, use
   that user's password, and set the database path to `/helpdesk` before the
   query string. URL-encode any reserved characters in the password.
2. Push this folder to a repository in your own GitHub account. Keep it private
   if you only have permission to deploy the app. Keep credentials out of Git.
3. In Render, select **New → Blueprint**, connect that repository, and enter your
   Atlas connection string for `MONGO_URI`. Render generates `JWT_SECRET` for
   you. Leave the Blueprint rooted at the repository root.
4. Open the web service in Render and find its outbound IP ranges under
   **Connect → Outbound**. Add those ranges to the Atlas project's IP access
   list, then retry the deployment if the initial start failed while Atlas was
   blocking access.
5. Open your Render URL. Check `/api/health`, register a fresh user, create a
   ticket, and add a reply. See the admin section above for assigning roles
   in your own database.

Docs: [Render Blueprints](https://render.com/docs/blueprint-spec),
[Render outbound IPs](https://render.com/docs/outbound-ip-addresses),
[Atlas IP access list](https://www.mongodb.com/docs/atlas/security/ip-access-list/).
