---
name: code-simplification
description: >
  Code simplification for the md-viewer TypeScript project. Remove
  accidental complexity, clarify intent, and maintain balance — without
  changing behavior or breaking tests.
---

# Code Simplification

Make code easier to read and maintain without changing what it does.

## Overview

Simplification is not optimization. It's about removing accidental complexity —
the kind that makes code harder to understand than the problem demands. Every
change must preserve behavior, follow existing conventions, and pass all tests.

## When to Use

- Code feels "off" but tests pass — naming is unclear, structure is awkward
- A function does two things and should do one
- Duplication has appeared after several features were added
- After a feature is complete and stable, before moving on

## Before You Simplify

### Chesterton's Fence

Before removing or reordering code, understand why it exists. The original
author may have solved a problem you can't see.

```ts
// Why is this check here? It looks redundant.
if (!filePath.startsWith(docsDir)) {
  return res.status(403).json({ error: 'Forbidden' });
}

// It's a path traversal guard. Removing it = security hole.
// Keep it. Add a comment if needed.
```

### Rule of 500

If the codebase has 500 or fewer lines of logic, prefer clarity over
abstraction. The md-viewer server is ~270 lines — firmly in "keep it simple"
territory. Don't introduce design patterns for patterns' sake.

## The Five Principles

### 1. Preserve Behavior

Every simplification must pass all existing tests before and after.

```bash
bun test                  # must pass before
# make changes
bun test                  # must pass after
bunx tsc --noEmit         # types must still be correct
```

If a test fails after your change, revert. You changed behavior, not
simplified it.

### 2. Follow Conventions

The project has established patterns. Simplification must follow them, not
introduce new ones.

```ts
// Project convention: Express error handling pattern
app.get('/api/files', (req, res) => {
  try {
    // ... logic
    res.json(result);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Don't introduce middleware-based error handling:
// app.use(errorMiddleware) — not our pattern
```

Conventions to maintain:
- Server code in root, client code in `public/`
- Single IIFE for client code
- `esc()` for HTML escaping, not a library
- `getDocsDir()` for folder resolution
- Plain objects, not classes

### 3. Clarity Over Cleverness

If you need a comment to explain what the code does, rewrite the code.

```ts
// Clever — requires mental parsing
const hasExplicitFolder = !!req.query.folder;

// Still concise, but a comment helps if not obvious:
// Re-uses the truthiness check: if the client explicitly passed a folder param
const hasExplicitFolder = !!req.query.folder;

// Over-engineered — don't do this
const hasExplicitFolder = Boolean(
  req.query.folder !== undefined &&
  req.query.folder !== null &&
  req.query.folder !== ''
);
```

The existing `!!req.query.folder` is fine — it's a common JS idiom and
consistent across all routes.

### 4. Maintain Balance

Don't simplify one function while ignoring ten worse ones. Look at the
surrounding code and bring the worst offender up to the average quality,
not the best code down to the worst.

```ts
// If parseFrontMatter is 20 lines and splitIntoSections is 40 lines,
// don't spend time making parseFrontMatter 15 lines.
// Focus on splitIntoSections — it's the bigger win.
```

### 5. Scope to What Changed

If you're fixing a bug in `buildSearchIndex`, don't also refactor
`buildTree`. Make the fix, simplify only the code you touched, and move on.

## TypeScript-Specific Simplifications

### Prefer `const` Over `let`

```ts
// Before
let result = [];
for (const item of items) {
  result.push(transform(item));
}

// After
const result = items.map(item => transform(item));
```

### Use Template Literals Over Concatenation

```ts
// Before
const msg = 'No file specified for folder ' + folder;

// After
const msg = `No file specified for folder ${folder}`;
```

### Replace Conditionals with Early Returns

```ts
// Before
function getContent(file, folder) {
  if (file) {
    if (folder) {
      // deep nesting
      return readFromFolder(file, folder);
    } else {
      return readDefault(file);
    }
  } else {
    return null;
  }
}

// After
function getContent(file: string, folder?: string) {
  if (!file) return null;
  if (folder) return readFromFolder(file, folder);
  return readDefault(file);
}
```

### Remove Unnecessary Abstraction

```ts
// Before — over-abstracted
function processItem(item: FileNode): string {
  return formatFileName(item.name);
}

function formatFileName(name: string): string {
  return esc(name);
}

// After — inline the trivial
// Just call esc(node.name) directly in renderTree
```

### Simplify Type Definitions

```ts
// Before
type FileNodeType = 'file' | 'folder';

// After — inline the literal union (it's only used in one place)
interface FileNode {
  type: 'file' | 'folder';
  name: string;
  path: string;
  children?: FileNode[];
}
```

## Anti-Patterns

| Anti-Pattern | Why It's Wrong | Do This Instead |
|---|---|---|
| Simplifying without tests | May silently break behavior | Run `bun test` before and after |
| "While I'm here" refactoring | Increases review burden | Stay scoped to the change |
| Extracting single-use helpers | Adds indirection without value | Inline it |
| Adding abstractions for 1 use case | Over-engineering | Wait for the second use case |
| Renaming public API surfaces | Breaks consumers | Only rename internal code |
| Simplifying error messages | Makes debugging harder | Preserve error specificity |

## Red Flags

- You're changing code outside the scope of your task → stop
- Tests fail after simplification → revert, investigate
- You can't explain the simplification in one sentence → it's not simpler
- The code is now harder to grep for → searchability matters
- You introduced a new pattern or utility → probably not simpler

## Verification Checklist

- [ ] `bun test` passes (all existing tests, no changes to test assertions)
- [ ] `bunx tsc --noEmit` passes
- [ ] No behavior changed — same inputs produce same outputs
- [ ] No new patterns introduced (follows existing conventions)
- [ ] No new dependencies added
- [ ] Simplified code is shorter or clearer (ideally both)
- [ ] No comments needed to explain what the code does
- [ ] File size decreased or stayed the same (didn't grow)
- [ ] Can explain every change in one sentence
