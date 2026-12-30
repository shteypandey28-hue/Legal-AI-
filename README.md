# LexDraft AI

**From case file to first draft.** LexDraft helps advocates, chambers and legal researchers prepare service matters in Uttar Pradesh. Organise the record, check a provision against the Constitution of India and export an editable draft for counsel’s review.

[Quick start](#local-setup) · [First draft](#try-a-first-draft) · [Phones and tablets](#phones-and-tablets) · [Legal sources](#legal-sources) · [Configuration](#configuration) · [Architecture](#architecture)

<p align="center">
  <a href="docs/images/lexdraft-landing.png">
    <img src="docs/images/lexdraft-landing.png" width="680" alt="LexDraft AI landing page in light mode, with advocates carrying law books outside the courthouse and links to get started or explore the workflow">
  </a>
</p>

> [!IMPORTANT]
> **Development preview.** Use fictional case data on a trusted local machine. Authentication and document access still need work before use with confidential matters. Razorpay runs in test mode only. Review the [release checklist](#release-checklist) before hosting the application.

## Workspace

You can draft manually with a local account. Add a Gemini key only if you want AI assistance. The dashboard assistant helps you find your way around, the case assistant works with the open matter, and the Legal Library keeps research separate.

| Area | What you can do |
| --- | --- |
| Dashboard | Open recent matters, create a case and search the workspace with **⌘ K** or **Ctrl K**. |
| Case file | Record parties, advocates, court details and notes. Review the timeline and inspect uploaded documents alongside the draft. |
| Drafting studio | Write manually or give Gemini instructions. Compare a proposed alternative with the current draft, edit Markdown, preview, undo, redo and export DOCX or PDF. |
| Case assistant | Ask questions about case material, review proposed rejoinder paragraphs and work through court objections. |
| Legal Library | Search library entries, keep notes and bookmarks, open reference books and use the Constitution reader. |
| Court templates | Browse available court formats and review their details before drafting. |
| Settings and billing | Manage profile and reading preferences, switch between light, dark and system themes, and compare monthly and annual prices. |

### Try a first draft

1. Register locally with an email and password, complete onboarding and select **New case**.
2. Create a fictional transfer dispute. Add the parties and a short chronology. Upload a sample PDF or DOCX if available.
3. Open **Documents** and check the extracted text against the original. Scans, tables and older Word files may need manual correction.
4. Start typing in the editor, or choose **Representation**, add instructions and select **Generate Draft** if Gemini is configured.
5. Choose **Edit draft** to revise the result. In the editor use **⌘/Ctrl F** to find and replace one occurrence, **⌘/Ctrl B** for bold and **⌘/Ctrl S** to save.
6. Preview the draft and check names, dates, relief, citations and formatting before export. **History** currently shows versions saved during the open session. Keep an exported copy before leaving.

**Draft formats** include writ petitions, counter-affidavits, rejoinders, representations, legal notices, affidavits, synopses and lists of dates, grounds and prayers.

**Matter categories** include suspension, dismissal, promotion, seniority, salary, pension, transfer, departmental enquiry, show cause notices, charge sheets, reinstatement, selection and compassionate appointment.

### Phones and tablets

On a narrow screen, open the navigation drawer to move between cases, the Legal Library and Settings. In a case, the tabs above the document let you work with one panel at a time.

| When you want to… | What to open |
| --- | --- |
| Check an order while drafting | Open **Case files → Documents**, select the file and use **Back to draft** to resume writing. |
| Make room for a long paragraph | In **Draft**, tap the expand icon for **Focus**. Tap it again to bring back the case title and tabs. |
| Review an AI suggestion | Open **AI tools** for generation, rejoinders, objections or chat. The centre tab changes to **Replies** during rejoinder review. |
| Look up a provision | In the Constitution reader, open **Search & index**. Select an article to return to the text. Use **View PDF** to check the original page. |
| Adjust the display | Choose **Appearance** in the Settings section picker. Select a theme and a reading size from 16 to 22 px. |

### Legal sources

The [Constitution PDF](frontend/public/data/constitution-2026.pdf) and [searchable text](frontend/public/data/constitution.json) ship with the repository. The reader includes an [article index](frontend/src/lib/constitution-index.json). Check the PDF when exact wording or footnotes matter.

Other [reference books](frontend/src/lib/books.ts) load on demand from court and government websites. If a PDF fails to load, retry or use **Open publisher PDF**. A direct connection contacts the publisher from your browser. Check the jurisdiction, edition and subsequent amendments, especially for partial volumes and comparative state rules.

> [!NOTE]
> AI output and extracted text can contain errors. Confirm every authority, quotation and factual assertion against the original source before relying on it. The district map is schematic.

## Local setup

For a fresh install, use **Python 3.11**, **Node.js 20.9 or newer** with npm, and Git. The commands below use a macOS or Linux shell. SQLite is the default database. No external database or paid API key is needed for manual drafting.

### 1. Get the code

Skip cloning if you already have a checkout. Start both terminal sessions in the repository root.

```bash
git clone https://github.com/shteypandey28-hue/Legal-AI-.git
cd Legal-AI-
```

### 2. Start FastAPI in terminal one

If you already have a working virtual environment, skip the creation and installation steps. If Python 3.11 is installed as `python3`, use that command in place of `python3.11`.

```bash
cd backend
python3.11 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt email-validator

# Generate a signing secret only on the first run. Preserve any existing .env.
if [ ! -e .env ]; then
  (umask 077 && python -c 'import secrets; print("SECRET_KEY=" + secrets.token_urlsafe(48))' > .env)
fi

DEBUG=false python -m uvicorn src.main:app --host 127.0.0.1 --port 8000 --no-access-log
```

Open the [health endpoint](http://127.0.0.1:8000/api/health) and look for `"status": "healthy"`. The API creates missing tables at startup. The extra `email-validator` package supports the email fields in the authentication schemas.

### 3. Start Next.js in terminal two

```bash
cd frontend
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Open [LexDraft](http://localhost:3000/) or [sign in](http://localhost:3000/login). Keep both terminals open. Press **Ctrl C** in each terminal to stop the servers.

**Returning on macOS?** Once dependencies are installed, run the [local launcher](Start%20LexDraft.command) from the repository root instead of starting both servers manually.

```bash
./Start\ LexDraft.command
```

It checks ports 3000 and 8000, waits for both services and opens the dashboard. Leave the launcher window open while working.

### 4. Optional local library entries

To populate an empty development library, run the following from the repository root. This writes to the configured database and skips insertion if library entries already exist. The bundled Constitution reader works independently.

```bash
cd backend
venv/bin/python seed_library.py
```

## Configuration

Keep credentials in local, ignored files. Restart the relevant service after changing configuration. Never put secrets in variables beginning with `NEXT_PUBLIC_`.

### Backend · `backend/.env`

The [settings class](backend/src/core/config.py) defines the accepted fields. Use the minimal setup above. Copying undeclared entries from the example file can prevent startup.

| Variable | Purpose |
| --- | --- |
| `SECRET_KEY` | Private signing secret. Keep it stable between restarts and unique per environment. |
| `DATABASE_URL` | Defaults to `sqlite+aiosqlite:///./lexdraft.db` relative to the backend working directory. |
| `UPLOAD_DIR` / `MAX_FILE_SIZE_MB` | Local upload directory and per-file limit. Defaults are `./uploads` and 50 MB. |
| `FRONTEND_URL` | Browser origin allowed by the backend. Use `http://localhost:3000` for the steps above. |
| `GEMINI_API_KEY` | Enables requests to Gemini. Relevant case details and extracted text may be sent to the provider. |
| `GEMINI_MODEL` / `GEMINI_FLASH_MODEL` | Optional model overrides. Choose models available to your account. |
| `ADMIN_SECRET` | Separate admin credential. Leave empty to disable admin access. |
| `DEBUG` | Enables development diagnostics and [interactive API docs](http://127.0.0.1:8000/api/docs) when true. The launcher sets it to false. |

The optional SMS and email integrations read **process environment variables**. Supply `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER` or `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` to the backend process as needed. Avoid relying on development OTP fallbacks.

### Frontend · `frontend/.env.local`

The frontend has a local API default. Create this file only if you need overrides or optional integrations.

```dotenv
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

**Razorpay sandbox.** Use a test key ID starting with `rzp_test_` and its matching secret in the two server-only Razorpay fields. Restart Next.js, sign in and open [Compare plans](http://localhost:3000/dashboard/pricing). The [billing route](frontend/src/app/api/billing/route.ts) creates orders and verifies test payments. Prices remain visible without credentials. Test checkout does not activate a subscription, renew a plan or change account access.

Leave Google sign-in unconfigured until server-side identity verification has been completed.

## Architecture

| Layer | Implementation | Entry points |
| --- | --- | --- |
| Web | Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4 | [Pages](frontend/src/app) · [Components](frontend/src/components) · [Global styles](frontend/src/app/globals.css) |
| Editor | Markdown editing and rendered preview | [Draft editor](frontend/src/components/draft-editor.tsx) |
| API | FastAPI, Pydantic Settings, SQLAlchemy async, SQLite | [Application](backend/src/main.py) · [API client](frontend/src/lib/api.ts) |
| Casework | Case records, uploads, text extraction and version storage | [Cases](backend/src/cases) · [Documents](backend/src/documents) |
| Research and generation | Legal library and Gemini requests | [Library](backend/src/library) · [AI services](backend/src/ai) |
| Export | python-docx and ReportLab | [Export services](backend/src/export) |

The browser calls FastAPI under `/api` for casework. Next.js handles [publisher PDF requests](frontend/src/app/api/books/route.ts) and test billing on the web origin. Local databases, uploaded documents, generated exports and environment files should stay outside version control.

## Verification

[Frontend checks](#frontend-checks) · [Layout checks](#layout-checks) · [Troubleshooting](#troubleshooting) · [Release checklist](#release-checklist)

### Frontend checks

From the repository root, run the frontend checks after installing dependencies.

```bash
cd frontend
npm run lint
npx tsc --noEmit
npm run build -- --webpack
```

For a manual smoke test, check the API health endpoint, register a test user, open a sample case, save and export a draft, search the Constitution and switch themes. Check the exported PDF and DOCX separately. Test provider-backed features only with approved sample data and test credentials.

### Layout checks

The latest Chrome width check covered 16 screen snapshots at 13 viewport sizes from 320 to 1366 CSS pixels. None of the 208 combinations showed page-level horizontal overflow. Physical device testing is still pending.

- **iPhone and Android phones** — Open the navigation drawer, change the theme, then edit a sample draft with the keyboard open. Check that you can reach **Save** and exit **Focus** in portrait and landscape.
- **iPad and Android tablets** — Rotate while reading an article, then switch between a case document and the draft. Try a narrow split-screen window and check that the editor controls remain reachable.

The setup above binds both servers to the development computer. Use browser device emulation there for layout checks. On a phone, `localhost` points to the phone itself.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Browser cannot connect | Confirm both servers are running. Check the API health endpoint first, then open port 3000. |
| Settings validation fails | Check the field named in the error against the settings class. Move integration-only variables to the process environment. Keep existing secrets intact. |
| Sign-in requests fail | Check the browser origin against `FRONTEND_URL` and ensure the API URL ends in `/api`. |
| Cases appear missing | Check the backend working directory and database URL before creating or seeding a database. Relative paths depend on where the API starts. |
| Draft generation fails | Check Gemini credentials, model access and quota. Manual drafting remains available. |
| A publisher PDF times out | Try the publisher link. External availability varies. The Constitution PDF is bundled locally. |
| Checkout is unavailable | Confirm both Razorpay test values are set in the frontend server environment and restart Next.js. |

## Release checklist

Before handling real client data or exposing the application to the internet:

- [ ] Verify Google identity tokens on the server and disable development OTP fallbacks and code logging.
- [ ] Enforce and test ownership on draft, document and export operations with separate test accounts.
- [ ] Review provider data handling, access controls, log redaction, retention and deletion policies.
- [ ] Configure private storage, HTTPS, restricted origins, secret management, database migrations and tested backups.
- [ ] Validate publication dates, legal sources, court templates and exported formatting with a qualified reviewer.
- [ ] Keep payments in test mode until subscription activation, reconciliation and failure handling have been implemented and tested.
