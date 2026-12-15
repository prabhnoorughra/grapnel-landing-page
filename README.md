# Grapnel landing page

Next.js App Router, React, locally bundled Geist fonts and Lucide icons. The order replay is a browser-only illustration; no credentials, backend, or vendor calls are needed.

```sh
npm ci
npm run dev -- --port 4120
```

Open http://127.0.0.1:4120/. Use Node.js 24 LTS or later.

Run `npm run build` then `npm test` to test the production build on loopback port 4121. Playwright needs its Chromium browser, or set `CHROMIUM_PATH` to an existing compatible executable.

When changing the replay, check `openapi/openapi.json`, `docs/test-mode.mdx` and `test/integration/test-mode.test.ts` on the API’s main branch. The request is a JSON body, the result is a subset of the retrieved order, and the animation does not represent API latency.

## Developer links

The homepage opens the local request builder at `/docs#console`. It generates read-only curl commands without taking credentials or sending requests. The commands use the endpoints in Grapnel-AI/api's OpenAPI specification.

Set these public variables before building to connect hosted services.

- `NEXT_PUBLIC_CONSOLE_URL` points Developers to the partner dashboard.
- `NEXT_PUBLIC_DOCS_URL` points both documentation links to the hosted reference. The Mintlify project lives under `docs/` in Grapnel-AI/api. Connect that directory to Mintlify and configure docs.grapnel.trade before setting this URL.
- `NEXT_PUBLIC_CONTACT_URL` overrides the default mailto:mathu@grapnel.trade contact link.
