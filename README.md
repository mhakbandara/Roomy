# Roomify (React + Vite)

Roomify is a 2D/3D room planner built with React, Vite, Zustand, React Konva, and React Three Fiber. It supports Firebase Auth and Firestore for saving/loading designs.

## Setup

```bash
npm install
```

### Firebase configuration

Create a local env file:

```bash
cp .env.example .env.local
```

Fill in the values from your Firebase project's web app config:

- VITE_FIREBASE_API_KEY
- VITE_FIREBASE_AUTH_DOMAIN
- VITE_FIREBASE_PROJECT_ID
- VITE_FIREBASE_STORAGE_BUCKET
- VITE_FIREBASE_MESSAGING_SENDER_ID
- VITE_FIREBASE_APP_ID

### Run locally

```bash
npm run dev
```

### Lint and build

```bash
npm run lint
npm run build
```
