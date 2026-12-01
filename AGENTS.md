# AGENTS.md

Shared instructions for agents working in this repository.

## Tech Stack & Architecture

This is a personal blog and portfolio site built with:
- **Astro 7** - Static site generator with content collections
- **TailwindCSS 4** - Utility-first CSS framework
- **TypeScript** - Type-safe JavaScript
- **Netlify** - Hosting
- **Biome** - Linting and formatting
- **pnpm** - Package manager (the only lockfile; do not add `package-lock.json`)

Requires Node 22.23.4+ (pinned in `.node-version`).

Tailwind 4 is configured in CSS. The theme, plugins, and the `dark` variant live in
`src/assets/css/main.css` via `@theme`, `@plugin`, and `@custom-variant`. Dark
mode keys off a `.dark` class on `<html>`. Keep the custom variant so Tailwind's
`dark:` utilities follow that class.

Astro's `fonts` config emits `--font-sans-family` and `--font-mono-family`.
Keep those names distinct from Tailwind's theme keys. The `@theme` block uses
the Astro variables to define `--font-sans` and `--font-mono`.

Markdown uses **Sätteri**, Astro's native pipeline. To use a remark or rehype
plugin, switch Markdown processors by installing
`@astrojs/markdown-remark` and setting `markdown.processor`.

## Development Commands

```bash
# Start development server
pnpm dev

# Build for production (includes type checking)
pnpm build

# Preview production build
pnpm preview

# Check code and apply Biome fixes, including unsafe fixes
pnpm check
```

## Project Structure

- `src/content/` - Content collections (posts and podcasts)
- `src/pages/` - Astro pages with dynamic routing
- `src/layouts/` - Reusable page layouts
- `src/components/` - Astro components
- `src/collections/` - Site data for experiences, projects, and navigation

## Content System

The site uses Astro's content collections with two main types:

1. **Posts** (`src/content/post/`) - Blog posts in Markdown with frontmatter
2. **Podcasts** (`src/content/podcast/`) - Podcast appearances with links

Content schema is defined in `src/content.config.js` using Zod validation.

## Key Features

- Dark mode support with localStorage persistence
- Responsive design with TailwindCSS
- To enable the table of contents, set `toc: true` in a post's frontmatter.
  `src/components/table-of-contents.astro` builds it from the headings returned
  by `render()`
- SEO-friendly with proper meta tags

## Herdr

The primary agent environment is the standalone Herdr app (`herdr-app`), with
`hc` for terminal and agent control. The `herdr` CLI belongs to the separate
TUI. Before using Herdr, run `hc --skill` to read the current skill for the
installed CLI.

## Work Tracking

The project's Fizzy board is configured in `.fizzy.yaml`. For Fizzy tasks, use the
[Fizzy skill](.agents/skills/fizzy/SKILL.md). Store credentials through
`fizzy auth login` and keep the project config free of tokens.

## Writing Style Guidelines

When creating content, follow the [writing style guide](.cursor/rules/writing-style.mdc).

- Pragmatic and candid approach
- Direct, conversational language
- Personal experience and practical insights
- Clear structure with headings and bullet points
- Code examples where relevant
