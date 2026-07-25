# NoLoop — Insurer & TPA Portal

**NoLoop Insurer & TPA Portal** is a Next.js 15 application designed for health insurance medical officers, TPA claim managers, and adjudicators. It provides real-time claim triage, AI-driven case summaries, grounded policy clause citations, explainable fraud risk scoring, and human-in-the-loop decision controls with rate overrides.

---

## 🌟 Key Features

- **Unified Triage Queue**: Filter incoming cashless claims by status (`SUBMITTED`, `PROCESSING`, `UNDER_REVIEW`), fraud severity risk (`LOW`, `MEDIUM`, `HIGH`), and auto-approval eligibility.
- **AI Case Summary & Adjudication View**: Plain-English medical history summary powered by Groq LLM and grounded policy rules.
- **Explainable Fraud Risk Engine**: Itemized fraud signal flags (bill math mismatch, length-of-stay anomalies vs RAG clinical benchmarks, duplicate charges).
- **Human-in-the-Loop Decisioning**: One-click Approve, Reject, or Query buttons with mandatory rationale logging and manual rate overrides.
- **TAT & Processing Analytics**: Real-time turnaround time dashboards tracking throughput per adjudicator.

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Run development server (Port 3003)
npm run dev -- -p 3003

# Build production bundle
npm run build
```

---

## 🐳 Docker Deployment

```bash
docker build -t noloop-insurer .
docker run -p 3003:3003 noloop-insurer
```
