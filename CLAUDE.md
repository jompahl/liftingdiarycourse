# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run lint     # Run ESLint
```

## Stack

- Next.js 16 (App Router) with React 19
- TypeScript
- Tailwind CSS v4
- No test framework configured yet

## Documentation

**IMPORTANT:** Before generating any code, ALWAYS first check the `/docs` directory for relevant documentation files. All code must align with the guidelines, patterns, and decisions documented there.

## Architecture

This is a fresh Next.js App Router project. All routes live under `src/app/`. The root layout (`src/app/layout.tsx`) sets up Geist fonts and a full-height flex column body. Pages are server components by default.
