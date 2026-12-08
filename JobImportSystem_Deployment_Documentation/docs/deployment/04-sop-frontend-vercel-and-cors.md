# 04 --- SOP: Vercel Frontend, API URL, and CORS

## Purpose

Ensure the deployed browser UI can reach the deployed API.

## Frontend API URL

The frontend pages should use a configurable API base URL, such as:
`process.env.NEXT_PUBLIC_API_URL || "https://jobimportsystem.onrender.com"`

Do not use `localhost` or `127.0.0.1` as the production API address.

## Vercel environment SOP

1.  Open Vercel project settings → Environment Variables.
2.  Add `NEXT_PUBLIC_API_URL` with the deployed backend base URL.
3.  Select the intended deployment environments.
4.  Save.
5.  Redeploy so the build receives the updated public variable.
6.  Test all frontend routes.

## CORS SOP

1.  In browser DevTools, inspect the failing request and `Origin`.
2.  In FastAPI, add the exact frontend origin to
    `CORSMiddleware.allow_origins`.
3.  Do not add broad wildcard origins when credentials are enabled.
4.  Redeploy Render.
5.  Reload the Vercel site and verify the API response in Network tab.

## Verification checklist

-   Dashboard metrics load.
-   Jobs list loads and pagination/search work.
-   Import history loads.
-   Failed records page loads.
-   Import button submits to the API and returns task information.
-   No CORS or failed-fetch errors remain in browser console.
