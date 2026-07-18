# 🎥 AI-200 YouTube Videos

> AI-200 is a **new** exam — dedicated full courses may be sparse early on. Lean on **AZ-204 content for the overlapping foundations** and **RAG/vector-specific videos** for the new material. Search **channel + title** if a link is stale; favor content from the last 12 months.

---

## 1. Foundations (overlap with AZ-204 — ~60% reusable)

| Channel | What to search for | Why |
|---------|-------------------|-----|
| **Alan Rodrigues / Scott Duffy** | "AZ-204 Full Course" | Covers containers, Functions, Cosmos, Key Vault, messaging, monitoring — all in AI-200 |
| **Adam Marczak – Azure for Everyone** | "Azure Container Apps", "Azure Functions", "Service Bus", "Event Grid", "Cosmos DB", "Key Vault" | Best-in-class per-topic explainers |
| **John Savill's Technical Training** | "AZ-204 Study Cram" + AKS/Container Apps videos | High-density foundational review |

---

## 2. The NEW material — AI, vectors, RAG (prioritize these)

| Topic | What to search for |
|-------|--------------------|
| **RAG explained** | "Retrieval Augmented Generation explained", "RAG on Azure tutorial" |
| **Vector databases** | "Vector database explained", "embeddings explained for developers" |
| **Cosmos DB vector search** | "Azure Cosmos DB vector search", "Cosmos DB for NoSQL vector index" |
| **pgvector** | "pgvector tutorial", "Postgres vector similarity search RAG" |
| **Redis vectors** | "Redis vector similarity search", "Redis as a vector database" |
| **Azure OpenAI embeddings** | "Azure OpenAI embeddings tutorial Python" |
| **Reference app** | "azure-search-openai-demo walkthrough" |

> Channels to check for AI content: **Microsoft Developer**, **Microsoft Reactor**, **Pamela Fox / Azure AI**, **Marc Wolenik**, and official **Microsoft Learn** shows (Exam Readiness Zone).

---

## 3. Per-domain deep dives

### Domain 1 – Containers
- Adam Marczak: **Azure Container Registry**, **Container Apps**, **AKS basics**
- Search: "Container Apps KEDA scaling", "ACR Tasks build image", "kubectl apply manifest tutorial"

### Domain 2 – AI data services (biggest domain)
- Search: "Cosmos DB Python SDK tutorial", "Cosmos DB change feed processor", "pgvector RAG Python", "Azure Managed Redis caching"

### Domain 3 – Connect & consume
- Adam Marczak: **Azure Service Bus**, **Event Grid**
- Search: "Azure Functions Python triggers bindings", "Service Bus dead-letter queue"

### Domain 4 – Secure, monitor, troubleshoot
- Search: "Azure Key Vault secret rotation", "Azure App Configuration", "OpenTelemetry Python Azure Monitor", "KQL basics tutorial"

---

## 4. Suggested viewing order

1. **AZ-204 full course or Study Cram** first — locks in the shared foundations. (Week 1)
2. **RAG + vector videos** (Cosmos/pgvector/Redis) — the exam's differentiator. (Week 1–2)
3. **Per-topic videos** for weak areas. (ongoing)
4. **Exam Readiness Zone / question walkthroughs** — final week.

---

## ⏱️ Tips for video study

- Watch at **1.25–1.5×**; pause to **replicate every demo in Python** in your own subscription.
- Build the **RAG capstone** (see `01-reading-materials.md`) as you watch — it cements Domain 2.
- Note **Python SDK class/method names** and **CLI commands** shown; they appear on the exam.
- Because AI features evolve fast, **verify anything against Microsoft Learn** — prefer GA features (the exam focuses on GA, with common Preview features possible).
