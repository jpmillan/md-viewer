---
name: incremental-implementation
description: >
  Incremental implementation workflow for multi-file feature work in the
  md-viewer project. Build in small, vertical slices that compile and test
  after each step.
---

# Incremental Implementation

One slice at a time. Every slice compiles and passes tests before starting the
next.

## Overview

Large features are broken into thin vertical slices — each slice implements one
piece of behavior end-to-end (type → logic → route → test). After every slice
the project must compile (`bunx tsc --noEmit`) and pass all tests (`bun test`).

## When to Use

- Adding a new API endpoint (e.g. `/api/tags`)
- Multi-file feature spanning server + client (e.g. bookmark system)
- Refactoring that touches multiple modules
- Any change expected to be > ~100 lines of diff

## Principles

### Vertical Slices, Not Horizontal Layers

Don't implement all types, then all logic, then all routes. Implement one
complete behavior at a time:

```
Slice 1: Define Tag type + endpoint skeleton + test → compiles, test passes
Slice 2: Implement tag extraction logic + test → compiles, tests pass
Slice 3: Wire extraction into search-index route + test → compiles, tests pass
Slice 4: Client fetch + render → compiles, manual verify
```

### Simplicity First

If you can solve it with a `string` or `string[]`, don't create a class. The
project uses plain objects and exported functions — follow that pattern.

```ts
// Good: plain object + function
interface SearchResult {
  file: string;
  heading: string | null;
  content: string;
}

function formatResult(item: SearchResult): string { ... }

// Avoid: over-engineered for this project
class SearchResultFormatter {
  private strategy: FormattingStrategy;
  constructor(strategy: FormattingStrategy) { ... }
}
```

### Scope Discipline

Do one thing per slice. If you find yourself fixing a bug, adding a feature,
AND refactoring — split it into three slices.

### Keep It Compilable

After each slice:
1. `bunx tsc --noEmit` — zero errors
2. `bun test` — zero failures

If a slice temporarily breaks the build, it's too big. Split it.

### Match Existing Patterns

Before writing new code, find the closest existing example:
- New API route? Copy the structure from `app.get('/api/files', ...)`
- New helper function? Place it near similar helpers
- New type? Add it inline with the function that uses it

## Implementation Steps

### Step 1: Define the Interface

Write types and function signatures first. No implementation body — just the
shapes.

```ts
// server.ts — new types
interface TagEntry {
  file: string;
  tags: string[];
}

function extractTags(content: string): string[] {
  // implemented in next slice
  throw new Error('Not implemented');
}
```

Run `bunx tsc --noEmit`. Confirm it compiles.

### Step 2: Implement + Test One Function

Write the test, then implement:

```ts
// server.test.ts
describe('extractTags', () => {
  it('extracts hashtags from content', () => {
    const result = extractTags('This is about #typescript and #bun');
    expect(result).toEqual(['typescript', 'bun']);
  });

  it('returns empty array when no tags', () => {
    expect(extractTags('No tags here')).toEqual([]);
  });
});
```

Implement the function. Run `bun test`. All green.

### Step 3: Wire Into Route

Add the route handler, reusing the existing `getDocsDir` pattern:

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

Add a test for the route. Run `bun test`.

### Step 4: Client Integration

Add the minimal client code to consume the endpoint:

```ts
async function loadTags() {
  const params = currentFolder ? `?folder=${encodeURIComponent(currentFolder)}` : '';
  const res = await fetch(`/api/tags${params}`);
  return res.json();
}
```

### Step 5: Verify

```bash
bunx tsc --noEmit
bun test
```

Both pass. Slice complete. Move to next slice.

## Increment Checklist

- [ ] Types and interfaces defined
- [ ] Pure function implemented with unit tests
- [ ] Route wired with integration test
- [ ] Client code added (if UI-visible)
- [ ] `bunx tsc --noEmit` passes after every slice
- [ ] `bun test` passes after every slice
- [ ] No dead code left from intermediate steps
- [ ] Each commit represents one complete, working slice
- [ ] Existing tests still pass (no regressions)

## Red Flags

- You're editing 5+ files before running any test → stop, commit a slice
- `bunx tsc --noEmit` fails → fix before continuing
- You need to "undo everything" to fix a bug → slices are too coupled
- Test file is 400+ lines → split test files by behavior
- You're implementing a slice you can't describe in one sentence → split it
