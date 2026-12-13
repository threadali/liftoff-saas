# File security and serving

## Validation layers
| Layer | Check |
|---|---|
| Request | Auth, permission, quota, declared size/type against the allow-list |
| Storage signature | Key fixed by the server, max size, content type, expiry minutes |
| Completion | Real size, checksum, magic-byte sniffing, extension matches type |
| Content | Malware scan; for images decode and re-encode; for PDFs/Office docs scan and optionally convert to a safe preview |
| Archive | Maximum entries, total expanded size, nesting depth; reject path traversal entries (`../`), symlinks, absolute paths |
| Metadata | Strip EXIF (location, device) from images unless the product needs it |
Reject by default; the allow-list grows only by decision.

## Dangerous file classes
- HTML, SVG, XML, and some PDF features can run script when opened in the browser: serve as downloads
  with `Content-Disposition: attachment`, or sanitise SVG, or render to a raster image.
- Executables, scripts, installers, shortcuts, Office macros: block unless the product is about them.
- Polyglots (valid as two types): re-encode media instead of passing it through.
- "Image bombs" (tiny file, giant decoded size): cap pixel dimensions before decoding.
- Zip bombs: cap expansion ratio and total bytes while streaming.
- Filenames: treat as untrusted text; escape on output; never use in paths or shell commands.

## Malware scanning
Run scanning in a job against the stored object (an AV engine you operate or a service; verify the
product live). State machine: `pending -> scanning -> ready | rejected`. Until `ready` the file is not
downloadable by others (the uploader may see a placeholder). Re-scan when signatures update if risk is
high. Failure to scan is not "clean": retry, then quarantine and alert.

## Serving rules
- Private objects: no public ACL, bucket-level block on public access, access only via signed URLs or the app.
- Authorization at issue time; link lifetime short; link bound to a specific key and method.
- Headers: correct `Content-Type` from the sniffed type (not user supplied), `X-Content-Type-Options: nosniff`,
  `Content-Disposition` with a safe, encoded filename, `Cache-Control: private` for tenant files.
- Serve user content from a **separate registrable domain** (not just a subdomain, when practical) with
  no cookies of the app, so uploaded script cannot steal sessions. A strict Content Security Policy on the app origin.
- Hotlink and bandwidth abuse: rate limits per tenant and per link; CDN signed cookies or URLs for media.
- Preview rendering (PDF viewers, document previews) runs sandboxed (iframe sandbox, isolated renderer) and never on the main origin.

## Image and media processing
Process in workers with memory and time limits, in a sandboxed environment; strip metadata; generate a
fixed set of derivatives (thumb, medium, original kept private); store derivatives next to the original
under the same tenant prefix; lazily generate expensive formats; handle rotation and colour profiles;
use libraries that are maintained and patched (image libraries have a steady stream of advisories: track them).

## Encryption
Encryption at rest by the storage provider (default on, verify), optionally customer-managed keys for
enterprise tenants; TLS in transit; for highly sensitive files consider client-side or per-tenant keys
(cost: no server-side search or preview). Document which applies in the security page.

## Abuse and cost
Rate-limit upload starts per user and tenant; cap pending uploads; storage quota per plan; size cap per
file; block anonymous uploads (or put captcha and strict caps); monitor egress per tenant; alert on spikes.

## Access logging and audit
Log who downloaded or shared which file (file id, tenant, actor, ip) for sensitive products; keep storage
access logs on a bucket with restricted access. Never log signed URLs (they are credentials).

## Cross-tenant risks specific to files
- Predictable keys or sequential ids.
- Signed URL minted without checking that the file belongs to the caller's tenant.
- A "move file" or "attach file" API that accepts a file id from another tenant.
- Thumbnails and derivatives stored without the tenant prefix.
- Shared caches or CDN keys that ignore the authorization context.
- Orphaned objects after row deletion, which stay reachable by old links if lifetimes are long.
