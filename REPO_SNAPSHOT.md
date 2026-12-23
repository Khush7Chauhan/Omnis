# REPO_SNAPSHOT

## 1. Folder Structure

```text
.gitignore
Zoom/
Zoom/backend/
Zoom/backend/package.json
Zoom/backend/src/
Zoom/backend/src/app.js
Zoom/backend/src/controllers/
Zoom/backend/src/controllers/socketManager.js
Zoom/backend/src/controllers/user.controller.js
Zoom/backend/src/models/
Zoom/backend/src/models/meeting.model.js
Zoom/backend/src/models/user.model.js
Zoom/backend/src/routes/
Zoom/backend/src/routes/users.routes.js
Zoom/frontend/
Zoom/frontend/.gitignore
Zoom/frontend/package.json
Zoom/frontend/public/
Zoom/frontend/public/background.png
Zoom/frontend/public/favicon.ico
Zoom/frontend/public/index.html
Zoom/frontend/public/logo192.png
Zoom/frontend/public/logo3.png
Zoom/frontend/public/logo512.png
Zoom/frontend/public/manifest.json
Zoom/frontend/public/mobile.png
Zoom/frontend/public/robots.txt
Zoom/frontend/README.md
Zoom/frontend/src/
Zoom/frontend/src/App.css
Zoom/frontend/src/App.js
Zoom/frontend/src/App.test.js
Zoom/frontend/src/contexts/
Zoom/frontend/src/contexts/AuthContext.jsx
Zoom/frontend/src/contexts/backend.code-workspace
Zoom/frontend/src/environment.js
Zoom/frontend/src/index.css
Zoom/frontend/src/index.js
Zoom/frontend/src/logo.svg
Zoom/frontend/src/pages/
Zoom/frontend/src/pages/authentication.jsx
Zoom/frontend/src/pages/history.jsx
Zoom/frontend/src/pages/home.jsx
Zoom/frontend/src/pages/landing.jsx
Zoom/frontend/src/pages/VideoMeet.jsx
Zoom/frontend/src/reportWebVitals.js
Zoom/frontend/src/setupTests.js
Zoom/frontend/src/styles/
Zoom/frontend/src/styles/videoComponent.module.css
Zoom/frontend/src/utils/
Zoom/frontend/src/utils/withAuth.jsx
Zoom/README.md
```

Excluded: `node_modules`, `.git`, `dist`, `build`, `coverage`, `.next`, `package-lock.json`, `yarn.lock`, and `pnpm-lock.yaml`.

## 2. All `package.json` Files

### `Zoom/backend/package.json`

```json
{
  "name": "backend",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "type": "module",
  "scripts": {
    "dev": "nodemon src/app.js",
    "start": "node src/app.js",
    "prod": "pm2 src/app.js"
  },
  "author": "apnacollege",
  "license": "ISC",
  "dependencies": {
    "bcrypt": "^5.1.1",
    "cors": "^2.8.5",
    "crypto": "^1.0.1",
    "express": "^4.18.2",
    "http-status": "^1.7.3",
    "mongoose": "^8.0.3",
    "nodemon": "^3.0.2",
    "socket.io": "^4.7.3"
  }
}
```

- Module system: ESM (`"type": "module"`); source imports use ES modules.
- Node requirement: no `.nvmrc`, `.node-version`, `.tool-versions`, or `engines` field found.

### `Zoom/frontend/package.json`

```json
{
  "name": "frontend",
  "version": "0.1.0",
  "private": true,
  "dependencies": {
    "@emotion/react": "^11.11.3",
    "@emotion/styled": "^11.11.0",
    "@mui/icons-material": "^5.15.4",
    "@mui/material": "^5.15.4",
    "@testing-library/jest-dom": "^5.17.0",
    "@testing-library/react": "^13.4.0",
    "@testing-library/user-event": "^13.5.0",
    "axios": "^1.6.5",
    "http-status": "^1.7.3",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.21.1",
    "react-scripts": "5.0.1",
    "socket.io-client": "^4.7.3",
    "web-vitals": "^2.1.4"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  },
  "eslintConfig": {
    "extends": [
      "react-app",
      "react-app/jest"
    ]
  },
  "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all"
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  }
}
```

- Module system: Create React App/React source uses ES modules; no `"type": "module"` field. No CommonJS `require()` usage found.
- Node requirement: no `.nvmrc`, `.node-version`, `.tool-versions`, or `engines` field found.

## 3. Config Files

No Vite, Tailwind, PostCSS, ESLint, Babel, Nodemon, jsconfig, tsconfig, Vercel, Render, Docker, or Docker Compose config file was found. The frontend ESLint and Browserslist configuration is embedded in `Zoom/frontend/package.json`.

