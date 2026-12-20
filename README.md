# VS Agency

Next.js App Router and FastAPI. Use Node 24 or 26, Python 3.14, and PostgreSQL 17. The six sample websites are static concept content in app/data.ts and app/show.tsx. No customer history, contact numbers or staff biographies are seeded.

## Windows PowerShell

Install Node, Chrome and Docker Desktop. From the project folder run

    Copy-Item .env.example .env
    npm ci

Set POSTGRES_PASSWORD to a long random URL-safe string. Set SITE_URL to the exact frontend origin without a trailing slash. Compose supplies DATABASE_URL internally. Then run

    docker compose up -d --build
    docker compose logs api
    docker compose exec api python -m api.seed
    docker compose exec api python -m api.main YOUR_ADMIN_EMAIL admin
    npm run dev

Replace YOUR_ADMIN_EMAIL with a real address. The CLI prompts for a password. Use sales instead of admin for limited CRM access. Visit http://localhost:3000/admin using Chrome on localhost or HTTPS for Secure cookies. Use a single frontend origin. The public website renders default packages if the API is unavailable. Submissions require the API.

For native development create a PostgreSQL database, set DATABASE_URL in .env to postgresql+psycopg://USER:PASSWORD@HOST:5432/DB and run

    py -3.14 -m venv .venv
    .\.venv\Scripts\Activate.ps1
    python -m pip install -r requirements.txt
    alembic upgrade head
    python -m api.seed
    python -m api.main YOUR_ADMIN_EMAIL admin
    python -m uvicorn api.main:app

Start npm run dev separately. On macOS use python3 -m venv .venv and source .venv/bin/activate. SQLite for local smoke testing only can use DATABASE_URL=sqlite:///local.db.

## Configuration and workflows

- Website settings are PUBLIC. Never store secrets there. Name keys are whatsapp (international digits without +), phone, email, address, privacy-policy, terms-and-conditions, refund-policy and replaceDemos (yes to hide sample gallery items). Supply reviewed policy text before publishing. Add genuine team and testimonial records with HTTPS image links. Use position Founder for a founder. Photos are linked remotely, no binary uploads.
- Edit seeded package amounts without changing their names. Scope defaults live in app/content.json. Rates for extra pages and maintenance are minima. Calculator assumes five included e-commerce pages and one base 3D page. Booking, expedited work and nonstandard combinations need manual confirmation. Use a service URL slug as the services record slug to override descriptions. Use lowercase hyphenated blog slugs.
- Create clients, then linked projects or documents, then line items. Use Active or Completed for project status and Done for completed follow-ups. Preview documents from quotations or invoices and use browser Save as PDF. Verify business fields and totals before sharing. These are simple line-item documents with no tax engine.
- CSV imports use the headers shown under Leads. Use UTF-8, consent=true only with permission, and phone numbers with 10–15 digits. Import in batches below 64 KB. Imports do not send mail. Manual lead entry uses the enquiry flow including transactional emails.
- Set SMTP_HOST, SMTP_FROM, SMTP_USER, SMTP_PASSWORD and ADMIN_EMAIL together for SMTP over TLS on port 465. Background mail failures appear in API logs. Queued does not confirm delivery. Use a test inbox before launch. Set GA_ID and SEARCH_CONSOLE for analytics and verification. Review consent and analytics coverage before enabling.
- The Next server forwards /api/* to API_ORIGIN. Use the backend /docs or /openapi.json for endpoint schemas. GET /api/public returns public records. POST /api/leads accepts Lead JSON. POST /api/login sets the session cookie. GET /api/admin returns permitted tables, field names and reference metadata. POST /api/admin/{key} creates a record or updates it by id. With an id and remove=true it deletes an unreferenced record for admins. POST /api/import takes a csv string. GET /api/export returns XLSX. POST /api/logout takes an empty JSON object. Send application/json for writes.

## Deployment

Provision a managed PostgreSQL database with TLS and backups. Use an isolated database account. Build the Dockerfile from the repository root and provide backend variables via a secret manager. Use a single instance for initial migrations and in-memory rate limits. Before scale-out move migrations to a release job and configure shared limits. Restrict API ingress, enforce HTTPS and request-size limits, and verify the proxy's forwarded client IP so rate limits apply per visitor. Configure SITE_URL on both services. Set API_ORIGIN to the backend HTTPS origin in Vercel before building. Deploy as a Next.js project with npm run build. Never expose DATABASE_URL or SMTP credentials to the browser. Configure the admin via the service console. Review access, policy copy, data retention, error monitoring, security and mail delivery before opening to traffic.

## Verification

    python -m pytest -q
    npm run build
    npm start

In a second terminal run npm test. Set TEST_URL for nondefault origins. Run npx lighthouse http://localhost:3000/about --only-categories=performance --chrome-flags="--headless" for the content-page benchmark. Manually verify a UTM-tagged enquiry in a disposable database, login, drag the lead, record a note and follow-up, export, then verify a sales login cannot edit pricing. Check mobile navigation, calculator totals, invoice printing and all external links with real configuration.

## Recovery

Use PostgreSQL tools with a libpq connection string (postgresql:// without +psycopg). Run pg_dump -Fc -f vs.dump against the source via PGHOST, PGDATABASE, PGUSER and a protected password file. Encrypt and restrict backup storage. Set PGDATABASE to an empty recovery database, then run pg_restore --exit-on-error --no-owner -d RECOVERY_DB vs.dump. Verify row counts and Alembic revision and clear restored sessions before switching traffic. Test restores periodically. Future schema changes require new revisions and a frozen copy of the initial metadata before schema edits.

## Google Sheets for contact enquiries

For Apps Script, set GOOGLE_SHEET_ID in the backend .env and run python -m api.prepare_script. Paste private/ConnectSheet.gs into a private Google Apps Script project. Deploy as a web app running as the owner with access for anyone. The script checks the generated SHEETS_TOKEN. Set SHEETS_WEB_APP_URL to the deployment URL ending in /exec, keep the matching token private, and restart FastAPI. Use a blank first tab with gid=0. Keep the spreadsheet private. Never commit the generated script or .env.

Alternatively, use a service account with SHEETS_WEB_APP_URL left blank.


1. Enable the Google Sheets API in Google Cloud. Create a dedicated service account and download its JSON key to a private location outside this repository. For hosted deployments mount the file as a backend secret.
2. Share the supplied spreadsheet with the key's client_email as Editor. Keep access restricted to authorised staff because entries contain personal details.
3. Set GOOGLE_APPLICATION_CREDENTIALS in the API environment to the absolute key file path, for example /run/secrets/sheets.json. Set GOOGLE_SHEET_ID to the spreadsheet ID from the URL. Restart FastAPI after installing requirements. For Docker mount the file read-only where user 10001 can read it.
4. Submit a consented test enquiry and match the enquiry ID in the linked tab (gid=0) to the CRM. Leave the first row unchanged. Blank credentials disable syncing. The API retries twice after the initial attempt. Monitor API logs for failures. To retry a saved enquiry run python -m api.retry_sheet ENQUIRY_ID with the same backend environment.

The form also handles manual CRM entry. CSV imports and existing leads do not sync automatically.
