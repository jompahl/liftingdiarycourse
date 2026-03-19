import { db } from "@/db";
import { workouts, workoutExercises, exercises, sets } from "@/db/schema";
import { eq, and, gte, lt } from "drizzle-orm";

export async function getWorkoutsForDate(userId: string, date: string) {
  const start = new Date(date);
  const end = new Date(date);
  end.setDate(end.getDate() + 1);

  const rows = await db
    .select({
      workoutId: workouts.id,
      workoutName: workouts.name,
      workoutNotes: workouts.notes,
      workoutExerciseId: workoutExercises.id,
      exerciseOrder: workoutExercises.order,
      exerciseName: exercises.name,
      muscleGroup: exercises.muscleGroup,
      setId: sets.id,
      setOrder: sets.setOrder,
      reps: sets.reps,
      weight: sets.weight,
      rpe: sets.rpe,
    })
    .from(workouts)
    .leftJoin(workoutExercises, eq(workoutExercises.workoutId, workouts.id))
    .leftJoin(exercises, eq(exercises.id, workoutExercises.exerciseId))
    .leftJoin(sets, eq(sets.workoutExerciseId, workoutExercises.id))
    .where(
      and(
        eq(workouts.userId, userId),
        gte(workouts.performedAt, start),
        lt(workouts.performedAt, end)
      )
    )
    .orderBy(workouts.id, workoutExercises.order, sets.setOrder);

  const workoutMap = new Map<
    number,
    {
      id: number;
      name: string | null;
      notes: string | null;
      exercises: Map<
        number,
        {
          id: number;
          order: number;
          name: string | null;
          muscleGroup: string | null;
          sets: { id: number; order: number; reps: number; weight: string; rpe: string | null }[];
        }
      >;
    }
  >();

  for (const row of rows) {
    if (!workoutMap.has(row.workoutId)) {
      workoutMap.set(row.workoutId, {
        id: row.workoutId,
        name: row.workoutName,
        notes: row.workoutNotes,
        exercises: new Map(),
      });
    }
    const workout = workoutMap.get(row.workoutId)!;

    if (row.workoutExerciseId) {
      if (!workout.exercises.has(row.workoutExerciseId)) {
        workout.exercises.set(row.workoutExerciseId, {
          id: row.workoutExerciseId,
          order: row.exerciseOrder ?? 1,
          name: row.exerciseName ?? null,
          muscleGroup: row.muscleGroup ?? null,
          sets: [],
        });
      }
      const exercise = workout.exercises.get(row.workoutExerciseId)!;

      if (row.setId) {
        exercise.sets.push({
          id: row.setId,
          order: row.setOrder ?? 1,
          reps: row.reps ?? 0,
          weight: row.weight ?? "0",
          rpe: row.rpe ?? null,
        });
      }
    }
  }

  return Array.from(workoutMap.values()).map((w) => ({
    ...w,
    exercises: Array.from(w.exercises.values()),
  }));
}
