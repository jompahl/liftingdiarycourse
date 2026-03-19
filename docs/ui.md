# UI Coding Standards

## Component Library

**Only shadcn/ui components may be used for UI elements in this project.**

- Do NOT create custom UI components (buttons, inputs, cards, tables, dialogs, etc.)
- Do NOT use raw HTML elements styled with Tailwind as standalone components
- Do NOT use any other component library (Radix primitives directly, Headless UI, etc.)
- Always install missing components via the shadcn CLI: `npx shadcn@latest add <component>`

All shadcn components live in `src/components/ui/` and must not be modified.

## Date Formatting

All date formatting must use **date-fns**.

Dates must be displayed in the following format: `do MMM yyyy`

Examples:
- 1st Sep 2025
- 2nd Aug 2026
- 3rd Oct 2024

```ts
import { format } from "date-fns";

format(date, "do MMM yyyy"); // "1st Sep 2025"
```
