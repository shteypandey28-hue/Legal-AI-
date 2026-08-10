# LexDraft AI

> Enterprise-Grade Legal AI Operating System for Writ Petitions & Service Matters of Government Employees in Uttar Pradesh

## Architecture

- **Frontend**: Next.js 15 + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: FastAPI + Python 3.11+
- **AI**: Google Gemini 2.5 Pro
- **Database**: SQLite (dev) → PostgreSQL (prod)
- **Editor**: Tiptap (Word-like document editing)

## Quick Start

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # macOS/Linux
pip install -r requirements.txt
cp .env.example .env      # Configure your API keys
uvicorn src.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env.local  # Configure API URL
npm run dev
```

## Project Structure

```
├── frontend/          # Next.js 15 application
│   ├── src/
│   │   ├── app/       # App Router pages
│   │   ├── components/ # React components
│   │   ├── hooks/     # Custom hooks
│   │   ├── lib/       # Utilities
│   │   └── types/     # TypeScript types
│   └── ...
│
├── backend/           # FastAPI application
│   ├── src/
│   │   ├── auth/      # Authentication domain
│   │   ├── cases/     # Case management domain
│   │   ├── documents/ # Document management domain
│   │   ├── ai/        # AI services domain
│   │   ├── export/    # Export domain
│   │   └── core/      # Infrastructure (config, db, security)
│   └── ...
│
└── docs/              # Documentation
```

## Target Users

- Advocates & Senior Advocates
- Junior Advocates
- Law Firms
- Legal Clerks

## Supported Service Matters

Suspension | Dismissal | Promotion | Seniority | Salary | Pension | Transfer | Departmental Enquiry | Show Cause Notice | Charge Sheet | Reinstatement | Selection | Compassionate Appointment