### `Zoom/frontend/src/contexts/backend.code-workspace`

```json
{
	"folders": [
		{
			"path": "../../../backend"
		},
		{
			"path": "../.."
		}
	],
	"settings": {}
}
```

### `Zoom/frontend/public/manifest.json`

```json
{
  "short_name": "React App",
  "name": "Create React App Sample",
  "icons": [
    {
      "src": "favicon.ico",
      "sizes": "64x64 32x32 24x24 16x16",
      "type": "image/x-icon"
    },
    {
      "src": "logo192.png",
      "type": "image/png",
      "sizes": "192x192"
    },
    {
      "src": "logo512.png",
      "type": "image/png",
      "sizes": "512x512"
    }
  ],
  "start_url": ".",
  "display": "standalone",
  "theme_color": "#000000",
  "background_color": "#ffffff"
}
```

## 4. Environment Variables (NAMES ONLY)

No `.env*` files were found. `.env` paths are ignored by the repository `.gitignore`.

### Backend

- `PORT`

### Frontend

- None found in `process.env.*`, `import.meta.env.*`, or `REACT_APP_*` references.

## 5. Backend Inventory (Express + MongoDB)

### Entry point and startup

- Entry point: `Zoom/backend/src/app.js`
- Startup: creates Express app and HTTP server, initializes Socket.io through `connectToSocket`, sets `port` from `PORT` or `8000`, connects to MongoDB, then listens on the configured port.
- Database: `mongoose.connect(...)` uses a hardcoded MongoDB Atlas URI; credentials are intentionally omitted from this snapshot.
- Middleware order:
  1. `cors()`
  2. `express.json({ limit: "40kb" })`
  3. `express.urlencoded({ limit: "40kb", extended: true })`
  4. `/api/v1/users` route mounting
- Global Express error handler: none.
- Route-level error handling: controller-level `try/catch`; no shared error middleware.
- CORS: Express `cors()` with default options; Socket.io allows `*`, `GET` and `POST`, credentials enabled, and all request headers.

### API endpoints

| Method | Full Path | Auth/Middleware | Controller File & Function |
|---|---|---|---|
| POST | `/api/v1/users/login` | None; validates username/password body fields | `Zoom/backend/src/controllers/user.controller.js` — `login` |
| POST | `/api/v1/users/register` | None; reads name/username/password body fields | `Zoom/backend/src/controllers/user.controller.js` — `register` |
| POST | `/api/v1/users/add_to_activity` | None; token read from request body | `Zoom/backend/src/controllers/user.controller.js` — `addToHistory` |
| GET | `/api/v1/users/get_all_activity` | None; token read from query string | `Zoom/backend/src/controllers/user.controller.js` — `getUserHistory` |

### Mongoose models

#### `User`

- File: `Zoom/backend/src/models/user.model.js`
- Fields:
  - `name`: `String`, required
  - `username`: `String`, required, unique
  - `password`: `String`, required
  - `token`: `String`
- Refs: none
- Defaults: none
- Enums: none
- Hooks: none
- Methods: none
- Statics: none
- Indexes: unique index on `username` via the field's `unique: true` option

#### `Meeting`

- File: `Zoom/backend/src/models/meeting.model.js`
- Fields:
  - `user_id`: `String`
  - `meetingCode`: `String`, required
  - `date`: `Date`, default `Date.now`, required
- Refs: none
- Enums: none
- Hooks: none
- Methods: none
- Statics: none
- Indexes: none declared

### Extra integrations

- Authentication: custom random token. On successful login, creates a 20-byte hex token and stores it in `User.token`; token is sent as response data and later passed as a body/query parameter. No JWT, cookie, session, OAuth, or auth middleware.
- Password hashing: `bcrypt` for registration and login comparison.
- Random tokens: Node `crypto`.
- Socket.io: `Zoom/backend/src/controllers/socketManager.js`; room membership, signaling, chat, participant join/leave, and in-memory room/message/online-time maps.
- Socket events: `join-call`, `signal`, `chat-message`, `disconnect`, and emitted `user-joined`, `chat-message`, `user-left`.
- File uploads: none found.
- Cloud storage/CDN integrations: none found.
- Email: none found.
- Payments: none found.
- Cron jobs: none found.
- Validation library: none; basic controller field checks and Mongoose validation.
- Testing: no backend test setup found.

## 6. Frontend Inventory (React)

### Entry point and routing

