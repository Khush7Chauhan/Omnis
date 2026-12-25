# Omnis Frontend

The frontend is being migrated to Next.js. The API/authentication layer lives in
`src/lib`, `src/types`, and `src/contexts`; legacy page modules have not been
ported yet.

## Commands

- `npm run dev` starts the Next.js development server.
- `npm run build` builds the Next.js app.
- `npm start` serves the production build.
- `npm run lint` lints the migrated Next.js/authentication code.
- `npx tsc --noEmit` checks TypeScript types.

Set `NEXT_PUBLIC_API_URL` to override the default backend URL.
