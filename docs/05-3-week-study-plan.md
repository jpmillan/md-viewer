# 📅 AI-200 — 3-Week Study Plan

A day-by-day plan to go from prep to exam in **3 weeks**, plus honest advice on whether that timeline is realistic.

> ✅ **No retirement pressure:** AI-200 is a **current/forward-looking** exam (the successor to AZ-204), so a 3-week plan fits fine. Still confirm the outline on the [official study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200) before you start.

---

## ❓ Is booking it in 3 weeks advisable?

**Be honest about your starting point:**

| Your situation | 3 weeks advisable? | Recommended daily commitment |
|----------------|--------------------|------------------------------|
| **Python dev with Azure back-end experience** (containers, Cosmos, Functions, messaging) **and some AI/RAG exposure** | ✅ **Yes** — achievable | 2 hrs/day |
| **Azure dev but new to vector search / RAG** | ⚠️ **Tight** — the AI data domain needs real practice | 2.5–3 hrs/day + weekends |
| **New to Azure development, or not comfortable in Python** | ❌ **Not advisable** — aim for 5–6 weeks | Would need 4+ hrs/day; high burnout/fail risk |

**Bottom line:**
- If you already have AZ-204-level foundations, the *only* genuinely new area is **vector data + RAG (Domain 2)** — with focused practice, **3 weeks is realistic**.
- If **RAG/embeddings/vector search is new to you**, budget extra time there; it's the biggest and most differentiating domain.
- **Book the exam now** for end of Week 3 (reschedule is free up to **24 hrs before** — verify at booking), and **condition the final commitment** on hitting **80%+ on mocks by end of Week 2**.
- **Coming from AZ-204?** You can compress Week 1 — skim the overlapping foundations and spend the freed time on Domain 2.

---

## 🗓️ The plan

**Assumptions:** ~2 hrs/weekday, ~4 hrs/weekend day, working in **Python**. Every topic = **read/watch + immediately do the hands-on lab**.

### 📌 Week 1 — Containers + the AI data domain (the core)

Focus: Domain 1 (20–25%) and start Domain 2 (25–30%) — nearly half the exam.

| Day | Focus | Tasks |
|-----|-------|-------|
| **Day 1** | Setup + orientation | Read `README.md` + study guide. Create Azure free account, set up Python + Azure SDK. Skim an AZ-204 Study Cram for the shared foundations. |
| **Day 2** | Containers pt1 | ACR + **ACR Tasks** (build/tag/push), deploy containers to **App Service** (env vars/secrets). Lab: push an image, run it on App Service. |
| **Day 3** | Containers pt2 | **Container Apps** (revisions, config) + **KEDA** event-driven scaling; **AKS** manifests + troubleshooting (logs/events). Lab: deploy to Container Apps with a KEDA rule; `kubectl apply` to AKS. |
| **Day 4** | Cosmos DB for NoSQL | Python SDK + queries, RU/indexing/consistency tuning. Lab: CRUD + tune an indexing policy. |
| **Day 5** | Cosmos DB vectors + change feed | Store/retrieve **embeddings**, **vector similarity search**, **change feed processor**. Lab: build a vector search over sample docs. |
| **Day 6** | PostgreSQL + pgvector | Connect via SDK, schema/index design, **pgvector** similarity search + **metadata filtering** for **RAG**, latency optimization. Lab: pgvector RAG query. |
| **Day 7** | Review + quiz | Domain 1 & 2 questions from `03-sample-questions.md`. Re-lab weak spots. |

### 📌 Week 2 — Redis, integration, security & observability

Focus: finish Domain 2, then Domains 3 (20–25%) and 4 (20–25%).

| Day | Focus | Tasks |
|-----|-------|-------|
| **Day 8** | Azure Managed Redis | Caching (expiration/invalidation) + **vector indexing** for similarity search. Lab: cache query results; add a vector index. |
| **Day 9** | Messaging | **Service Bus** (queues/topics/subscriptions, dead-letter) vs **Event Grid** (filters, custom events, retries). Lab: process a queue with dead-letter handling. |
| **Day 10** | Azure Functions (Python) | Triggers/bindings, serverless APIs, deploy a function app. Lab: HTTP + Service Bus-triggered functions. |
| **Day 11** | Security | **Key Vault** (rotation/retrieval via managed identity) + **App Configuration**. Lab: Function reads a Key Vault secret with no creds in code. |
| **Day 12** | Observability | **OpenTelemetry** distributed tracing (Python) + **KQL** log/metric queries. Lab: instrument the app; write 3 KQL queries. |
| **Day 13** | Build the RAG capstone | Wire it end-to-end: containerized Python RAG API → vector store → Redis → Service Bus/Functions → Key Vault → OpenTelemetry → Container Apps. |
| **Day 14** | Review + first full mock | Take **one full mock cold** (use AZ-204 mock for overlap + self-quiz on vectors/RAG). Record score + weak domains. |

### 📌 Week 3 — Practice, reinforce, exam

| Day | Focus | Tasks |
|-----|-------|-------|
| **Day 15** | Fix weak domain #1 | Re-study weakest domain (often **AI data / vectors / RAG**). Redo labs. |
| **Day 16** | Fix weak domain #2 | Second weakest domain. Drill decision points (Service Bus vs Event Grid; Cosmos vs PostgreSQL vs Redis for vectors). |
| **Day 17** | Full mock #2 (timed) | Timed, no notes. Review 100% of questions afterward. |
| **Day 18** | Targeted drills | Re-attempt all missed questions. Practice Python SDK snippets from memory. |
| **Day 19** | Full mock #3 (timed) | Aim for **80%+**. Re-do the **official MS Practice Assessment**. |
| **Day 20** | Cram + memorize | Memorize: KEDA scalers, Cosmos vector/RU levers, pgvector + RAG pattern, Redis ops, Service Bus vs Event Grid, Key Vault rotation, OpenTelemetry + KQL basics. Light day. |
| **Day 21 — EXAM DAY** | Sit the exam | Light review only. Log in 30 min early. Trust your prep. 🎯 |

---

## ✅ Go / No-go checklist before you sit

- [ ] Consistently **80%+**, including strong scores on **Domain 2 (AI data / vectors / RAG)**
- [ ] Comfortable **without notes** on: ACR/ACR Tasks, Container Apps + KEDA, AKS manifests, Cosmos vector search + RU tuning + change feed, pgvector RAG + metadata filtering, Redis caching/vectors, Service Bus vs Event Grid, Python Functions, Key Vault rotation, App Config, OpenTelemetry, KQL
- [ ] Built the **end-to-end RAG capstone** in Python and deployed it in a container
- [ ] Completed the **official Microsoft Practice Assessment** with a strong score
- [ ] Comfortable reading/writing **Python** Azure SDK code under time pressure
- [ ] Exam logistics sorted (ID, quiet room / test center, system check if online)

**Can't tick most of these by Day 19 → reschedule a few days. Free up to 24 hrs before, and a small delay beats a retake.**

---

## 🔧 Daily routine template

1. **10 min** — recall yesterday (no material).
2. **50 min** — new topic: read/watch.
3. **40 min** — hands-on **Python** lab for that topic.
4. **20 min** — practice questions on the topic.
5. **Log** weak spots to revisit in Week 3.

The differentiator for AI-200 is **Domain 2 (vectors + RAG)** — protect that lab time above all else.
