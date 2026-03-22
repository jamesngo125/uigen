# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

UIGen is an AI-powered React component generator with live preview. Users describe components in a chat interface, and an LLM (Claude via Vercel AI SDK) generates React code into a virtual file system, which is rendered live in an iframe preview.

## Commands

- `npm run setup` — Install deps, generate Prisma client, run migrations
- `npm run dev` — Start dev server with Turbopack (port 3000)
- `npm run dev:daemon` — Start dev server in background (logs to logs.txt)
- `npm run build` — Production build
- `npm run lint` — ESLint
- `npm run test` — Vitest (all tests)
- `npx vitest run src/path/to/test.ts` — Run a single test file
- `npm run db:reset` — Reset SQLite database

All `dev`/`build`/`start` scripts require `NODE_OPTIONS='--require ./node-compat.cjs'` (already configured in package.json) to fix Node.js 25+ SSR Web Storage compatibility.

## Architecture

### Core Data Flow

1. **Chat** (`ChatProvider` → `/api/chat` route) — User messages are sent to Claude via `@ai-sdk/anthropic` with `streamText()`. The LLM is given two tools: `str_replace_editor` and `file_manager`.
2. **Virtual File System** (`VirtualFileSystem` class in `src/lib/file-system.ts`) — All generated code lives in-memory, never written to disk. The VFS is serialized to JSON for API transport and Prisma persistence.
3. **Tool Execution** — LLM tool calls (`create`, `str_replace`, `insert`, `view` on `str_replace_editor`; `rename`, `delete` on `file_manager`) mutate the VFS both server-side (in the API route) and client-side (via `handleToolCall` in `FileSystemContext`). Tool schemas are defined in `src/lib/tools/str-replace.ts` and `src/lib/tools/file-manager.ts`.
4. **Live Preview** (`PreviewFrame`) — Files from the VFS are transformed with `@babel/standalone` (JSX/TS → JS), bundled into blob URLs with an import map, and rendered in a sandboxed iframe. Third-party imports resolve via `esm.sh`. Entry point is `/App.jsx` by convention. The full pipeline (`transformJSX`, `createImportMap`, `createPreviewHTML`) lives in `src/lib/transform/jsx-transformer.ts`. The preview iframe uses Tailwind CDN (`cdn.tailwindcss.com`), not the app's own Tailwind v4.

### Key Contexts (React)

- `FileSystemProvider` — Wraps `VirtualFileSystem`, provides CRUD + tool call handling, triggers re-renders via `refreshTrigger` counter
- `ChatProvider` — Wraps Vercel AI SDK's `useChat`, wires tool calls to FileSystemProvider

### Mock Provider

When `ANTHROPIC_API_KEY` is not set, `MockLanguageModel` in `src/lib/provider.ts` returns canned responses (counter/form/card components) so the app runs without an API key.

### LLM System Prompt

Defined in `src/lib/prompts/generation.tsx`. Key constraints for generated code:
- Must have a root `/App.jsx` with a default export
- Use Tailwind CSS for styling, not inline styles
- Use `@/` import alias for local files
- No HTML files — `/App.jsx` is the entry point

### Server Actions

Project CRUD (create, get, list) is handled via Next.js server actions in `src/actions/`. These are called from client components for project management operations.

### Auth & Persistence

- JWT auth via `jose` with HTTP-only cookies (7-day expiry)
- SQLite via Prisma — schema defined in `prisma/schema.prisma` (reference it for database structure)
- Anonymous users can use the app without auth; work is tracked client-side via `anon-work-tracker.ts`
- Authenticated users get projects auto-created and persisted (messages + VFS state)

### Routing

- `/` — Redirects authenticated users to their latest project; anonymous users get the editor without persistence
- `/[projectId]` — Project-specific editor page

## Code Style

- Use comments sparingly. Only comment complex code.

## Tech Stack

- Next.js 15 (App Router, Turbopack), React 19, TypeScript
- Tailwind CSS v4, shadcn/ui (new-york style, `@/components/ui/`)
- Prisma + SQLite, Vercel AI SDK (`ai` + `@ai-sdk/anthropic`)
- Vitest + jsdom + React Testing Library
- Path alias: `@/*` → `./src/*`
