# h2goa.com → h2hair.ca (301 redirect)

A Next.js app whose only job is to permanently redirect every request for
**h2goa.com** and **www.h2goa.com** to **h2hair.ca**, preserving the path and
query string.

## Why this exists

GoDaddy's built-in domain forwarding never provisioned an SSL certificate for
either hostname. Because the old site was served by Framer, which sends an
HSTS header, browsers now refuse to load these domains over plain HTTP — so
visitors got a blank page instead of a redirect. Vercel issues certificates for
both hostnames automatically, which removes that failure mode.

## How it works

All the logic is in `next.config.js`. Next.js compiles `redirects()` into
Vercel's edge routing layer, so **no serverless function is invoked** — the
redirects are fast, free, and have no cold start. The React page in `app/` is a
safety net that only renders if something is misconfigured.

| Request | Redirects to |
|---|---|
| `/` | `https://h2hair.ca` |
| `/services/colour` | `https://h2hair.ca/services/colour` |
| `/book?stylist=hannah` | `https://h2hair.ca/book?stylist=hannah` |
| `/about/` | `https://h2hair.ca/about` (single hop) |

## Deploy

```bash
npm install
npm run build      # verify it builds
vercel --prod      # or connect the repo at vercel.com/new
```

### Add both domains in Vercel

Project → Settings → Domains. Add **both**:

- `h2goa.com`
- `www.h2goa.com`

Adding only the apex is what broke the previous two attempts. Vercel will offer
to redirect one to the other — decline it; both should point at this project so
each gets its own certificate.

### DNS at GoDaddy

Use the exact values Vercel shows you on the Domains screen; they are
occasionally account-specific. At time of writing they are:

| Type | Name | Value |
|---|---|---|
| A | `@` | `76.76.21.21` |
| CNAME | `www` | `cname.vercel-dns.com` |

Remove the previous `A @ → 138.68.125.144` and `CNAME www → edge.domain-forward.com`
records. Keep the `NS`, `SOA`, `_domainconnect` and `google-site-verification`
TXT records untouched — you need that TXT record for Search Console.

Certificates are usually issued within a minute or two of DNS resolving.

## Configuration

Set these in Vercel → Settings → Environment Variables (both optional):

| Variable | Default | Notes |
|---|---|---|
| `REDIRECT_TARGET` | `https://h2hair.ca` | Destination origin, no trailing slash |
| `REDIRECT_STATUS` | `301` | Use `302` while testing (see below) |

### Test with a 302 first

A 301 is cached by browsers more or less permanently — if you deploy a wrong
destination, visitors who hit it once will keep going there even after you fix
it, and you cannot clear their cache. Deploy with `REDIRECT_STATUS=302`,
confirm the destination is right, then switch to `301` and redeploy.

### Renamed pages

If any URLs changed in the move, add them to `PATH_MAP` in `next.config.js`:

```js
const PATH_MAP = {
  '/our-team': '/about',
  '/book-now': '/appointments',
};
```

Anything not listed keeps its path. Mapping old URLs to their real new
equivalents preserves more ranking signal than sending everything to the
homepage.

## Verify after deploying

```bash
curl -sI https://h2goa.com/           | grep -i -E '^(HTTP|location)'
curl -sI https://www.h2goa.com/       | grep -i -E '^(HTTP|location)'
curl -sI https://h2goa.com/services   | grep -i -E '^(HTTP|location)'
```

Each should return `301` with the matching `h2hair.ca` `Location`. Test in a
fresh private window rather than a tab you've already loaded — browsers cache
SSL failures and redirects aggressively.

## After it's live

In Google Search Console, run **Change of Address** on the h2goa.com property
pointing to h2hair.ca. The 301 does the real work; this tells Google explicitly
and speeds up the transfer.
