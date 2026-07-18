import express, { Request, Response } from 'express';
import { marked } from 'marked';
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync } from 'fs';
import { join, extname, resolve, isAbsolute } from 'path';
import hljs from 'highlight.js';
import { escapeHtml, getDocsDir, buildTree, buildSearchIndex } from './lib.js';
import type { Config } from './lib.js';

// --- Config ---

marked.setOptions({
  highlight: (code: string, lang: string) => {
    if (lang && hljs.getLanguage(lang)) {
      return hljs.highlight(code, { language: lang }).value;
    }
    return hljs.highlightAuto(code).value;
  },
} as any);

const app = express();
const PORT = 3000;
const CONFIG_PATH = join(process.cwd(), 'config.json');

app.use(express.json());
app.use(express.static('public'));

// --- Helpers ---

function loadConfig(): Config {
  if (existsSync(CONFIG_PATH)) {
    try {
      return JSON.parse(readFileSync(CONFIG_PATH, 'utf-8'));
    } catch {
      return {};
    }
  }
  return {};
}

function saveConfig(cfg: Config): void {
  writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2));
}

// --- Routes ---

app.get('/api/config', (_req: Request, res: Response) => {
  const cfg = loadConfig();
  res.json({ folder: cfg.folder || null });
});

app.post('/api/config', (req: Request, res: Response) => {
  const { folder } = req.body as { folder?: string };
  const cfg = loadConfig();
  if (folder) cfg.folder = folder;
  else delete cfg.folder;
  saveConfig(cfg);
  res.json({ ok: true });
});

app.get('/api/files', (req: Request, res: Response) => {
  try {
    const hasExplicitFolder = !!req.query.folder;
    const docsDir = getDocsDir(req.query.folder as string | undefined, hasExplicitFolder);
    const tree = buildTree(docsDir, docsDir);
    res.json(tree);
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown error';
    res.status(400).json({ error: message });
  }
});

app.get('/api/content', (req: Request, res: Response) => {
  const file = req.query.file as string | undefined;
  if (!file) return res.status(400).json({ error: 'No file specified' });

  try {
    const hasExplicitFolder = !!req.query.folder;
    const docsDir = getDocsDir(req.query.folder as string | undefined, hasExplicitFolder);
    const filePath = join(docsDir, file);
    if (!filePath.startsWith(docsDir)) return res.status(403).json({ error: 'Forbidden' });

    if (!statSync(filePath).isFile()) throw new Error('not a file');
    const ext = extname(filePath);
    if (ext === '.md') {
      const md = readFileSync(filePath, 'utf-8');
      const html = marked.parse(md) as string;
      res.json({ html, file });
    } else if (ext === '.txt') {
      const text = readFileSync(filePath, 'utf-8');
      res.json({ html: `<pre>${escapeHtml(text)}</pre>`, file });
    } else {
      res.status(400).json({ error: `Unsupported file type: ${ext}` });
    }
  } catch {
    res.status(404).json({ error: 'File not found' });
  }
});

app.get('/api/search-index', (req: Request, res: Response) => {
  try {
    const hasExplicitFolder = !!req.query.folder;
    const docsDir = getDocsDir(req.query.folder as string | undefined, hasExplicitFolder);
    const index = buildSearchIndex(docsDir);
    res.json(index);
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown error';
    res.status(400).json({ error: message });
  }
});

// --- API: browse directories ---

interface BrowseEntry {
  name: string;
  path: string;
  isDir: boolean;
}

app.get('/api/home', (_req: Request, res: Response) => {
  res.json({ path: process.env.HOME || process.env.USERPROFILE || '/' });
});

app.get('/api/browse', (req: Request, res: Response) => {
  const rawPath = (req.query.path as string) || '';
  const target = rawPath.trim() || (isAbsolute(process.cwd()) ? process.cwd() : join(process.env.HOME || process.env.USERPROFILE || '/', ''));

  try {
    const resolved = resolve(target);
    if (!statSync(resolved).isDirectory()) {
      return res.status(400).json({ error: 'Not a directory', path: resolved });
    }

    const entries = readdirSync(resolved, { withFileTypes: true })
      .filter((e) => !e.name.startsWith('.'))
      .sort((a, b) => {
        if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
        return a.name.localeCompare(b.name);
      })
      .slice(0, 200)
      .map((e): BrowseEntry => ({
        name: e.name,
        path: join(resolved, e.name),
        isDir: e.isDirectory(),
      }));

    res.json({ path: resolved, entries, parent: join(resolved, '..') });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown error';
    res.status(400).json({ error: message, path: target });
  }
});

// --- Start ---

app.listen(PORT, () => {
  console.log(`Markdown viewer running at http://localhost:${PORT}`);
});
