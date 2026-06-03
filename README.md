# PCP FA Backend

Minimal Node.js + Express REST API — deployment-ready for [Render](https://render.com).

---

## 📁 Project Structure

```
backend/
├── src/
│   ├── controllers/        # Request handlers
│   │   ├── root.controller.js
│   │   └── health.controller.js
│   ├── middleware/         # Express middleware
│   │   ├── errorHandler.js
│   │   └── requestLogger.js
│   ├── models/             # Database models (future)
│   ├── routes/             # Route definitions
│   │   ├── root.routes.js
│   │   └── health.routes.js
│   ├── services/           # Business logic layer (future)
│   ├── utils/              # Helper utilities (future)
│   ├── app.js              # Express app setup
│   └── server.js           # HTTP server entry point
├── .env.example            # Environment variable template
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and set values as needed.

### 3. Run in development mode

```bash
npm run dev
```

### 4. Run in production mode

```bash
npm start
```

---

## 🔗 API Endpoints

| Method | Route     | Description             |
|--------|-----------|-------------------------|
| GET    | `/`       | Root — API ready check  |
| GET    | `/health` | Health status check     |

### `GET /`

```json
{
  "success": true,
  "message": "PCP FA Backend Ready"
}
```

### `GET /health`

```json
{
  "success": true,
  "database": "not_connected_yet",
  "status": "ready"
}
```

---

## ⚙️ Environment Variables

| Variable      | Default         | Description                     |
|---------------|-----------------|---------------------------------|
| `PORT`        | `5000`          | Port the server listens on      |
| `NODE_ENV`    | `development`   | Runtime environment             |

See [`.env.example`](.env.example) for all available variables.

---

## ☁️ Deploying to Render

1. Push the `backend/` folder (or the repo root) to GitHub.
2. Create a new **Web Service** on Render.
3. Set the **Build Command**: `npm install`
4. Set the **Start Command**: `npm start`
5. Add environment variables in the Render dashboard (from `.env.example`).
6. Render automatically uses `process.env.PORT` — no extra config needed.

---

## 🛣️ Roadmap

- [ ] MongoDB / Mongoose integration
- [ ] JWT Authentication
- [ ] User & role management
- [ ] Input validation (express-validator / Joi)
- [ ] Rate limiting
