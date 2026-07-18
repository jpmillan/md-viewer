---
name: frontend-ui-engineering
description: >
  Frontend UI engineering for the md-viewer project. Vanilla TypeScript,
  dark GitHub-style design system, CSS-in-file approach, WCAG 2.1 AA
  accessibility, and responsive design.
---

# Frontend UI Engineering

Build UI with vanilla TypeScript. No frameworks, no CSS modules, no build step.

## Overview

The client lives in `public/` — `app.js` for logic, `style.css` for styles,
`index.html` for structure. All UI is vanilla TypeScript with direct DOM
manipulation. The design system follows a dark GitHub aesthetic with specific
color tokens.

## When to Use

- Building or modifying any UI component
- Adding interactive features (search overlay, dialogs, navigation)
- Changing layout or responsive behavior
- Working on accessibility or keyboard navigation

## Design System

### Color Tokens

These are the established colors in `style.css`. Use them directly — no CSS
variables (project convention):

| Token | Hex | Usage |
|-------|-----|-------|
| Background (page) | `#0d1117` | `body` background |
| Background (sidebar) | `#161b22` | `nav`, modals |
| Background (elevated) | `#1c2128` | Hover states, selected items |
| Background (input) | `#21262d` | Buttons, inputs |
| Border | `#30363d` | All borders, dividers |
| Text (primary) | `#e6edf3` | Headings, content |
| Text (secondary) | `#c9d1d9` | File links, body text |
| Text (muted) | `#8b949e` | Labels, metadata |
| Text (faint) | `#484f58` | Placeholders, "no results" |
| Accent (blue) | `#58a6ff` | Links, active states, focus |
| Accent (green) | `#238636` | Primary buttons |
| Accent (green hover) | `#2ea043` | Primary button hover |
| Error | `#f85149` | Error messages |
| Accent (purple) | `#bc8cff` | YAML tags |

### Typography

```css
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
```

Sizes used: 11px (path labels), 12px (search context), 13px (file links,
buttons), 14px (search input), 15px (search input), 16px (nav title),
18px (empty state, modal title), 20px (h3), 24px (h2), 32px (h1).

### Spacing

Use multiples of 4px. Common values: 4px, 8px, 12px, 16px, 24px, 40px.

## Component Patterns

### Creating UI Elements

Use `document.createElement` for dynamic content. Build HTML strings only for
static templates with `innerHTML` (e.g. `renderTree`).

```ts
// For dynamic, interactive elements:
function createTagBadge(text: string): HTMLElement {
  const el = document.createElement('span');
  el.className = 'search-result-type';
  el.textContent = text;
  return el;
}

// For static templates (like renderTree):
function renderTree(nodes: TreeNode[]): string {
  return nodes.map(node =>
    node.type === 'folder'
      ? `<div class="folder">...</div>`
      : `<a class="file-link">${esc(node.name)}</a>`
  ).join('');
}
```

### Event Handling

Use event delegation on containers. Don't attach handlers to individual list
items that change.

```ts
// Good: delegate on container
$('#sidebar-content').addEventListener('click', (e) => {
  const link = (e.target as HTMLElement).closest('.file-link');
  if (link) openFile(link.getAttribute('data-file')!);
});

// Avoid: attaching to each item individually
$$('.file-link').forEach(el => {
  el.onclick = () => openFile(el.dataset.file); // breaks when list rebuilds
});
```

Exception: `bindTreeEvents()` currently attaches per-item. This works because
it's called after each `renderTree` rebuild — acceptable for small trees.

### Keyboard Navigation

All interactive elements must be keyboard-accessible:

- Arrow keys for list navigation (search results)
- Enter to select/activate
- Escape to close overlays
- Tab trap inside modals

```ts
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if ($('#folder-dialog').style.display !== 'none') hideFolderDialog();
    else if ($('#search-overlay').style.display !== 'none') closeSearch();
  }
});
```

## Accessibility (WCAG 2.1 AA)

### Required

- All images have `alt` text (or `alt=""` for decorative)
- Color contrast ratio ≥ 4.5:1 for text against background
  - `#e6edf3` on `#0d1117` = 13.3:1 ✓
  - `#8b949e` on `#0d1117` = 4.8:1 ✓
  - `#484f58` on `#0d1117` = 2.9:1 ✗ — only use for decorative text
- All interactive elements have visible focus indicators
- Modals trap focus and return focus on close
- Search results are navigable with arrow keys (already implemented)
- Form inputs have associated labels

### Focus Management

```css
/* Add when implementing focus styles */
:focus-visible {
  outline: 2px solid #58a6ff;
  outline-offset: -2px;
}
```

- When opening search overlay, focus the input
- When closing search overlay, return focus to the trigger element
- When opening folder dialog, focus the input and select text

### Screen Reader Support

- Use semantic HTML: `<nav>`, `<main>`, `<h1>`–`<h3>`, `<button>`
- Add `aria-label` to icon-only buttons
- Use `aria-live="polite"` for dynamic content updates (search results count)
- Mark decorative SVGs with `aria-hidden="true"`

```html
<button class="folder-btn" id="openFolderBtn" aria-label="Open folder">
  Open Folder
</button>
```

## Responsive Design

### Breakpoints

- Desktop: > 1024px (default, full layout)
- Tablet: 768px–1024px (narrower sidebar)
- Mobile: < 768px (sidebar hidden, toggle with button)

```css
@media (max-width: 768px) {
  nav {
    position: fixed;
    left: -280px;
    top: 0;
    bottom: 0;
    z-index: 50;
    transition: left 0.2s;
  }
  nav.open { left: 0; }
  main { padding: 16px; }
}
```

### Layout Rules

- Sidebar is fixed width (280px) on desktop, hidden on mobile
- Main content fills remaining space with `flex: 1`
- Max content width: 800px (`.prose` class)
- Modal widths: search = 580px, folder dialog = 440px — shrink on mobile
- All scrollable containers use `overflow-y: auto`

## File Structure

```
public/
  index.html    # Structure + CDN scripts (Fuse.js, highlight.js)
  app.js        # All client logic (single IIFE)
  style.css     # All styles (single file, no modules)
```

### Adding New Styles

Append to `style.css` under a clearly commented section:

```css
/* --- New Feature --- */
.new-feature { ... }
```

### Adding New Client Logic

Add to the appropriate section in `app.js`. Use the existing IIFE pattern.
If a section grows past ~50 lines, extract into a named function within the
same IIFE.

## Anti-Patterns

| Anti-Pattern | Why It's Wrong | Do This Instead |
|---|---|---|
| Adding React/Vue | Violates project constraint | Vanilla TS + DOM APIs |
| CSS modules / Tailwind | Violates single-file convention | Append to `style.css` |
| `innerHTML` with user input | XSS vulnerability | Use `esc()` or `createElement` |
| Global mutable state without structure | Hard to debug | Keep state in IIFE closure |
| Inline styles in HTML | Hard to maintain | Add classes to `style.css` |
| `setTimeout` for layout timing | Unreliable | Use `requestAnimationFrame` |

## Verification Checklist

- [ ] All new elements have proper semantic HTML
- [ ] Keyboard navigation works for new interactive elements
- [ ] Focus management correct for modals/overlays
- [ ] Colors use existing tokens (no new hex values without justification)
- [ ] Responsive at 768px and below
- [ ] `esc()` used for all dynamic HTML insertion
- [ ] No new CDN dependencies added without justification
- [ ] `bunx tsc --noEmit` passes (if using TypeScript files)
- [ ] Visual check: consistent with existing dark GitHub-style UI
