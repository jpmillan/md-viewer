---
name: api-and-interface-design
description: >
  API design for the md-viewer Express REST endpoints. Contract-first
  design, consistent error semantics, validation at boundaries, and
  TypeScript interface patterns for request/response shapes.
---

# API & Interface Design

Design the contract before the implementation. Keep error semantics
consistent. Validate at the boundary.

## Overview

The md-viewer exposes a small REST API through Express. Every endpoint
follows the same patterns: JSON responses, consistent error shape,
query parameter input, and path validation against a trusted base
directory. This skill defines how to design new endpoints and TypeScript
interfaces for the project.

## When to Use

- Adding a new API endpoint
- Changing the shape of request or response data
- Designing interfaces for shared types between server and client
- Refactoring existing endpoints for consistency

## Existing Endpoints

| Method | Path | Purpose | Input |
|--------|------|---------|-------|
| GET | `/api/config` | Read saved config | None |
| POST | `/api/config` | Save folder setting | `{ folder?: string }` |
| GET | `/api/files` | Get file tree | `?folder=<path>` |
| GET | `/api/content` | Render markdown file | `?file=<name>&folder=<path>` |
| GET | `/api/search-index` | Build search index | `?folder=<path>` |

## Contract-First Design

Define the interface before writing the handler:

```ts
// --- Types (define first) ---

interface ConfigResponse {
  folder: string | null;
}

interface ConfigRequest {
  folder?: string;
}

interface FileNode {
  type: 'file' | 'folder';
  name: string;
  path: string;
  children?: FileNode[];
}

interface ContentResponse {
  html: string;
  file: string;
}

interface ErrorResponse {
  error: string;
}

interface SearchIndexEntry {
  file: string;
  type: 'heading' | 'body' | 'code' | 'yaml';
  heading: string | null;
  content: string;
  context: string;
  weight: number;
}
```

Then implement the handler to satisfy the types.

## Error Semantics

Every error response uses the same shape:

```ts
{ error: string }
```

### Status Code Rules

| Code | When | Example |
|------|------|---------|
| 400 | Bad input from client | Missing `file` param, invalid folder path |
| 403 | Valid request but forbidden | Path traversal attempt (`../`) |
| 404 | Resource not found | File doesn't exist in docs dir |
| 500 | Server error (should be rare) | Unexpected fs failure |

### Error Message Convention

- Specific and actionable: `"Folder not found: /invalid/path"`
- Not vague: ~~`"Error occurred"`~~
- Not leaky: don't expose stack traces or internal paths outside docs dir

```ts
// Good
res.status(400).json({ error: 'No file specified' });
res.status(403).json({ error: 'Forbidden' });
res.status(404).json({ error: 'File not found' });

// Bad
res.status(500).json({ error: e.message }); // leaks internal details
res.status(400).send('bad request');        // not JSON
```

## Validation at Boundaries

All validation happens at the route handler entry — never deep inside helpers.

```ts
app.get('/api/content', (req, res) => {
  // 1. Validate at boundary
  const file = req.query.file;
  if (!file) return res.status(400).json({ error: 'No file specified' });

  try {
    // 2. Resolve and validate path
    const hasExplicitFolder = !!req.query.folder;
    const docsDir = getDocsDir(req.query.folder, hasExplicitFolder);
    const filePath = join(docsDir, file);

    // 3. Security check — MUST be present
    if (!filePath.startsWith(docsDir)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // 4. Now safe to use
    const md = readFileSync(filePath, 'utf-8');
    // ...
  } catch {
    res.status(404).json({ error: 'File not found' });
  }
});
```

### Validation Rules for All File-Serving Routes

1. `file` parameter must be a string (query params are always strings, but
   check for empty)
2. Resolved path must start with `docsDir` (prevents `../` traversal)
3. File must exist and be a regular file (not a symlink to outside)
4. File extension must be in the allowed set (`.md`, `.txt`)

## TypeScript Interface Patterns

### Response Types

Name response types as `<Action><Resource>`:

```ts
interface GetFilesResponse {
  children: FileNode[];
}

interface GetContentResponse {
  html: string;
  file: string;
}
```

### Request Types

For query params, type the handler directly (Express doesn't type query
params by default):

```ts
interface ContentQuery {
  file?: string;
  folder?: string;
}

app.get('/api/content', (req, res) => {
  const { file, folder } = req.query as ContentQuery;
  // ...
});
```

### Shared Types

Types used by both server and client go in a shared location or are
duplicated (this project is small enough that duplication is fine).
If a type is duplicated, add a comment:

```ts
// Matches SearchIndexEntry in server.js
interface SearchIndexEntry {
  file: string;
  type: 'heading' | 'body' | 'code' | 'yaml';
  heading: string | null;
  content: string;
  context: string;
  weight: number;
}
```

### Enums as String Literals

Use string literal unions instead of enums — they're simpler and
serialize cleanly:

```ts
// Good
type IndexEntryType = 'heading' | 'body' | 'code' | 'yaml';

// Avoid
enum IndexEntryType {
  Heading = 'heading',
  Body = 'body',
  Code = 'code',
  Yaml = 'yaml',
}
```

## Adding a New Endpoint

### Step 1: Define the contract

```ts
// New endpoint: GET /api/tags
interface TagEntry {
  file: string;
  tags: string[];
}

type GetTagsResponse = TagEntry[];
```

### Step 2: Implement with validation

```ts
app.get('/api/tags', (req, res) => {
  try {
    const hasExplicitFolder = !!req.query.folder;
    const docsDir = getDocsDir(req.query.folder, hasExplicitFolder);
    const tags = collectTags(docsDir);
    res.json(tags);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
```

### Step 3: Test the contract

```ts
describe('GET /api/tags', () => {
  it('returns tags from markdown files', async () => {
    const res = await fetch('http://localhost:3000/api/tags');
    expect(res.ok).toBe(true);
    const data = await res.json();
    expect(Array.isArray(data)).toBe(true);
  });
});
```

## Anti-Patterns

| Anti-Pattern | Why It's Wrong | Do This Instead |
|---|---|---|
| Validation deep in helpers | Inconsistent error handling | Validate at route entry |
| Returning 200 with error in body | Client can't use HTTP semantics | Use proper status codes |
| Exposing stack traces | Security information leak | Catch and return generic message |
| `any` for query params | Loses type safety | Define query interface |
| Boolean query params as strings | Ambiguous (`"false"` is truthy) | Use presence check (`!!param`) |
| Changing response shape without versioning | Breaks existing clients | Add new field, don't rename |

## Red Flags

- Helper function returns different shapes depending on input → unify
- Error message changes between code paths → standardize
- `try/catch` missing in route handler → every route needs one
- No `startsWith(docsDir)` check on file route → security hole
- Query param parsed with `JSON.parse` → use string params

## Verification Checklist

- [ ] Response shape matches defined TypeScript interface
- [ ] Error responses use `{ error: string }` with proper status code
- [ ] `filePath.startsWith(docsDir)` present on all file-serving routes
- [ ] All query params validated at route entry
- [ ] `bunx tsc --noEmit` passes
- [ ] Route tested with missing/invalid parameters
- [ ] Route tested with path traversal attempts (`../`)
- [ ] Route tested with valid input
