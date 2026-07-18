# AI-200: Developing AI Cloud Solutions on Azure

Study hub for the **AI-200** certification (**Microsoft Certified: Azure AI Cloud Developer Associate**).

> 🔁 **This is the successor to AZ-204.** AZ-204 retires **July 31, 2026**; AI-200 is Microsoft's replacement developer credential, shifting the focus toward **AI-native cloud development** — containers, vector databases, RAG patterns, messaging, and observability. If you were heading for AZ-204 after mid-2026, this is your path.

> ℹ️ Always re-check the [official study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200) for the latest objective changes before you sit.

---

## 📋 Exam at a glance

| Item | Detail |
|------|--------|
| **Exam code** | AI-200 |
| **Certification** | Microsoft Certified: Azure AI Cloud Developer Associate |
| **Format** | 40–60 questions (multiple choice, drag-drop, case studies, possibly a live/simulated lab) |
| **Duration** | ~100–120 minutes exam time (seat time ~140 min) |
| **Passing score** | **700 / 1000** (scaled) |
| **Cost (USD)** | ~$165 (varies by country) |
| **Prerequisites** | None official. Recommended: developer experience on Azure with a strong emphasis on **back-end services** |
| **Renewal** | Free annual online renewal assessment on Microsoft Learn |

### 🧑‍💻 Audience profile (from Microsoft)

You contribute to **all phases of implementing AI solutions on Azure**, with an emphasis on **back-end services**. You should be proficient in:

- **Python programming** (primary language for this exam)
- Azure and third-party **SDKs**
- Azure **data management services** and **vector databases**
- Azure **messaging and eventing**
- Azure **monitoring and troubleshooting**
- Implementing **containerized applications** on Azure

---

## 🎯 Skills measured (domains & weightings)

| # | Domain | Weight |
|---|--------|--------|
| 1 | **Develop containerized solutions on Azure** (ACR + Tasks, App Service containers, Container Apps + KEDA, AKS manifests, monitoring) | **20–25%** |
| 2 | **Develop AI solutions using Azure data management services** (Cosmos DB for NoSQL, Azure Database for PostgreSQL + pgvector, Azure Managed Redis — embeddings, vector search, RAG) | **25–30%** |
| 3 | **Connect to and consume Azure services** (Service Bus, Event Grid, Azure Functions) | **20–25%** |
| 4 | **Secure, monitor, and troubleshoot Azure solutions** (Key Vault, App Configuration, OpenTelemetry, KQL) | **20–25%** |

> **Domain 2 is the biggest** and the most "new" vs AZ-204 — vector/embedding storage, similarity search, and **RAG (retrieval-augmented generation)** patterns are the defining theme of this exam.

---

## 📂 Contents of this folder

| File | What's inside |
|------|---------------|
| [`01-reading-materials.md`](./01-reading-materials.md) | Official docs, Microsoft Learn paths, SDK refs, RAG/vector resources |
| [`02-youtube-videos.md`](./02-youtube-videos.md) | Full courses, per-topic deep dives, exam-cram videos |
| [`03-sample-questions.md`](./03-sample-questions.md) | Practice questions with answers & explanations, grouped by domain |
| [`04-mock-exams.md`](./04-mock-exams.md) | Practice exams (free + paid) and how to use them |
| [`05-3-week-study-plan.md`](./05-3-week-study-plan.md) | Day-by-day 3-week plan + whether booking in 3 weeks is advisable |

---

## ✅ How to use this kit

1. Start with `05-3-week-study-plan.md` to set your schedule.
2. Work reading + video materials **by domain**, doing hands-on labs (in Python) as you go.
3. Test yourself daily with `03-sample-questions.md`.
4. In the last week, run full mocks from `04-mock-exams.md` until you consistently score **80%+**.
5. Book the exam only once your mock scores are stable above the pass line.

---

## 🧠 Golden rules for passing

- **This is AZ-204 + AI data patterns.** Much of the container/messaging/security/monitoring content overlaps AZ-204 — the *new* weight is **vector search, embeddings, and RAG** across Cosmos DB, PostgreSQL (pgvector), and Redis.
- **Python-first.** Expect code and SDK questions in Python (Azure SDK for Python). Know client library patterns for Cosmos, PostgreSQL, Service Bus, Functions, Key Vault.
- **Understand RAG end-to-end:** embed → store vectors → similarity search with metadata filtering → feed context to the model.
- **Know the container path:** ACR (build/tag/push, ACR Tasks) → App Service / Container Apps (KEDA scaling, revisions) → AKS (manifests), plus how to inspect logs/events.
- **Observability matters:** OpenTelemetry distributed tracing + KQL log/metric queries are explicitly tested.
- **Hands-on beats reading** — build a small RAG API in a container and deploy it.
