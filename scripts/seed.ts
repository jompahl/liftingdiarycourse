import "dotenv/config";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { exercises, workouts, workoutExercises, sets } from "../src/db/schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle({ client: sql });

const USER_ID = "user_3BAFsJowRNd0CScCUEH6epQ6iOR";

async function seed() {
  // Insert exercises
  const [squat, benchPress, deadlift, overheadPress, barbellRow] = await db
    .insert(exercises)
    .values([
      { userId: null, name: "Squat", muscleGroup: "Legs" },
      { userId: null, name: "Bench Press", muscleGroup: "Chest" },
      { userId: null, name: "Deadlift", muscleGroup: "Back" },
      { userId: null, name: "Overhead Press", muscleGroup: "Shoulders" },
      { userId: null, name: "Barbell Row", muscleGroup: "Back" },
    ])
    .returning();

  // Workout 1 — today
  const today = new Date();
  const [workout1] = await db
    .insert(workouts)
    .values({
      userId: USER_ID,
      name: "Push Day",
      notes: "Felt strong today",
      performedAt: today,
    })
    .returning();

  const [we1, we2] = await db
    .insert(workoutExercises)
    .values([
      { workoutId: workout1.id, exerciseId: benchPress.id, order: 1 },
      { workoutId: workout1.id, exerciseId: overheadPress.id, order: 2 },
    ])
    .returning();

  await db.insert(sets).values([
    { workoutExerciseId: we1.id, setOrder: 1, reps: 8, weight: "80.00", rpe: "7.0" },
    { workoutExerciseId: we1.id, setOrder: 2, reps: 8, weight: "80.00", rpe: "7.5" },
    { workoutExerciseId: we1.id, setOrder: 3, reps: 7, weight: "80.00", rpe: "8.5" },
    { workoutExerciseId: we2.id, setOrder: 1, reps: 10, weight: "50.00", rpe: "6.0" },
    { workoutExerciseId: we2.id, setOrder: 2, reps: 10, weight: "50.00", rpe: "7.0" },
    { workoutExerciseId: we2.id, setOrder: 3, reps: 9, weight: "50.00", rpe: "8.0" },
  ]);

  // Workout 2 — yesterday
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const [workout2] = await db
    .insert(workouts)
    .values({
      userId: USER_ID,
      name: "Pull Day",
      notes: null,
      performedAt: yesterday,
    })
    .returning();

  const [we3, we4] = await db
    .insert(workoutExercises)
    .values([
      { workoutId: workout2.id, exerciseId: deadlift.id, order: 1 },
      { workoutId: workout2.id, exerciseId: barbellRow.id, order: 2 },
    ])
    .returning();

  await db.insert(sets).values([
    { workoutExerciseId: we3.id, setOrder: 1, reps: 5, weight: "140.00", rpe: "7.0" },
    { workoutExerciseId: we3.id, setOrder: 2, reps: 5, weight: "140.00", rpe: "8.0" },
    { workoutExerciseId: we3.id, setOrder: 3, reps: 4, weight: "140.00", rpe: "9.0" },
    { workoutExerciseId: we4.id, setOrder: 1, reps: 10, weight: "70.00", rpe: "6.5" },
    { workoutExerciseId: we4.id, setOrder: 2, reps: 10, weight: "70.00", rpe: "7.0" },
    { workoutExerciseId: we4.id, setOrder: 3, reps: 9, weight: "70.00", rpe: "8.0" },
  ]);

  // Workout 3 — two days ago
  const twoDaysAgo = new Date();
  twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
  const [workout3] = await db
    .insert(workouts)
    .values({
      userId: USER_ID,
      name: "Leg Day",
      notes: "Heavy squats",
      performedAt: twoDaysAgo,
    })
    .returning();

  const [we5] = await db
    .insert(workoutExercises)
    .values([{ workoutId: workout3.id, exerciseId: squat.id, order: 1 }])
    .returning();

  await db.insert(sets).values([
    { workoutExerciseId: we5.id, setOrder: 1, reps: 5, weight: "100.00", rpe: "7.0" },
    { workoutExerciseId: we5.id, setOrder: 2, reps: 5, weight: "100.00", rpe: "7.5" },
    { workoutExerciseId: we5.id, setOrder: 3, reps: 5, weight: "100.00", rpe: "8.0" },
    { workoutExerciseId: we5.id, setOrder: 4, reps: 4, weight: "100.00", rpe: "9.0" },
  ]);

  console.log("Seed complete.");
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