- Entry point: `Zoom/frontend/src/index.js`
- React DOM root: `#root` in `Zoom/frontend/public/index.html`
- Provider wrapping: `<AuthProvider>` is inside `<BrowserRouter>` and outside `<Routes>`.
- Strict mode: enabled.

| URL Path | Component File | Public/Protected | Layout Wrapper |
|---|---|---|---|
| `/` | `Zoom/frontend/src/pages/landing.jsx` | Public | None |
| `/auth` | `Zoom/frontend/src/pages/authentication.jsx` | Public | `ThemeProvider` and MUI `Grid/Paper/CssBaseline` |
| `/home` | `Zoom/frontend/src/pages/home.jsx` | Protected by `withAuth(HomeComponent)` | None |
| `/history` | `Zoom/frontend/src/pages/history.jsx` | Public route; API requires a stored token | None |
| `/:url` | `Zoom/frontend/src/pages/VideoMeet.jsx` | Public route | None |

### State management

- React Context: `AuthContext` in `Zoom/frontend/src/contexts/AuthContext.jsx`.
- Context provider: `AuthProvider` in `App.js`.
- Local component state: React `useState`; no Redux, Zustand, or TanStack Query setup found.

### API client setup

- Axios client in `AuthContext.jsx`.
- Base URL: `server/api/v1/users`, where `server` comes from `Zoom/frontend/src/environment.js`.
- Current environment switch: production URL enabled; localhost is the alternate value.
- Interceptors: none.
- Request methods:
  - `POST /register`
  - `POST /login`
  - `GET /get_all_activity` with `token` query parameter
  - `POST /add_to_activity` with body token
- Token storage: `localStorage["token"]`.
- Token refresh: none.
- Logout: removes `token` from `localStorage`.

### Styling/UI stack

- Create React App (`react-scripts` 5.0.1).
- React 18.2.
- React Router 6.21.
- MUI Material 5.15 with Emotion.
- MUI icons 5.15.
- Tailwind: none found.
- CSS Modules: `Zoom/frontend/src/styles/videoComponent.module.css`.
- Global CSS: `Zoom/frontend/src/index.css` and `Zoom/frontend/src/App.css`.
- Icon library: MUI icons.
- External UI component library: MUI only.

### Browser-only dependencies/APIs

- `localStorage`: token storage and `withAuth` route guard.
- `window.location.href`: end-call navigation.
- `window.localStream`: shared local WebRTC media stream.
- MediaDevices: `getUserMedia`, `getDisplayMedia`.
- MediaStream, MediaStreamDestination, RTCPeerConnection, RTCSessionDescription, RTCIceCandidate.
- Web Audio: `AudioContext`, oscillator, audio track.
- Canvas: `document.createElement("canvas")`, 2D fill and `captureStream`.
- WebSocket signaling: Socket.io client.
- Google STUN: `stun:stun.l.google.com:19302`.
- Browser video and chat UI.

## 7. Migration Gotchas

- Secret risk: `Zoom/backend/src/app.js` contains a hardcoded MongoDB Atlas URI with embedded credentials; no value is reproduced here.
- Hardcoded production backend URL: `https://apnacollegebackend.onrender.com` in `Zoom/frontend/src/environment.js`.
- Hardcoded local backend URL: `http://localhost:8000` in `Zoom/frontend/src/environment.js`.
- Hardcoded external page asset: Unsplash wallpaper URL in `authentication.jsx`.
- Socket/WebRTC STUN endpoint is hardcoded to Google STUN.
- Create React App development URL references `http://localhost:3000` appear in the frontend README only.
- Mixed source extensions: backend `.js` and frontend mix `.js` and `.jsx`.
- `/home` route line contains `s element={<HomeComponent />}` (`s` is an extra JSX attribute on the `Route`) in `Zoom/frontend/src/App.js`.
- `HomeComponent` is wrapped by `withAuth`; `/history` is not wrapped by `withAuth`, although its API calls require a token.
- `withAuth` is implemented with an empty-effect route guard and no route revalidation; it checks `localStorage` directly.
- `VideoMeet.jsx` has a `useEffect` with no dependency array that calls `getPermissions()` on every render.
- `VideoMeet.jsx` starts Socket.io only after the lobby connect action.
- `App.test.js` is an unchanged Create React App template test that expects text matching “learn react”; it may not match the app.
- TODO comments in `VideoMeet.jsx` concern Chrome detection and in `history.jsx` concern an unfinished snackbar.
- No circular imports found in the scanned source.
- No dynamic `require()` calls found.
- `crypto` package is used in a backend controller even though Node provides `crypto` as a built-in; the package is also declared.
- Backend `prod` script is `pm2 src/app.js`, but `pm2` is not declared in `Zoom/backend/package.json`.
