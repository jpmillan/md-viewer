# Markdown Viewer

A local markdown file viewer with fuzzy search, syntax highlighting, and a built-in directory browser. Point it at any folder of markdown files and browse them in a dark-themed SPA.

## Features

- **Directory browser** — navigate your filesystem, pick any folder
- **Fuzzy search** (Cmd+K / Ctrl+K) — searches headings, code blocks, YAML, and body text with type-weighted ranking
- **Syntax highlighting** via highlight.js
- **Sidebar file tree** with nested folder support
- **Persistent config** — remembers your last opened folder
- **Dark theme** (GitHub Dark)
- Supports `.md` and `.txt` files

## Quick Start

```bash
bun install
bun start
```

Open http://localhost:3000 and use **Open Folder** to point at your markdown files.

## Scripts

| Command | Description |
|---------|-------------|
| `bun start` | Start the server |
| `bun run dev` | Start with file watching (auto-reload) |
| `bun run build` | Compile TypeScript |
| `bun run typecheck` | Type-check server and client |
| `bun test` | Run tests |

## Tech Stack

- **Runtime:** Bun
- **Server:** Express + TypeScript
- **Client:** Vanilla TypeScript
- **Markdown:** marked + highlight.js
- **Search:** Fuse.js
