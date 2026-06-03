# stablewealth.net DNS cutover notes

Date: 2026-06-03

## Current live Cloudflare Pages site

Production Pages URL:

```text
https://stablewealth-net.pages.dev
```

Deployment preview URL:

```text
https://35480388.stablewealth-net.pages.dev
```

GitHub repo:

```text
https://github.com/Airmidint/stablewealth-net
```

Cloudflare Pages project:

```text
stablewealth-net
```

## Cloudflare Pages custom domains already added

The following custom domains were successfully added to the Cloudflare Pages project through the Cloudflare API:

```text
stablewealth.net
www.stablewealth.net
```

Current Cloudflare status after adding:

```text
stablewealth.net       pending
www.stablewealth.net   pending / CNAME record not set
```

## Current public DNS before cutover

Both root and www currently resolve to the old GoDaddy/hosting IP:

```text
stablewealth.net       66.96.147.160
www.stablewealth.net   66.96.147.160
```

The old HTTPS endpoint has a certificate mismatch.

## Recommended clean setup: keep registrar at GoDaddy, move DNS hosting to Cloudflare

This is the best long-term option because Cloudflare can handle the root/apex domain cleanly with CNAME flattening and SSL.

Steps:

1. In Cloudflare dashboard, add a new site/zone:

```text
stablewealth.net
```

2. Choose the Free plan.

3. Cloudflare will provide two nameservers, for example:

```text
xxxx.ns.cloudflare.com
yyyy.ns.cloudflare.com
```

4. In GoDaddy:

```text
Domain Portfolio -> stablewealth.net -> DNS / Nameservers -> Change Nameservers -> Custom
```

5. Replace the current GoDaddy nameservers with the two Cloudflare nameservers.

6. Back in Cloudflare DNS, ensure these DNS records exist:

```text
Type    Name    Target                      Proxy
CNAME   @       stablewealth-net.pages.dev   Proxied/Auto
CNAME   www     stablewealth-net.pages.dev   Proxied/Auto
```

Cloudflare may auto-create the records because the Pages custom domains were already added. If it does not, add them manually.

7. Wait for nameserver propagation.

8. Verify:

```bash
curl -I https://stablewealth.net
curl -I https://www.stablewealth.net
```

Expected:

```text
HTTP/2 200
server: cloudflare
```

## GoDaddy-DNS-only fallback

Use this if you do not want to move DNS hosting to Cloudflare yet.

In GoDaddy DNS records:

1. Delete or replace the current `www` A record pointing to:

```text
66.96.147.160
```

2. Add this CNAME:

```text
Type:   CNAME
Name:   www
Value:  stablewealth-net.pages.dev
TTL:    600 seconds or 1 hour
```

This should make:

```text
https://www.stablewealth.net
```

point to Cloudflare Pages after DNS and SSL validation.

### Root/apex `stablewealth.net` under GoDaddy DNS

The root domain is harder because many DNS providers, including typical GoDaddy DNS, do not cleanly support a normal CNAME at `@`.

Options:

A. If GoDaddy offers ALIAS / ANAME / CNAME flattening for the root:

```text
Type:   ALIAS / ANAME / flattened CNAME
Name:   @
Value:  stablewealth-net.pages.dev
```

B. If GoDaddy does not offer that, use GoDaddy domain forwarding:

```text
Forward from: stablewealth.net
Forward to:   https://www.stablewealth.net
Type:         Permanent 301
Mode:         Forward only, not masked
```

C. Best option: move DNS hosting to Cloudflare as described above.

## Do not point DNS to the deployment preview URL

Do not use:

```text
35480388.stablewealth-net.pages.dev
```

Use the stable project URL instead:

```text
stablewealth-net.pages.dev
```

## Security check after DNS changes

After DNS is pointed, verify these paths do not expose private files:

```text
https://stablewealth.net/etsy-profit-tracker-spreadsheet-9-99-clean-repaired.xlsx
https://stablewealth.net/etsy-profit-tracker-spreadsheet-9-99.xlsx
https://stablewealth.net/update.md
https://stablewealth.net/.git/config
https://stablewealth.net/deploy-notes.md
```

Expected result: not found / generic 404, not the actual file contents.

## Current blocker

The available Cloudflare OAuth token can manage Pages custom domains, but it cannot create Cloudflare DNS zones:

```text
Requires permission com.cloudflare.api.account.zone.create
```

No GoDaddy API credentials are available locally:

```text
GODADDY_API_KEY     missing
GODADDY_API_SECRET  missing
```

So the remaining DNS cutover must be done in the GoDaddy dashboard manually, or by creating a GoDaddy API key/secret and providing it securely.
