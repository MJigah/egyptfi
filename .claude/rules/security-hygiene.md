# Security and hygiene (frontend)

- **Secrets:** never read, print, paste or commit `.env*` files or key material. Never put secrets in `NEXT_PUBLIC_*` variables (they ship to the browser). If you spot one in code, report it and do not copy its value anywhere.
- **Logging:** no `console.*` of auth state, headers, API keys, tokens, wallet secrets or PINs. Use a small logger or remove the line. Never log full request headers.
- **Auth:** no "temporary for development" bypasses or commented-out auth. Do not weaken `middleware.ts` or route protection; flag problems to the user instead.
- **Client storage:** `localStorage` may hold non-sensitive merchant display info only. Never store private keys, PINs or raw API secrets. Treat anything read from storage or the URL as untrusted input.
- **Wallet and payments:** show the exact amount, token, recipient and network before any signing prompt. Disable the trigger while a transaction is pending. Never auto-submit.
- **Rendering untrusted data:** no `dangerouslySetInnerHTML` with user or merchant content. Validate uploads (type and size) client-side as a courtesy; the server is the authority.
- **Dependencies:** pin versions, no `"latest"`. Ask before adding packages.
- **Repo hygiene:** do not create root-level scratch files. Put experiments in the session scratchpad, not the repo. Past commits contained secrets; if you see credentials in history or files, tell the user so they can rotate them.
