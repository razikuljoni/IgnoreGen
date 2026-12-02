# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- **Development**: `npm run dev` (runs Next.js dev server on port 3000)
- **Build**: `npm run build` (production build)
- **Start**: `npm run start` (run production server)
- **Lint**: `npm run lint` (ESLint check)
- **Release**: `npm run release` / `npm run release:patch` / `npm run release:minor` / `npm run release:major`

## Architecture & Core Structure

IgnoreGen is a Next.js 15 (App Router) application for generating and fetching customizable `.gitignore` files with Gemini AI stack detection and compact URL token compression.

- **`app/`**: Next.js App Router structure.
  - `page.tsx`: Main interactive UI combining stack selector, live preview, preset manager, and AI assistant drawer.
  - `api/generate/`: Main API route supporting query params (`templates`, `comments`, `sort`, `dedupe`, `customRules`, compact tokens `s`/`c`).
  - `api/g/[...slug]/`: Short human-readable alias route (e.g. `/api/g/node,ts,docker`).
  - `api/gemini/analyze/`: AI stack assistant route using `@google/generative-ai` to detect stacks from text or package descriptions.
- **`data/`**: Contains `templates.ts` with 120+ structured `.gitignore` template categories and definitions.
- **`lib/`**:
  - `generator.ts`: Core engine for merging, sorting, deduplicating, and formatting gitignore rules.
  - `short-url.ts`: Bitmask compression/decompression for stateless compact URL sharing tokens (`s` / `c`).
  - `storage.ts`: LocalStorage management for saved presets and custom rules.
- **`components/`**: Modular UI components (`StackSelector`, `GitignorePreview`, `AiAssistantDrawer`, `PresetManagerModal`, `DocsModal`, `ShortcutsModal`, `Navbar`, etc.).
- **`scripts/`**: Automation scripts including release management (`release.mjs`).
