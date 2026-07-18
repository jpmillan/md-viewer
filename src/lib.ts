import { readFileSync, readdirSync, statSync } from 'fs';
import { join, extname, relative } from 'path';

// --- Types ---

export interface Config {
  folder?: string;
}

export interface FileNode {
  type: 'folder';
  name: string;
  path: string;
  children: TreeNode[];
}

export interface FileLeaf {
  type: 'file';
  name: string;
  path: string;
}

export type TreeNode = FileNode | FileLeaf;

export interface SearchIndexEntry {
  file: string;
  type: 'heading' | 'body' | 'code' | 'yaml';
  heading: string | null;
  content: string;
  context: string;
  weight: number;
}

export interface Section {
  heading: string | null;
  lines: string[];
}

export interface ContentPiece {
  type: 'body' | 'code';
  content: string;
}

export interface ParseResult {
  yaml: string | null;
  body: string;
}

// --- Pure functions ---

export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function getDocsDir(folder: string | undefined, strict = false, cwd = process.cwd()): string {
  if (folder && typeof folder === 'string' && folder.trim()) {
    const resolved = join(folder);
    try {
      if (statSync(resolved).isDirectory()) return resolved;
    } catch {
      // fall through
    }
    if (strict) throw new Error(`Folder not found: ${folder}`);
  }
  return join(cwd, 'docs');
}

export function buildTree(dir: string, rootDir: string): { children: TreeNode[] } {
  const entries = readdirSync(dir, { withFileTypes: true })
    .filter((e) => !e.name.startsWith('.') && !e.name.includes('Zone.Identifier'))
    .sort((a, b) => {
      if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

  const children: TreeNode[] = [];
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

export function parseFrontMatter(content: string): ParseResult {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!match) return { yaml: null, body: content };
  return { yaml: match[1].trim(), body: content.slice(match[0].length) };
}

export function splitIntoSections(body: string): Section[] {
  const sections: Section[] = [];
  const lines = body.split('\n');
  let current: Section = { heading: null, lines: [] };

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

export function extractPieces(sectionContent: string): ContentPiece[] {
  const pieces: ContentPiece[] = [];
  const codeBlockRegex = /```[\s\S]*?```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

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

export function getContext(section: Section, maxLen = 200): string {
  const text = section.lines
    .join('\n')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/\n+/g, ' ')
    .trim();
  return text.length > maxLen ? text.slice(0, maxLen) + '...' : text;
}

export function buildSearchIndex(rootDir: string): SearchIndexEntry[] {
  const index: SearchIndexEntry[] = [];

  function walk(dir: string): void {
    const entries = readdirSync(dir, { withFileTypes: true }).filter(
      (e) => !e.name.startsWith('.') && !e.name.includes('Zone.Identifier'),
    );

    for (const entry of entries) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && extname(entry.name) === '.md') {
        const raw = readFileSync(fullPath, 'utf-8');
        const relPath = relative(rootDir, fullPath);
        const { yaml, body } = parseFrontMatter(raw);
        const sections = splitIntoSections(body);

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
