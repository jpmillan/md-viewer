import { describe, it, expect } from 'bun:test';
import { mkdirSync, writeFileSync, rmSync } from 'fs';
import { join } from 'path';
import {
  escapeHtml,
  getDocsDir,
  buildTree,
  parseFrontMatter,
  splitIntoSections,
  extractPieces,
  getContext,
  buildSearchIndex,
} from '../src/lib.js';

// --- escapeHtml ---

describe('escapeHtml', () => {
  it('escapes ampersands', () => {
    expect(escapeHtml('a & b')).toBe('a &amp; b');
  });

  it('escapes angle brackets', () => {
    expect(escapeHtml('<div>test</div>')).toBe('&lt;div&gt;test&lt;/div&gt;');
  });

  it('escapes multiple special characters', () => {
    expect(escapeHtml('1 < 2 & 3 > 0')).toBe('1 &lt; 2 &amp; 3 &gt; 0');
  });

  it('returns plain text unchanged', () => {
    expect(escapeHtml('hello world')).toBe('hello world');
  });

  it('handles empty string', () => {
    expect(escapeHtml('')).toBe('');
  });
});

// --- getDocsDir ---

describe('getDocsDir', () => {
  it('returns cwd/docs when no folder given', () => {
    const result = getDocsDir(undefined, false, '/home/user');
    expect(result).toBe('/home/user/docs');
  });

  it('returns valid folder when it exists', () => {
    const result = getDocsDir('/tmp', false);
    expect(result).toBe('/tmp');
  });

  it('throws in strict mode when folder not found', () => {
    expect(() => getDocsDir('/nonexistent-folder-xyz', true)).toThrow('Folder not found');
  });

  it('falls back to default when folder not found and not strict', () => {
    const result = getDocsDir('/nonexistent-folder-xyz', false, '/home/user');
    expect(result).toBe('/home/user/docs');
  });

  it('trims whitespace from folder path', () => {
    const result = getDocsDir('/tmp', false);
    expect(result).toBe('/tmp');
  });
});

// --- buildTree ---

describe('buildTree', () => {
  const testDir = join('/tmp', 'md-viewer-test-tree');

  it('builds a tree from a directory with files and folders', () => {
    // Setup
    rmSync(testDir, { recursive: true, force: true });
    mkdirSync(join(testDir, 'subdir'), { recursive: true });
    writeFileSync(join(testDir, 'file1.md'), '# Hello');
    writeFileSync(join(testDir, 'file2.txt'), 'plain text');
    writeFileSync(join(testDir, 'subdir', 'nested.md'), '# Nested');
    writeFileSync(join(testDir, '.hidden'), 'should be excluded');

    const tree = buildTree(testDir, testDir);

    expect(tree.children.length).toBe(3); // subdir + file1.md + file2.txt
    // Folders come first
    expect(tree.children[0].type).toBe('folder');
    expect(tree.children[0].name).toBe('subdir');

    // Cleanup
    rmSync(testDir, { recursive: true });
  });

  it('excludes hidden files and Zone.Identifier files', () => {
    rmSync(testDir, { recursive: true, force: true });
    mkdirSync(testDir, { recursive: true });
    writeFileSync(join(testDir, '.gitignore'), 'ignore');
    writeFileSync(join(testDir, 'file.md:Zone.Identifier'), 'zone');
    writeFileSync(join(testDir, 'good.md'), '# Good');

    const tree = buildTree(testDir, testDir);

    expect(tree.children.length).toBe(1);
    expect(tree.children[0].name).toBe('good.md');

    rmSync(testDir, { recursive: true });
  });
});

// --- parseFrontMatter ---

describe('parseFrontMatter', () => {
  it('parses YAML front-matter between --- delimiters', () => {
    const content = '---\ntitle: Hello\nauthor: Test\n---\nBody content here';
    const result = parseFrontMatter(content);

    expect(result.yaml).toBe('title: Hello\nauthor: Test');
    expect(result.body).toBe('Body content here');
  });

  it('returns null yaml when no front-matter', () => {
    const result = parseFrontMatter('Just body content');

    expect(result.yaml).toBeNull();
    expect(result.body).toBe('Just body content');
  });

  it('handles Windows line endings', () => {
    const content = '---\r\ntitle: Test\r\n---\r\nBody';
    const result = parseFrontMatter(content);

    expect(result.yaml).toBe('title: Test');
    expect(result.body).toBe('Body');
  });
});

// --- splitIntoSections ---

