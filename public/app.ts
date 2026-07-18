// --- Types ---

interface ConfigResponse {
  folder: string | null;
}

interface FileNode {
  type: 'folder';
  name: string;
  path: string;
  children: TreeNode[];
}

interface FileLeaf {
  type: 'file';
  name: string;
  path: string;
}

type TreeNode = FileNode | FileLeaf;

interface FileTreeResponse {
  children: TreeNode[];
}

interface ContentResponse {
  html?: string;
  file?: string;
  error?: string;
}

interface SearchIndexEntry {
  file: string;
  type: 'heading' | 'body' | 'code' | 'yaml';
  heading: string | null;
  content: string;
  context: string;
  weight: number;
}

interface FuseResult {
  item: SearchIndexEntry;
  score?: number;
}

interface HighlightResult {
  heading: string;
  context: string;
}

interface BrowseEntry {
  name: string;
  path: string;
  isDir: boolean;
}

interface BrowseResponse {
  path: string;
  entries: BrowseEntry[];
  parent: string;
  error?: string;
}

// --- State ---

let currentFolder: string | null = null;
let searchIndex: SearchIndexEntry[] = [];
let fuse: Fuse<SearchIndexEntry> | null = null;
let searchLoading = false;
let selectedResultIndex = -1;
let currentFile: string | null = null;
let searchDebounce: ReturnType<typeof setTimeout> | undefined;
let browsePath: string | null = null;

// --- DOM helpers ---

function $(sel: string): HTMLElement {
  return document.querySelector(sel) as HTMLElement;
}

function $$(sel: string): NodeListOf<HTMLElement> {
  return document.querySelectorAll(sel);
}

// --- Init ---

async function init(): Promise<void> {
  const res = await fetch('/api/config');
  const cfg: ConfigResponse = await res.json();
  if (cfg.folder) {
    currentFolder = cfg.folder;
    $('#folderPath').textContent = cfg.folder;
    $('#folderPath').style.display = '';
    loadTree(cfg.folder);
  }
  loadSearchIndex();
}

// --- File tree ---

async function loadTree(folder: string | null): Promise<void> {
  const el = $('#sidebar-content');
  el.innerHTML = '<div class="spinner"></div>';
  try {
    const url = folder ? `/api/files?folder=${encodeURIComponent(folder)}` : '/api/files';
    const res = await fetch(url);
    const tree: FileTreeResponse = await res.json();
    el.innerHTML = renderTree(tree.children);
    bindTreeEvents();
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown error';
    el.innerHTML = `<div style="padding:16px;color:#f85149;font-size:13px">Failed to load: ${esc(message)}</div>`;
  }
}

function renderTree(nodes: TreeNode[], depth = 0): string {
  let html = '';
  for (const node of nodes) {
    if (node.type === 'folder') {
      const id = 'f-' + node.path.replace(/[^a-z0-9]/gi, '-');
      html += `<div class="folder open" data-path="${esc(node.path)}">
        <div class="folder-header" data-folder="${id}">
          <span class="folder-icon">&#9654;</span><span>${esc(node.name)}</span>
        </div>
        <div id="${id}" class="folder-children">${renderTree(node.children, depth + 1)}</div>
      </div>`;
    } else {
      html += `<a class="file-link" data-file="${esc(node.path)}" href="#">${esc(node.name)}</a>`;
    }
  }
  return html;
}

function bindTreeEvents(): void {
  $$('.folder-header').forEach((el) => {
    (el as HTMLElement).onclick = () => el.parentElement?.classList.toggle('open');
  });
  $$('.file-link').forEach((el) => {
    (el as HTMLElement).onclick = (e: Event) => {
      e.preventDefault();
      openFile(el.dataset.file ?? '');
    };
  });
}

// --- Open file ---

async function openFile(file: string): Promise<void> {
  currentFile = file;
  $$('.file-link').forEach((el) => el.classList.toggle('active', el.dataset.file === file));
  const el = $('#content');
  el.innerHTML = '<div class="spinner"></div>';
  try {
    const params = new URLSearchParams({ file });
    if (currentFolder) params.set('folder', currentFolder);
    const res = await fetch(`/api/content?${params}`);
    const data: ContentResponse = await res.json();
    if (data.error) {
      el.innerHTML = `<div style="color:#f85149">${esc(data.error)}</div>`;
    } else {
      el.innerHTML = `<div class="prose">${data.html}</div>`;
    }
  } catch {
    el.innerHTML = `<div style="color:#f85149">Failed to load file</div>`;
  }
}

// --- Home ---

function goHome(): void {
  currentFile = null;
  $$('.file-link').forEach((el) => el.classList.remove('active'));
  $('#content').innerHTML = '<div class="empty-state">Select a file from the sidebar</div>';
}

// --- Folder dialog ---

