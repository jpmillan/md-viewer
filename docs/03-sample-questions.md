# 📝 AI-200 Sample Questions

Practice questions grouped by domain, each with the **answer** and a short **explanation**. These are study aids written to mirror the exam's style and topics — they are **not** real exam questions.

> How to use: cover the answers, attempt each question, then check. Anything you get wrong → go read that Microsoft Learn module.

---

## Domain 1 — Develop containerized solutions on Azure

**Q1.** You need to build a container image directly in Azure (no local Docker) and push it to a registry as part of a pipeline. What should you use?
- A) Azure Container Instances
- B) Azure Container Registry Tasks (ACR Tasks)
- C) Azure App Service
- D) docker build locally

<details><summary>Answer</summary>

**B) ACR Tasks.** ACR Tasks build, tag, and push images in the cloud (including on git commit / base-image update) without a local Docker daemon.
</details>

**Q2.** Your containerized API in Azure Container Apps must automatically scale based on the number of messages in a Service Bus queue, including scaling to zero when idle. What enables this?
- A) Manual scale rules
- B) KEDA (Kubernetes Event-driven Autoscaling)
- C) App Service autoscale
- D) A cron job

<details><summary>Answer</summary>

**B) KEDA.** Container Apps uses KEDA scalers (e.g., Service Bus queue length) for event-driven scaling, including scale-to-zero.
</details>

**Q3.** You deployed a new version of your app to Azure Container Apps but want to keep the previous version available for instant rollback and traffic splitting. Which feature?
- A) Deployment slots
- B) Revisions
- C) Availability zones
- D) Manifest files

<details><summary>Answer</summary>

**B) Revisions.** Container Apps revisions are immutable versions; you can split traffic between them and roll back instantly.
</details>

**Q4.** You need to deploy a multi-container workload to AKS declaratively and manage it with version-controlled configuration. What do you use?
- A) `az container create`
- B) Kubernetes manifest files (YAML) applied with `kubectl apply`
- C) ACR Tasks
- D) App Service configuration

<details><summary>Answer</summary>

**B) Manifest files with `kubectl apply`.** Declarative YAML manifests define deployments/services on AKS and are the exam's expected approach.
</details>

---

## Domain 2 — Develop AI solutions using Azure data management services

**Q5.** You store document embeddings in Azure Cosmos DB for NoSQL and need to retrieve the most semantically similar items to a query embedding. What do you perform?
- A) A full-text SQL `LIKE` query
- B) A vector similarity search using a vector index
- C) A change feed read
- D) A point read by id

<details><summary>Answer</summary>

**B) Vector similarity search.** Store embeddings and use Cosmos DB's vector indexing to run similarity search for semantic retrieval — the core of RAG.
</details>

**Q6.** In a PostgreSQL-based RAG solution, you must restrict similarity search results to a specific tenant while searching embeddings. Which approach?
- A) Vector search only, ignoring tenant
- B) `pgvector` similarity search combined with a metadata filter (e.g., `WHERE tenant_id = ...`)
- C) A separate database per query
- D) Full table scan in the app tier

<details><summary>Answer</summary>

**B) pgvector similarity search + metadata filter.** Combine the vector distance operator with a WHERE clause on metadata to scope results — a standard RAG pattern.
</details>

**Q7.** Your Cosmos DB queries consume too many Request Units. Which two levers most directly reduce RU consumption? (Choose the best answer.)
- A) Tuning indexing policy and choosing an appropriate consistency level
- B) Increasing the partition count only
- C) Switching to Table API
- D) Disabling the SDK retry policy

<details><summary>Answer</summary>

**A) Indexing policy + consistency level.** A tailored indexing policy avoids indexing unneeded paths, and a weaker consistency level (e.g., Session vs Strong) lowers RU cost.
</details>

**Q8.** You need to react to newly inserted or updated documents in Cosmos DB to re-embed and index them. Which feature?
- A) Stored procedures
- B) Change feed processor
- C) TTL
- D) Unique keys