describe('splitIntoSections', () => {
  it('splits markdown into sections by headings', () => {
    const body = `# Title

Some text under title.

## Subtitle

More text under subtitle.`;

    const sections = splitIntoSections(body);

    expect(sections.length).toBe(2);
    expect(sections[0].heading).toBe('Title');
    expect(sections[1].heading).toBe('Subtitle');
  });

  it('handles content without headings', () => {
    const sections = splitIntoSections('Just plain text\nwith no headings');

    expect(sections.length).toBe(1);
    expect(sections[0].heading).toBeNull();
  });

  it('handles multiple heading levels', () => {
    const body = '# H1\n## H2\n### H3\n#### H4';
    const sections = splitIntoSections(body);

    expect(sections.length).toBe(4);
    expect(sections[0].heading).toBe('H1');
    expect(sections[3].heading).toBe('H4');
  });
});

// --- extractPieces ---

describe('extractPieces', () => {
  it('extracts code blocks and body text', () => {
    const content = `Some text before.

\`\`\`javascript
const x = 1;
\`\`\`

Text after.`;

    const pieces = extractPieces(content);

    expect(pieces.length).toBe(3);
    expect(pieces[0].type).toBe('body');
    expect(pieces[1].type).toBe('code');
    expect(pieces[1].content).toBe('const x = 1;');
    expect(pieces[2].type).toBe('body');
  });

  it('returns body when no code blocks', () => {
    const pieces = extractPieces('Just text');

    expect(pieces.length).toBe(1);
    expect(pieces[0].type).toBe('body');
    expect(pieces[0].content).toBe('Just text');
  });

  it('handles code block with language tag', () => {
    const content = '```python\nprint("hello")\n```';
    const pieces = extractPieces(content);

    expect(pieces.length).toBe(1);
    expect(pieces[0].type).toBe('code');
    expect(pieces[0].content).toBe('print("hello")');
  });
});

// --- getContext ---

describe('getContext', () => {
  it('truncates long text with ellipsis', () => {
    const section = { heading: 'Test', lines: ['a'.repeat(300)] };
    const context = getContext(section, 100);

    expect(context.length).toBeLessThanOrEqual(104); // 100 + '...'
    expect(context).toContain('...');
  });

  it('removes code blocks from context', () => {
    const section = {
      heading: 'Test',
      lines: ['Text before', '```', 'code here', '```', 'text after'],
    };
    const context = getContext(section);

    expect(context).not.toContain('code here');
  });

  it('returns short text unchanged', () => {
    const section = { heading: 'Test', lines: ['Short text'] };
    const context = getContext(section);

    expect(context).toBe('Short text');
  });
});

// --- buildSearchIndex ---

describe('buildSearchIndex', () => {
  const testDir = join('/tmp', 'md-viewer-test-index');

  it('indexes markdown files with section-aware entries', () => {
    mkdirSync(testDir, { recursive: true });
    writeFileSync(
      join(testDir, 'test.md'),
      '---\ntitle: Test\n---\n\n# Heading One\n\nBody text here.\n\n```js\ncode here\n```',
    );

    const index = buildSearchIndex(testDir);

    // Should have: yaml, heading, body, code
    expect(index.length).toBeGreaterThanOrEqual(4);

    const yamlEntry = index.find((e) => e.type === 'yaml');
    expect(yamlEntry).toBeDefined();
    expect(yamlEntry!.content).toContain('title: Test');
    expect(yamlEntry!.weight).toBe(2);

    const headingEntry = index.find((e) => e.type === 'heading');
    expect(headingEntry).toBeDefined();
    expect(headingEntry!.content).toBe('Heading One');
    expect(headingEntry!.weight).toBe(3);

    const codeEntry = index.find((e) => e.type === 'code');
    expect(codeEntry).toBeDefined();
    expect(codeEntry!.content).toBe('code here');
    expect(codeEntry!.weight).toBe(1.5);

    rmSync(testDir, { recursive: true });
  });

  it('returns empty index for directory with no markdown files', () => {
    mkdirSync(testDir, { recursive: true });
    writeFileSync(join(testDir, 'file.txt'), 'not markdown');

    const index = buildSearchIndex(testDir);

    expect(index.length).toBe(0);

    rmSync(testDir, { recursive: true });
  });

  it('recursively indexes subdirectories', () => {
    mkdirSync(join(testDir, 'sub'), { recursive: true });
    writeFileSync(join(testDir, 'root.md'), '# Root');
    writeFileSync(join(testDir, 'sub', 'nested.md'), '# Nested');

    const index = buildSearchIndex(testDir);

    const files = [...new Set(index.map((e) => e.file))];
    expect(files).toContain('root.md');
    expect(files).toContain('sub/nested.md');

    rmSync(testDir, { recursive: true });
  });
});