async function showFolderDialog(): Promise<void> {
  const dlg = $('#folder-dialog');
  dlg.style.display = '';
  const input = $('#folder-input') as HTMLInputElement;
  input.value = currentFolder || '';
  browsePath = currentFolder || null;
  await browseTo(browsePath || '/');
  setTimeout(() => input.focus(), 50);
}

function hideFolderDialog(): void {
  $('#folder-dialog').style.display = 'none';
}

async function browseTo(path: string): Promise<void> {
  const listEl = $('#folder-list');
  const bcEl = $('#folder-breadcrumb');
  const input = $('#folder-input') as HTMLInputElement;
  listEl.innerHTML = '<div class="spinner"></div>';

  try {
    const res = await fetch(`/api/browse?path=${encodeURIComponent(path)}`);
    const data: BrowseResponse = await res.json();

    if (data.error) {
      listEl.innerHTML = `<div style="padding:16px;color:#f85149;font-size:13px">${esc(data.error)}</div>`;
      return;
    }

    browsePath = data.path;
    input.value = data.path;
    renderBreadcrumb(data.path, bcEl);
    renderFolderList(data.entries, listEl);
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Failed to browse';
    listEl.innerHTML = `<div style="padding:16px;color:#f85149;font-size:13px">${esc(msg)}</div>`;
  }
}

function renderBreadcrumb(path: string, el: HTMLElement): void {
  const parts = path.split('/').filter(Boolean);
  let html = `<span data-path="/">/</span>`;
  let accum = '';

  for (let i = 0; i < parts.length; i++) {
    accum += '/' + parts[i];
    const p = accum;
    if (i < parts.length - 1) {
      html += `<span data-path="${esc(p)}">${esc(parts[i])}</span><span class="sep">/</span>`;
    } else {
      html += `<span style="color:#e6edf3;font-weight:500">${esc(parts[i])}</span>`;
    }
  }

  el.innerHTML = html;
  el.querySelectorAll('span[data-path]').forEach((el) => {
    const span = el as HTMLElement;
    span.onclick = () => browseTo(span.dataset.path!);
  });
}

function renderFolderList(entries: BrowseEntry[], el: HTMLElement): void {
  const dirs = entries.filter((e) => e.isDir);
  const files = entries.filter((e) => !e.isDir);

  if (dirs.length === 0 && files.length === 0) {
    el.innerHTML = '';
    return;
  }

  let html = '';
  for (const dir of dirs) {
    html += `<div class="folder-list-item" data-path="${esc(dir.path)}">
      <span class="folder-list-icon">&#128193;</span>
      <span class="folder-list-name">${esc(dir.name)}</span>
    </div>`;
  }

  if (files.length > 0) {
    html += `<div class="folder-list-item" style="color:#484f58;cursor:default;border-top:1px solid #30363d">
      <span class="folder-list-icon">&#128196;</span>
      <span class="folder-list-name">${files.length} file${files.length > 1 ? 's' : ''}</span>
    </div>`;
  }

  el.innerHTML = html;

  el.querySelectorAll('.folder-list-item[data-path]').forEach((el) => {
    const item = el as HTMLElement;
    item.onclick = () => {
      browseTo(item.dataset.path!);
    };
  });
}

async function setFolder(path: string): Promise<void> {
  if (!path || !path.trim()) return;
  currentFolder = path.trim();
  $('#folderPath').textContent = currentFolder;
  $('#folderPath').style.display = '';
  await fetch('/api/config', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ folder: currentFolder }),
  });
  hideFolderDialog();
  loadTree(currentFolder);
  loadSearchIndex();
}

// --- Search index ---

async function loadSearchIndex(): Promise<void> {
  searchLoading = true;
  try {
    const params = currentFolder ? `?folder=${encodeURIComponent(currentFolder)}` : '';
    const res = await fetch(`/api/search-index${params}`);
    searchIndex = await res.json();
    fuse = new Fuse(searchIndex, {
      keys: [
        { name: 'heading', weight: 0.6 },
        { name: 'content', weight: 0.4 },
      ],
      threshold: 0.4,
      includeMatches: true,
      includeScore: true,
      minMatchCharLength: 2,
      ignoreLocation: true,
    });
  } catch {
    searchIndex = [];
    fuse = null;
  }
  searchLoading = false;
}

// --- Search UI ---

function openSearch(): void {
  if (!fuse) return;
  const overlay = $('#search-overlay');
  const input = $('#search-input') as HTMLInputElement;
  overlay.style.display = '';
  input.value = '';
  $('#search-results').innerHTML = '';
  selectedResultIndex = -1;
  setTimeout(() => input.focus(), 50);
}

function closeSearch(): void {
  $('#search-overlay').style.display = 'none';
  ($('#search-input') as HTMLInputElement).value = '';
  $('#search-results').innerHTML = '';
  selectedResultIndex = -1;
}

