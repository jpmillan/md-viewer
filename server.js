import express from 'express';
import { marked } from 'marked';
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'fs';
import { join, extname, relative, basename } from 'path';
import hljs from 'highlight.js';

marked.setOptions({
  highlight: (code, lang) => {
    if (lang && hljs.getLanguage(lang)) {
      return hljs.highlight(code, { language: lang }).value;
    }
    return hljs.highlightAuto(code).value;
  },
});

const app = express();
const PORT = 3000;
const CONFIG_PATH = join(process.cwd(), 'config.json');

app.use(express.json());
app.use(express.static('public'));

function loadConfig() {
  if (existsSync(CONFIG_PATH)) {
    try { return JSON.parse(readFileSync(CONFIG_PATH, 'utf-8')); } catch { return {}; }
  }
  return {};
}

function saveConfig(cfg) {
  writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2));
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function getDocsDir(folder, strict = false) {
  if (folder && typeof folder === 'string' && folder.trim()) {
    const resolved = join(folder);
    try {
      if (statSync(resolved).isDirectory()) return resolved;
    } catch {}
    if (strict) throw new Error(`Folder not found: ${folder}`);
  }
  return join(process.cwd(), 'docs');
}

// --- API: config ---
app.get('/api/config', (_req, res) => {
  const cfg = loadConfig();
  res.json({ folder: cfg.folder || null });
});

app.post('/api/config', (req, res) => {
  const { folder } = req.body;
  const cfg = loadConfig();
  if (folder) cfg.folder = folder;
  else delete cfg.folder;
  saveConfig(cfg);
  res.json({ ok: true });
});

// --- API: file tree ---
app.get('/api/files', (req, res) => {
  try {
    const hasExplicitFolder = !!req.query.folder;
    const docsDir = getDocsDir(req.query.folder, hasExplicitFolder);
    const tree = buildTree(docsDir, docsDir);
    res.json(tree);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// --- API: rendered content ---
app.get('/api/content', (req, res) => {
  const file = req.query.file;
  if (!file) return res.status(400).json({ error: 'No file specified' });

  try {
    const hasExplicitFolder = !!req.query.folder;
    const docsDir = getDocsDir(req.query.folder, hasExplicitFolder);
    const filePath = join(docsDir, file);
    if (!filePath.startsWith(docsDir)) return res.status(403).json({ error: 'Forbidden' });

    if (!statSync(filePath).isFile()) throw new Error('not a file');
    const ext = extname(filePath);
    if (ext === '.md') {
      const md = readFileSync(filePath, 'utf-8');
      const html = marked.parse(md);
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

// --- API: search index ---
app.get('/api/search-index', (req, res) => {
  try {
    const hasExplicitFolder = !!req.query.folder;
    const docsDir = getDocsDir(req.query.folder, hasExplicitFolder);
    const index = buildSearchIndex(docsDir);
    res.json(index);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// --- Helpers: file tree ---
function buildTree(dir, rootDir) {
  const entries = readdirSync(dir, { withFileTypes: true })
    .filter(e => !e.name.startsWith('.') && !e.name.includes('Zone.Identifier'))
    .sort((a, b) => {
      if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

  const children = [];
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    const relPath = relative(rootDir, fullPath);
    if (entry.isDirectory()) {
      const subtree = buildTree(fullPath, rootDir);
      if (subtree.children.length > 0) {
        children.push({ type: 'folder', name: entry.name, path: relPath, children: subtree.children });
      }
    } else if (entry.isFile()) {
      const ext = extname(entry.name);
      if (ext === '.md' || ext === '.txt') {
        children.push({ type: 'file', name: entry.name, path: relPath });
      }
    }
  }
  return { children };
}

// --- Helpers: search index ---
function parseFrontMatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!match) return { yaml: null, body: content };
  return { yaml: match[1].trim(), body: content.slice(match[0].length) };
}

function splitIntoSections(body) {
  const sections = [];
  const lines = body.split('\n');
  let current = { heading: null, lines: [] };

  for (const line of lines) {
    const m = line.match(/^(#{1,6})\s+(.*)/);
    if (m) {
      if (current.lines.length > 0) {
        sections.push(current);
      }
      current = { heading: m[2].trim(), lines: [line] };
    } else {
      current.lines.push(line);
    }
  }
  sections.push(current);
  return sections;
}

function extractPieces(sectionContent) {
  const pieces = [];
  const codeBlockRegex = /```[\s\S]*?```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(sectionContent)) !== null) {
    if (match.index > lastIndex) {
      const text = sectionContent.slice(lastIndex, match.index).trim();
      if (text) pieces.push({ type: 'body', content: text });
    }
    const code = match[0].replace(/^```\w*\n?/, '').replace(/\n?```$/, '');
    pieces.push({ type: 'code', content: code.trim() });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < sectionContent.length) {
    const text = sectionContent.slice(lastIndex).trim();
    if (text) pieces.push({ type: 'body', content: text });
  }

  if (pieces.length === 0 && sectionContent.trim()) {
    pieces.push({ type: 'body', content: sectionContent.trim() });
  }
  return pieces;
}

function getContext(section, maxLen = 200) {
  const text = section.lines.join('\n').replace(/```[\s\S]*?```/g, '').replace(/\n+/g, ' ').trim();
  return text.length > maxLen ? text.slice(0, maxLen) + '...' : text;
}

function buildSearchIndex(rootDir) {
  const index = [];

  function walk(dir) {
    const entries = readdirSync(dir, { withFileTypes: true })
      .filter(e => !e.name.startsWith('.') && !e.name.includes('Zone.Identifier'));

    for (const entry of entries) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && extname(entry.name) === '.md') {
        const raw = readFileSync(fullPath, 'utf-8');
        const relPath = relative(rootDir, fullPath);
        const { yaml, body } = parseFrontMatter(raw);
        const sections = splitIntoSections(body);

        // YAML front-matter as a single entry
        if (yaml) {
          index.push({
            file: relPath,
            type: 'yaml',
            heading: 'Front Matter',
            content: yaml,
            context: yaml.slice(0, 200),
            weight: 2,
          });
        }

        for (const section of sections) {
          const pieces = extractPieces(section.lines.join('\n'));

          // Heading entry
          if (section.heading) {
            index.push({
              file: relPath,
              type: 'heading',
              heading: section.heading,
              content: section.heading,
              context: getContext(section),
              weight: 3,
            });
          }

          // Content pieces
          for (const piece of pieces) {
            index.push({
              file: relPath,
              type: piece.type,
              heading: section.heading || null,
              content: piece.content,
              context: piece.type === 'code'
                ? piece.content.slice(0, 200)
                : getContext(section),
              weight: piece.type === 'code' ? 1.5 : 1,
            });
          }
        }
      }
    }
  }

  walk(rootDir);
  return index;
}

app.listen(PORT, () => {
  console.log(`Markdown viewer running at http://localhost:${PORT}`);
});