<details><summary>Answer</summary>

**B) Change feed processor.** It detects and processes new/updated items — commonly used to trigger re-embedding pipelines.
</details>

**Q9.** You want a fast in-memory layer to cache frequent query results and also serve vector similarity search. Which service?
- A) Azure Managed Redis
- B) Azure Blob Storage
- C) Azure SQL Database
- D) Azure Files

<details><summary>Answer</summary>

**A) Azure Managed Redis.** Provides caching (with expiration/invalidation) and vector indexing for similarity search.
</details>

---

## Domain 3 — Connect to and consume Azure services

**Q10.** A back-end operation must be processed reliably with ordered, transactional messaging and dead-letter handling for poison messages. Which service?
- A) Event Grid
- B) Service Bus
- C) Blob Storage
- D) Azure Cache for Redis

<details><summary>Answer</summary>

**B) Service Bus.** Enterprise messaging with queues/topics/subscriptions, sessions (ordering), transactions, and dead-letter queues.
</details>

**Q11.** You need to route discrete events (e.g., "blob created") to handlers with filtering and automatic retries in a lightweight pub/sub model. Which service?
- A) Service Bus
- B) Event Grid
- C) Event Hubs
- D) Storage Queue

<details><summary>Answer</summary>

**B) Event Grid.** Reactive event routing with subject/event-type filters, custom events, and built-in retry policies.
</details>

**Q12.** You want a serverless HTTP API in Python that runs only when called and scales automatically. What do you build?
- A) An Azure Function with an HTTP trigger
- B) An AKS deployment
- C) A VM Scale Set
- D) A Logic App only

<details><summary>Answer</summary>

**A) Azure Function (HTTP trigger).** Serverless, event-driven, pay-per-execution; triggers/bindings connect it to other services.
</details>

---

## Domain 4 — Secure, monitor, and troubleshoot Azure solutions

**Q13.** Your app must retrieve database credentials at runtime with no secrets in code or config, and support periodic rotation. What do you use?
- A) Hardcoded connection string
- B) Azure Key Vault (with a managed identity to retrieve secrets)
- C) App settings in plaintext
- D) A local .env file

<details><summary>Answer</summary>

**B) Azure Key Vault + managed identity.** Store/rotate secrets centrally; the app retrieves them at runtime via its managed identity — no secrets in code.
</details>

**Q14.** You need centralized, dynamic application settings (including feature flags) shared across multiple services without redeploying. Which service?
- A) Azure Key Vault
- B) Azure App Configuration
- C) Azure Monitor
- D) Azure Storage

<details><summary>Answer</summary>

**B) Azure App Configuration.** Centralized configuration and feature-flag management; pair with Key Vault for secrets.
</details>

**Q15.** You must trace a request as it flows through several microservices to find where latency is introduced. Which approach?
- A) Instrument with OpenTelemetry SDKs for distributed tracing
- B) Add print statements to each service
- C) A single metric alert
- D) A resource lock

<details><summary>Answer</summary>

**A) OpenTelemetry distributed tracing.** Correlates spans across services (via Azure Monitor) to pinpoint latency — explicitly in the AI-200 objectives.
</details>

**Q16.** You need to analyze collected logs and metrics with custom queries in a Log Analytics workspace. Which language?
- A) SQL
- B) KQL (Kusto Query Language)
- C) PromQL
- D) GraphQL

<details><summary>Answer</summary>

**B) KQL.** Kusto Query Language queries logs/metrics in Log Analytics / Azure Monitor.
</details>

---

## 🔁 Scoring guide

- **< 60%** on a domain → re-study that domain's Learn path before moving on.
- **60–75%** → review the specific misses; you're close.
- **80%+** consistently (especially on **Domain 2 — AI data / vectors / RAG**) → move to full mocks (`04-mock-exams.md`).

> Reminder: these are **practice** items. Do the **official** practice assessment and reputable mocks for the closest read on readiness.