function doSearch(query: string): void {
  if (!fuse || !query.trim()) {
    $('#search-results').innerHTML = '';
    selectedResultIndex = -1;
    return;
  }
  const results = fuse.search(query);

  const boosted = results.map((r: FuseResult) => {
    const typeBoost =
      r.item.type === 'heading' ? 0.7 : r.item.type === 'yaml' ? 0.85 : r.item.type === 'code' ? 0.9 : 1;
    return { ...r, adjustedScore: (r.score ?? 0) * typeBoost };
  });
  boosted.sort((a, b) => a.adjustedScore - b.adjustedScore);

  const limited = boosted.slice(0, 30);
  const el = $('#search-results');

  if (limited.length === 0) {
    el.innerHTML = '';
    selectedResultIndex = -1;
    return;
  }

  el.innerHTML = limited
    .map((r, i) => {
      const item = r.item;
      const highlights = getHighlights(item, query);
      return `<div class="search-result${i === 0 ? ' selected' : ''}" data-file="${esc(item.file)}" data-index="${i}">
        <div class="search-result-file">
          <span>${esc(item.file)}</span>
        </div>
        ${highlights.heading ? `<div class="search-result-heading">${highlights.heading}</div>` : ''}
        <div class="search-result-context"><span class="search-result-type ${item.type}">${item.type}</span> ${highlights.context}</div>
      </div>`;
    })
    .join('');

  selectedResultIndex = 0;
  el.querySelectorAll('.search-result').forEach((r, i) => {
    const el = r as HTMLElement;
    el.onclick = () => {
      closeSearch();
      openFile(el.dataset.file ?? '');
    };
    el.onmouseenter = () => {
      selectedResultIndex = i;
      updateSelection();
    };
  });
}

function getHighlights(item: SearchIndexEntry, query: string): HighlightResult {
  const heading = item.heading ? highlightText(item.heading, query) : '';
  const context = highlightText(item.context, query);
  return { heading, context };
}

function highlightText(text: string, query: string): string {
  if (!text) return '';
  const safe = esc(text);
  const words = query
    .trim()
    .split(/\s+/)
    .filter((w) => w.length >= 2);
  if (words.length === 0) return safe;
  const re = new RegExp(`(${words.map(escapeRegex).join('|')})`, 'gi');
  return safe.replace(re, '<mark>$1</mark>');
}

function updateSelection(): void {
  $$('.search-result').forEach((el, i) => {
    el.classList.toggle('selected', i === selectedResultIndex);
  });
  const sel = $(`.search-result[data-index="${selectedResultIndex}"]`);
  if (sel) sel.scrollIntoView({ block: 'nearest' });
}

// --- Keyboard shortcuts ---

document.addEventListener('keydown', (e: KeyboardEvent) => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault();
    if ($('#search-overlay').style.display === 'none') openSearch();
    else closeSearch();
  }
  if (e.key === 'Escape') {
    if ($('#folder-dialog').style.display !== 'none') hideFolderDialog();
    else if ($('#search-overlay').style.display !== 'none') closeSearch();
  }
});

document.addEventListener('input', (e: Event) => {
  const target = e.target as HTMLInputElement;
  if (target === $('#search-input')) {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => doSearch(target.value), 50);
  }
});

document.addEventListener('keydown', (e: KeyboardEvent) => {
  if ($('#search-overlay').style.display === 'none') return;
  if (e.target !== $('#search-input')) return;
  const total = $$('.search-result').length;
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    selectedResultIndex = (selectedResultIndex + 1) % total;
    updateSelection();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    selectedResultIndex = (selectedResultIndex - 1 + total) % total;
    updateSelection();
  } else if (e.key === 'Enter') {
    e.preventDefault();
    const sel = $(`.search-result[data-index="${selectedResultIndex}"]`);
    if (sel) {
      closeSearch();
      openFile(sel.dataset.file ?? '');
    }
  }
});

$('#search-overlay').addEventListener('click', (e: Event) => {
  if (e.target === $('#search-overlay')) closeSearch();
});

// --- Event bindings ---

$('#homeBtn').addEventListener('click', goHome);
$('#openFolderBtn').addEventListener('click', showFolderDialog);
$('#folder-cancel').addEventListener('click', hideFolderDialog);
$('#folder-go').addEventListener('click', () =>
  setFolder(($('#folder-input') as HTMLInputElement).value),
);
$('#folder-home').addEventListener('click', async () => {
  const res = await fetch('/api/home');
  const data = await res.json();
  browseTo(data.path);
});
$('#folder-open').addEventListener('click', () => {
  if (browsePath) setFolder(browsePath);
});
$('#folder-input').addEventListener('keydown', (e: KeyboardEvent) => {
  if (e.key === 'Enter') browseTo(($('#folder-input') as HTMLInputElement).value);
});
$('#folder-dialog').addEventListener('click', (e: Event) => {
  if (e.target === $('#folder-dialog')) hideFolderDialog();
});

// --- Utilities ---

function esc(s: string): string {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// --- Start ---

init();
