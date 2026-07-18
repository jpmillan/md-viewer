---
name: code-review-and-quality
description: >
  Five-axis code review for the md-viewer project. Review correctness,
  readability, architecture, security, and performance before considering
  a change complete.
---

# Code Review & Quality

Review every change across five axes before merging.

## Overview

Every change — whether a bug fix, feature, or refactor — must pass a
five-axis review. This catches issues that tests alone can't verify and
keeps the codebase consistent over time.

## When to Use

- After completing any feature or fix, before committing
- Before merging a branch or PR
- When reviewing someone else's code (or your own, after stepping away)
- After a refactor that touches multiple functions

## The Five Axes

### 1. Correctness

Does it do what it claims? Does it handle edge cases?

- [ ] All `bun test` tests pass
- [ ] Edge cases tested: empty input, missing files, invalid paths
- [ ] Error responses follow the project pattern: `{ error: string }`
- [ ] No silent failures — errors are thrown or returned, never swallowed
- [ ] Path traversal prevention present (e.g. `filePath.startsWith(docsDir)`)

### 2. Readability

Can a new contributor understand this in < 60 seconds?

- [ ] Function names describe what they do, not how
- [ ] No magic numbers — constants are named (e.g. `MAX_RESULTS = 30`)
- [ ] No function exceeds ~30 lines
- [ ] No nested callbacks deeper than 2 levels
- [ ] Variable scope is as narrow as possible (`const` over `let`)
- [ ] Comments explain *why*, not *what*

### 3. Architecture

Does it fit the project's patterns?

- [ ] Server code stays in root, client code in `public/`
- [ ] No client frameworks introduced — vanilla TS only
- [ ] New routes follow existing Express patterns (`app.get('/api/...')`)
- [ ] Helper functions are placed near similar helpers
- [ ] No circular dependencies between modules
- [ ] Types are co-located with their consumers

### 4. Security

Can this be exploited?

- [ ] User input is validated at the route boundary (query params, body)
- [ ] File paths are resolved against a trusted base directory
- [ ] `filePath.startsWith(docsDir)` check present for all file-serving routes
- [ ] No user input interpolated into HTML without escaping
- [ ] No secrets or credentials in code
- [ ] Directory traversal blocked (no `../` resolution outside docs dir)

### 5. Performance

Will this be slow at scale?

- [ ] No synchronous fs calls in request handlers for large directories
- [ ] Search index built once, not per-request
- [ ] No unnecessary re-renders on the client (check DOM manipulation)
- [ ] Debouncing present on user input handlers (e.g. search input)
- [ ] No N+1 queries — batch operations where possible

## Change Sizing

| Size | Lines | Review Depth |
|------|-------|-------------|
| Trivial | < 30 | Self-review, skim |
| Small | 30–100 | Full five-axis |
| Medium | 100–300 | Full five-axis + manual test |
| Large | 300+ | Split into smaller PRs |

Target ~100 lines per change. If a diff exceeds 200 lines, ask whether
it can be split into preparatory refactors + the actual change.

## Severity Labels

When reviewing (your own or others' code), label each finding:

| Label | Meaning | Action Required |
|-------|---------|----------------|
| **Critical** | Bug, security hole, data loss risk | Must fix before merge |
| **Nit** | Style inconsistency, naming issue | Should fix, but won't block |
| **Optional** | Could be better, but fine as-is | Fix if time allows |
| **FYI** | Note for context, no action needed | Read and acknowledge |

## Verification Commands

Run these before considering a review complete:

```bash
# Type safety
bunx tsc --noEmit

# All tests pass
bun test

# Start server and manually test affected routes
bun start
# Then hit endpoints with curl or browser:
curl http://localhost:3000/api/files
curl http://localhost:3000/api/content?file=README.md
curl http://localhost:3000/api/search-index
curl http://localhost:3000/api/config
```

## Review Checklist

### Before Committing

- [ ] `bunx tsc --noEmit` passes (zero type errors)
- [ ] `bun test` passes (zero test failures)
- [ ] New code has at least one test
- [ ] Error paths are tested
- [ ] No `console.log` left in production code
- [ ] No `TODO` left without a linked issue
- [ ] Existing tests haven't changed meaning (no "weakened" assertions)

### Code Quality

- [ ] No function exceeds 30 lines
- [ ] No file exceeds 300 lines (split helpers if needed)
- [ ] No duplicate logic across files (extract if repeated 3+ times)
- [ ] `const` used everywhere possible
- [ ] Error messages are specific and actionable

### Security

- [ ] All file paths validated against base directory
- [ ] User input sanitized before HTML rendering
- [ ] No path traversal possible via `../` in query params
- [ ] No secrets in code or config files

## Red Flags

- "I'll test it later" → test now, merge later
- "It's just a small change" → small changes cause production outages too
- Reviewer says "LGTM" in 30 seconds → they didn't read it
- Diff has 500+ lines with no tests → split it up
- You can't explain why a change is needed → understand it first
