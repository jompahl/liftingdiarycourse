import { auth } from "@clerk/nextjs/server";
import { format } from "date-fns";
import DatePicker from "./DatePicker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getWorkoutsForDate } from "@/data/workouts";

interface PageProps {
  searchParams: Promise<{ date?: string }>;
}

export default async function DashboardPage({ searchParams }: PageProps) {
  const { userId } = await auth();
  const params = await searchParams;

  const today = new Date().toISOString().split("T")[0];
  const selectedDate = params.date ?? today;

  const workoutList = userId
    ? await getWorkoutsForDate(userId, selectedDate)
    : [];

  const formattedDate = format(new Date(selectedDate), "do MMM yyyy");

  return (
    <main className="max-w-3xl mx-auto px-4 py-6 sm:py-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <DatePicker date={selectedDate} />
      </div>

      <p className="text-sm text-muted-foreground mb-6">{formattedDate}</p>

      {!userId ? (
        <p className="text-muted-foreground">Sign in to view your workouts.</p>
      ) : workoutList.length === 0 ? (
        <p className="text-muted-foreground">No workouts logged for this date.</p>
      ) : (
        <div className="space-y-6">
          {workoutList.map((workout) => (
            <Card key={workout.id}>
              <CardHeader>
                <CardTitle>{workout.name ?? "Untitled Workout"}</CardTitle>
                {workout.notes && (
                  <p className="text-sm text-muted-foreground">{workout.notes}</p>
                )}
              </CardHeader>
              <CardContent>
                {workout.exercises.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No exercises recorded.</p>
                ) : (
                  <div className="space-y-4">
                    {workout.exercises.map((exercise) => (
                      <div key={exercise.id}>
                        <div className="flex items-baseline gap-2 mb-2">
                          <span className="font-medium text-sm">
                            {exercise.name ?? "Unknown Exercise"}
                          </span>
                          {exercise.muscleGroup && (
                            <span className="text-xs text-muted-foreground">
                              {exercise.muscleGroup}
                            </span>
                          )}
                        </div>
                        {exercise.sets.length > 0 && (
                          <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead className="w-12">Set</TableHead>
                                  <TableHead className="w-16">Reps</TableHead>
                                  <TableHead className="w-24">Weight</TableHead>
                                  <TableHead className="w-16">RPE</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {exercise.sets.map((set) => (
                                  <TableRow key={set.id}>
                                    <TableCell>{set.order}</TableCell>
                                    <TableCell>{set.reps}</TableCell>
                                    <TableCell>{set.weight} kg</TableCell>
                                    <TableCell>{set.rpe ?? "—"}</TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
