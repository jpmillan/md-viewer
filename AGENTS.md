# AGENTS.md

Guidance for AI coding agents working on the md-viewer project.

## Project Overview

A local markdown file viewer built with Express + Bun (server) and vanilla TypeScript (client). Features include folder navigation, fuzzy search with section-aware indexing, and a dark GitHub-style UI.

## Tech Stack

- **Runtime:** Bun
- **Server:** Express 4 + marked + highlight.js
- **Client:** Vanilla TypeScript (no framework), Fuse.js for search
- **Testing:** Bun test runner
- **Build:** TypeScript compiler (tsc)

## Agent Rules

- If a task matches a skill, invoke it using the `skill` tool
- Skills are in `skills/<skill-name>/SKILL.md`
- Never implement directly if a skill applies
- Follow skill workflows strictly

## Intent → Skill Mapping

| Intent | Skill |
|--------|-------|
| Implementing logic / fixing bugs | `test-driven-development` |
| Multi-file feature work | `incremental-implementation` |
| Building / modifying UI | `frontend-ui-engineering` |
| Designing API endpoints | `api-and-interface-design` |
| Refactoring for clarity | `code-simplification` |
| Before merge / after feature | `code-review-and-quality` |

## Development Workflow

1. **Define** → Understand the requirement
2. **Plan** → Break into small, testable increments
3. **Build** → Implement one slice at a time, test-driven
4. **Verify** → Run `bun test` and `bunx tsc --noEmit` after each slice
5. **Review** → Apply five-axis review before considering done

## Conventions

- **Language:** TypeScript strict mode
- **Module system:** ES modules
- **Naming:** camelCase for variables/functions, PascalCase for types
- **File structure:** Keep server code in root, client code in `public/`
- **No frameworks** for client — vanilla TS only
- **Test co-location:** Tests next to source files (e.g., `server.test.ts`)

## Commands

```bash
bun start          # Start dev server
bun test           # Run tests
bunx tsc --noEmit  # Type check
```
