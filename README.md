This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## The API

The client area (`/client/*`) runs on the Veridok API; the admin panel still runs on demonstration data.

| Variable | Where | Value |
| --- | --- | --- |
| `VERIDOK_API_URL` | server only | Address of the API. Defaults to `http://localhost:5006` in development; required in production |

- The browser only talks to this app. `src/app/api` passes the calls on and keeps the tokens in `httpOnly` cookies, so no
  script on the page can read them. Only the client's endpoints are reachable.
- The visitor's address goes in `X-Forwarded-For`, and the API records it in the custody log. In production the reverse
  proxy must append the real address, and the API must list this server in its known proxies when it is not on loopback.
- Files go in 5 MB parts, exactly as the client has them (`src/features/client/api/upload-file.ts`). Hosts that limit
  request bodies below that, such as Vercel functions (4.5 MB), cannot serve the uploads.
- Each refresh token works once, and the swap is shared in memory: run a single instance of this app, or move
  `swapTokens` to a shared store first.

## End-to-end tests

Playwright opens the production build over the **real API** and checks every page (desktop and mobile), every link, every
button and the main journeys. A button that does nothing, a broken link or an error in the console fails the run.

It needs Docker (a throwaway PostgreSQL), the .NET SDK and the backend repository next to this one, or its path in
`VERIDOK_BACKEND_DIR`.

```bash
npx playwright install chromium   # once
npm run e2e                       # everything
npm run e2e:ui                    # visual runner, to watch and debug
```

New pages go in `ROUTES`, in `e2e/support.ts`. The API's output, with the e-mails it would send, is in `test-results-api.log`.
