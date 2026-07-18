# 📚 AI-200 Reading Materials

Grouped by priority. Start with the **official** resources — the exam is written against Microsoft Learn. AI-200 is **Python-first** and centered on **vector data + RAG**, so weight your study accordingly.

---

## 1. Official Microsoft resources (do these first)

| Resource | Link | Notes |
|----------|------|-------|
| **AI-200 Study Guide** | https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200 | Source of truth for skills measured. Bookmark it. |
| **AI-200 certification page** | https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-cloud-developer/ | Register, schedule, view renewal (confirm exact URL from the study guide) |
| **Microsoft Learn – AI / Azure developer learning paths** | https://learn.microsoft.com/en-us/training/ | Free, module-based, with sandboxes |
| **Practice Assessment (free, official)** | Linked from the certification page | Closest to the real question style |
| **Azure AI services docs** | https://learn.microsoft.com/en-us/azure/ai-services/ | Foundational AI services reference |

### Microsoft Learn / docs mapped to each domain

- **Containers:** [Container Registry](https://learn.microsoft.com/en-us/azure/container-registry/), [App Service](https://learn.microsoft.com/en-us/azure/app-service/), [Container Apps](https://learn.microsoft.com/en-us/azure/container-apps/), [AKS](https://learn.microsoft.com/en-us/azure/aks/), KEDA scaling
- **AI data services:** [Cosmos DB for NoSQL](https://learn.microsoft.com/en-us/azure/cosmos-db/), [Cosmos DB vector search](https://learn.microsoft.com/en-us/azure/cosmos-db/vector-database), [Azure Database for PostgreSQL + pgvector](https://learn.microsoft.com/en-us/azure/postgresql/), [Azure Managed Redis / Cache for Redis](https://learn.microsoft.com/en-us/azure/azure-cache-for-redis/)
- **Connect/consume:** [Service Bus](https://learn.microsoft.com/en-us/azure/service-bus-messaging/), [Event Grid](https://learn.microsoft.com/en-us/azure/event-grid/), [Azure Functions](https://learn.microsoft.com/en-us/azure/azure-functions/)
- **Secure/monitor:** [Key Vault](https://learn.microsoft.com/en-us/azure/key-vault/), [App Configuration](https://learn.microsoft.com/en-us/azure/azure-app-configuration/), [OpenTelemetry in Azure Monitor](https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-overview), [KQL](https://learn.microsoft.com/en-us/azure/data-explorer/kusto/query/)

---

## 2. RAG & vector search (the defining topic of AI-200)

| Resource | Link | Notes |
|----------|------|-------|
| **What is a vector database (Cosmos DB)** | https://learn.microsoft.com/en-us/azure/cosmos-db/vector-database | Embeddings, vector indexing, similarity search |
| **pgvector in Azure Database for PostgreSQL** | https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/how-to-use-pgvector | Store embeddings, similarity search, indexing |
| **Retrieval-Augmented Generation (RAG) overview** | https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview | The end-to-end RAG pattern (concepts apply across stores) |
| **Redis vector similarity search** | https://learn.microsoft.com/en-us/azure/azure-cache-for-redis/ | Vector indexing + caching for AI |
| **Azure OpenAI embeddings** | https://learn.microsoft.com/en-us/azure/ai-services/openai/ | How embeddings are generated (the "embed" step of RAG) |

> Build the mental model: **embed → store vectors (+ metadata) → similarity search with metadata filter → pass retrieved context to the model.**

---

## 3. SDKs & references (Python-first)

- **Azure SDK for Python:** https://learn.microsoft.com/en-us/azure/developer/python/sdk/
- **Azure CLI reference:** https://learn.microsoft.com/en-us/cli/azure/reference-index
- **Functions triggers & bindings (Python):** https://learn.microsoft.com/en-us/azure/azure-functions/functions-reference-python
- **Cosmos DB Python SDK:** https://learn.microsoft.com/en-us/azure/cosmos-db/nosql/quickstart-python
- **Service Bus Python SDK:** https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-python-how-to-use-queues
- **OpenTelemetry for Python (Azure Monitor):** https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-enable?tabs=python

---

## 4. Books & courses

> As a newer exam, dedicated AI-200 books may be limited early on. Bridge with:
- **Exam Ref AZ-204** (Microsoft Press) — covers ~60% overlapping foundations (containers, Functions, Cosmos, Key Vault, messaging, monitoring). Supplement the AI-specific gaps (vector/RAG) with the docs above.
- **Microsoft Learn AI Developer paths** and any official AI-200 course once published.

---

## 5. Hands-on labs (non-negotiable)

| Resource | Link | Notes |
|----------|------|-------|
| **Azure free account** | https://azure.microsoft.com/free | $200 credit + always-free services |
| **MS Learn sandboxes** | Built into learning paths | No credit card, time-boxed |
| **Azure-Samples (GitHub)** | https://github.com/Azure-Samples | Search "RAG", "vector", "chat" samples in Python |
| **azure-search-openai-demo** | https://github.com/Azure-Samples/azure-search-openai-demo | Canonical RAG reference app (study the architecture) |

**Capstone project (covers ~80% of the exam):** Build a **containerized Python RAG API** → store embeddings in **Cosmos DB (or PostgreSQL/pgvector)** → cache with **Redis** → trigger ingestion via **Service Bus/Event Grid + Azure Functions** → secure secrets in **Key Vault** → add **OpenTelemetry tracing** and query logs with **KQL** → deploy to **Container Apps** from **ACR**.

---

## 6. Community & blogs

- **John Savill's Technical Training** — Azure architecture and AI depth
- **Microsoft Tech Community – AI / Azure**
- **r/AzureCertification** (Reddit) — early AI-200 exam experiences
- **Azure AI / Azure SDK blogs** on Microsoft Learn

---

## 🔑 High-yield topics to over-prepare (frequently tested)

1. **Vector search & embeddings** in Cosmos DB for NoSQL (store/retrieve embeddings, vector similarity search).
2. **RAG in PostgreSQL** with **pgvector** — indexing strategies, metadata filtering, latency optimization.
3. **Azure Managed Redis** — caching, expiration/invalidation, vector indexing.
4. **Container Apps + KEDA** event-driven scaling; revisions; ACR + ACR Tasks build/push.
5. **AKS manifests** — deploy/manage; inspect logs/events; end-to-end connectivity troubleshooting.
6. **Azure Functions (Python)** — triggers/bindings, serverless APIs, deployment.
7. **Service Bus** (queues/topics/subscriptions, dead-letter) vs **Event Grid** (filters, custom events, retries).
8. **Key Vault** secret rotation/retrieval + **App Configuration**.
9. **OpenTelemetry** distributed tracing across services.
10. **KQL** queries to analyze logs and metrics.
