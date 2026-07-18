---
name: test-driven-development
description: >
  TDD workflow adapted for the md-viewer project using Bun test runner.
  Follow the RED-GREEN-REFACTOR cycle with co-located tests.
---

# Test-Driven Development

Write the test before the code. Always.

## Overview

TDD in this project means writing a failing Bun test first (RED), writing the
minimum code to pass it (GREEN), then cleaning up without changing behavior
(REFACTOR). Tests live next to source files — `server.test.ts` beside
`server.js`, client helper tests beside their module.

## When to Use

- Implementing any new function or route handler
- Fixing a bug (write a test that reproduces it first)
- Modifying parsing logic (e.g. `buildSearchIndex`, `splitIntoSections`)
- Changing validation or error handling in API endpoints

## Process

### 1. RED — Write a Failing Test

Pick one specific behavior. Write the smallest test that captures it.

```ts
import { describe, it, expect } from 'bun:test';

describe('splitIntoSections', () => {
  it('splits on h2 headings', () => {
    const body = 'Intro\n\n## Getting Started\n\nSome content\n\n## Next\n\nMore content';
    const sections = splitIntoSections(body);
    expect(sections).toHaveLength(3);
    expect(sections[0].heading).toBeNull();
    expect(sections[1].heading).toBe('Getting Started');
    expect(sections[2].heading).toBe('Next');
  });
});
```

Run the test — it must fail for the right reason (function doesn't exist, or
returns wrong result).

```bash
bun test server.test.ts
```

### 2. GREEN — Write Minimum Code to Pass

Do not solve more than the test requires. If the test checks length, check
length — do not also add trimming.

```ts
export function splitIntoSections(body: string) {
  const sections: { heading: string | null; lines: string[] }[] = [];
  const lines = body.split('\n');
  let current = { heading: null as string | null, lines: [] as string[] };

  for (const line of lines) {
    const m = line.match(/^(#{1,6})\s+(.*)/);
    if (m) {
      if (current.lines.length > 0) sections.push(current);
      current = { heading: m[2].trim(), lines: [line] };
    } else {
      current.lines.push(line);
    }
  }
  sections.push(current);
  return sections;
}
```

Run — all tests pass.

### 3. REFACTOR — Clean Without Changing Behavior

- Extract helper functions if blocks grow past ~15 lines
- Rename unclear variables
- Remove duplication between tests

Run tests again after every refactor step. If a test breaks, revert.

### 4. Repeat

Add one more test for the next behavior (edge case, error path, adjacent
feature). Cycle back to RED.

## Test Pyramid

| Layer | What to test | Count |
|-------|-------------|-------|
| Unit | Pure functions (`splitIntoSections`, `escapeHtml`, `extractPieces`) | Many |
| Integration | API routes (mock fs, or use temp dirs) | Moderate |
| E2E | Full request cycle through Express | Few |

## Bun Test Patterns

```ts
import { describe, it, expect, mock, beforeEach } from 'bun:test';

describe('extractPieces', () => {
  it('returns single body piece when no code blocks', () => {
    const result = extractPieces('Just some text');
    expect(result).toEqual([{ type: 'body', content: 'Just some text' }]);
  });

  it('separates code blocks from text', () => {
    const input = 'Text\n\n```js\nconst x = 1;\n```\n\nMore text';
    const result = extractPieces(input);
    expect(result).toHaveLength(3);
    expect(result[0].type).toBe('body');
    expect(result[1].type).toBe('code');
    expect(result[2].type).toBe('body');
  });
});
```

Run specific test files:

```bash
bun test server.test.ts          # single file
bun test --watch                  # watch mode during dev
bun test --bail                   # stop on first failure
```

## Anti-Patterns

| Anti-Pattern | Why It's Wrong | Do This Instead |
|---|---|---|
| Testing implementation details | Breaks when you refactor internals | Test inputs and outputs only |
| Writing 10 tests before any code | You lose the RED feedback loop | One test → one pass → repeat |
| Asserting exact HTML strings | Brittle, breaks on whitespace change | Assert on structure or key substrings |
| Mocking everything | Tests pass but code is untested | Mock only I/O boundaries (fs, network) |
| Testing framework code | You're testing Express, not your code | Test your logic that wraps Express |
| Skipping edge cases | Bugs hide in edge cases | Add at least one edge case per function |
| Leaving `.skip` or `.only` | Tests silently skip or over-focus | Remove them before committing |

## Red Flags

- Test passes without writing any code → test is too vague
- You can't describe what the test proves in one sentence → rewrite it
- Refactor breaks a test that checked implementation details → rewrite the test
- Test file is 3x longer than source file → you're testing too much detail
- You write code first then add tests → stop, write the test first

## Verification Checklist

- [ ] `bun test` passes with 0 failures
- [ ] Each new function has at least one test
- [ ] Each error path has a test (e.g. missing `file` query param → 400)
- [ ] Tests are co-located with source (`server.test.ts` for `server.js` exports)
- [ ] No `.only` or `.skip` left in test files
- [ ] No test mocks the entire module — only mock external I/O
- [ ] Edge cases covered: empty input, special characters, missing paths
- [ ] `bunx tsc --noEmit` still passes (types are correct)
