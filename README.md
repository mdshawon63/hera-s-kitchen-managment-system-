# hera_kithen — Food Delivery

A food ordering website with a React + Vite frontend and a Django REST API backed by PostgreSQL.

## Project structure

```text
frontend/   React, Vite, Tailwind CSS, and React Router
backend/    Django REST API, JWT authentication, and PostgreSQL settings
```

## Frontend

Requirements: Node.js and npm.

From the project root, run:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

Production build:

```powershell
npm run build
```

### Pages and routes

- `/` — home page, featured dishes, and checkout
- `/menu` — searchable, category-filtered menu
- Any unmatched URL — not-found page

Shared React components are in `frontend/src/components/`; route pages are in `frontend/src/pages/`.

## Backend

Requirements: Python 3.10+ and a running PostgreSQL server.

From the project root, create a virtual environment and install the backend dependencies:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Edit `backend/.env` with your PostgreSQL database name, username, password, host, and port. Create the database in PostgreSQL before running migrations. Set a private, randomly generated `SECRET_KEY` for any non-development environment, and set `DEBUG=False` outside local development.

Create and apply database migrations, then start the API:

```powershell
py manage.py makemigrations orders
py manage.py migrate
py manage.py createsuperuser
py manage.py runserver
```

The API is available at `http://localhost:8000/`. Add available menu items through the Django admin at `http://localhost:8000/admin/`. Order placement uses menu-item IDs from the database, so populate the menu before testing checkout.

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/menu/` | List available menu items |
| `GET` | `/api/menu/?category=Burgers` | Filter menu by category |
| `GET` | `/api/menu/?search=burger` | Search menu by name |
| `POST` | `/api/orders/` | Place an order |
| `GET` | `/api/orders/mine/` | List the authenticated user's orders |
| `POST` | `/api/auth/token/` | Obtain JWT access and refresh tokens |
| `POST` | `/api/auth/token/refresh/` | Refresh an access token |

Send JWTs as `Authorization: Bearer <access-token>`. The order endpoint also allows guest checkout.

## Notes

- The frontend currently uses sample menu data in `frontend/src/data.js`.
- The backend reads database and secret-key settings from `backend/.env`. Do not commit `.env` files or real credentials.
- Configure `CORS_ALLOWED_ORIGINS` in the backend environment when the frontend is hosted on a different origin.
