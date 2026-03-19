# Data Fetching

## Server Components Only

**ALL data fetching must be done exclusively via React Server Components.**

- Do NOT fetch data in client components (`"use client"`)
- Do NOT fetch data via route handlers (`/app/api/...`)
- Do NOT use `useEffect`, `fetch`, `SWR`, `React Query`, or any other client-side data fetching pattern
- The ONLY acceptable way to fetch data is in an `async` server component or a `async` function called from one

## Helper Functions in `/data`

All database queries must live in helper functions under the `/data` directory.

- Do NOT write database queries inline inside page or layout components
- Do NOT use raw SQL — always use Drizzle ORM
- Each helper function should be focused on a single responsibility

**Example structure:**

```
src/
  data/
    workouts.ts
    exercises.ts
```

**Example helper function:**

```ts
// src/data/workouts.ts
import { db } from "@/db";
import { workouts } from "@/db/schema";
import { eq, and, gte, lt } from "drizzle-orm";

export async function getWorkoutsForDate(userId: string, date: string) {
  const start = new Date(date);
  const end = new Date(date);
  end.setDate(end.getDate() + 1);

  return db
    .select()
    .from(workouts)
    .where(
      and(
        eq(workouts.userId, userId),
        gte(workouts.performedAt, start),
        lt(workouts.performedAt, end)
      )
    );
}
```

**Example usage in a server component:**

```ts
// src/app/dashboard/page.tsx
import { auth } from "@clerk/nextjs/server";
import { getWorkoutsForDate } from "@/data/workouts";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) return null;

  const workouts = await getWorkoutsForDate(userId, "2025-09-01");
  // ...
}
```

## User Data Isolation

**A logged-in user must ONLY ever be able to access their own data.**

This is a critical security requirement. Every helper function that queries user-owned data MUST:

1. Accept `userId` as a parameter
2. Always include `eq(table.userId, userId)` in the `where` clause
3. Never expose a query that returns data for all users or an arbitrary user

**Never do this:**

```ts
// ❌ WRONG — returns data for any userId passed in from outside
export async function getWorkout(workoutId: number) {
  return db.select().from(workouts).where(eq(workouts.id, workoutId));
}
```

**Always do this:**

```ts
// ✅ CORRECT — always scopes to the authenticated user
export async function getWorkout(userId: string, workoutId: number) {
  return db
    .select()
    .from(workouts)
    .where(and(eq(workouts.id, workoutId), eq(workouts.userId, userId)));
}
```

The `userId` passed to helper functions must always come from `auth()` (Clerk) in the server component — never from user input, URL params, or request bodies.
