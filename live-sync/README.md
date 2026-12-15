# Live site sync (hukumdar.com.tr)

These files mirror the popup changes applied on cPanel (`public_html/core`).

## Behavior
- Quote popup renders only on the homepage (`routeIs('home')`).
- Each visitor IP sees it once (Cloudflare `CF-Connecting-IP`, Laravel cache + `storage/app/quote-popup-seen/`).
- `bootstrap/app.php` trusts proxies so client IP resolves behind Cloudflare.

Deploy by copying into the live Laravel `core` tree (already applied on production).
