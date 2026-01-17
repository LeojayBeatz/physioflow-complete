import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useRoute } from "wouter";
import { supabase } from "@/lib/supabaseClient";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, ArrowLeft, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Exercise {
  id: string;
  title: string;
  category: string;
}

interface RoutineExercise {
  exerciseId: string;
  title: string;
  sets: number;
  reps: number;
}

interface Patient {
  id: string;
  full_name: string;
}

/**
 * Patient Detail Page - Medical Minimalism
 * Show patient info, create routines, manage exercises
 */
export default function PatientDetail() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/patients/:id");
  const patientId = params?.id;

  const [therapistId, setTherapistId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [routines, setRoutines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Routine form state
  const [routineTitle, setRoutineTitle] = useState("");
  const [selectedExercises, setSelectedExercises] = useState<RoutineExercise[]>([]);

  // Initialize
  useEffect(() => {
    const initializePatientDetail = async () => {
      try {
        // Get current user
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          setLocation("/login");
          return;
        }

        setTherapistId(user.id);
        setUserEmail(user.email || "");

        if (!patientId) {
          setLocation("/dashboard");
          return;
        }

        // Fetch patient details
        const { data: patientData, error: patientError } = await supabase
          .from("profiles")
          .select("id, full_name")
          .eq("id", patientId)
          .single();

        if (patientError) throw patientError;
        setPatient(patientData);

        // Verify therapist-patient relationship
        const { data: relationship, error: relError } = await supabase
          .from("relationships")
          .select("id")
          .eq("therapist_id", user.id)
          .eq("patient_id", patientId)
          .single();

        if (relError || !relationship) {
          toast.error("Você não tem acesso a este paciente");
          setLocation("/dashboard");
          return;
        }

        // Fetch available exercises
        const { data: exercisesData, error: exercisesError } = await supabase
          .from("exercises")
          .select("id, title, category")
          .or(`owner_id.is.null,owner_id.eq.${user.id}`);

        if (exercisesError) throw exercisesError;
        setExercises(exercisesData || []);

        // Fetch patient's routines
        const { data: routinesData, error: routinesError } = await supabase
          .from("routines")
          .select("*")
          .eq("patient_id", patientId)
          .eq("therapist_id", user.id);

        if (routinesError) throw routinesError;
        setRoutines(routinesData || []);
      } catch (error) {
        console.error("Error initializing patient detail:", error);
        toast.error("Erro ao carregar detalhes do paciente");
      } finally {
        setLoading(false);
      }
    };

    initializePatientDetail();
  }, [patientId, setLocation]);

  const handleAddExerciseToRoutine = (exerciseId: string, title: string) => {
    if (selectedExercises.find((ex) => ex.exerciseId === exerciseId)) {
      setSelectedExercises(
        selectedExercises.filter((ex) => ex.exerciseId !== exerciseId)
      );
    } else {
      setSelectedExercises([
        ...selectedExercises,
        { exerciseId, title, sets: 3, reps: 10 },
      ]);
    }
  };

  const handleCreateRoutine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!therapistId || !patientId) return;

    if (selectedExercises.length === 0) {
      toast.error("Selecione pelo menos um exercício");
      return;
    }

    setSubmitting(true);

    try {
      const { error } = await supabase.from("routines").insert({
        therapist_id: therapistId,
        patient_id: patientId,
        title: routineTitle,
        data_json: selectedExercises,
        active: true,
      });

      if (error) {
        toast.error(`Erro ao criar rotina: ${error.message}`);
      } else {
        toast.success("Rotina criada com sucesso!");
        setRoutineTitle("");
        setSelectedExercises([]);
        setDialogOpen(false);
        // Refresh routines
        window.location.reload();
      }
    } catch (error) {
      console.error("Error creating routine:", error);
      toast.error("Erro inesperado ao criar rotina");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout userEmail={userEmail || ""}>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  if (!patient) {
    return (
      <DashboardLayout userEmail={userEmail || ""}>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Paciente não encontrado</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userEmail={userEmail || ""}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setLocation("/dashboard")}
            className="text-primary hover:text-primary/80 transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {patient.full_name}
            </h1>
            <p className="text-muted-foreground mt-1">Detalhes do Paciente</p>
          </div>
        </div>

        {/* Patient Info Card */}
        <Card className="border border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Informações</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground">ID do Paciente</p>
              <p className="text-sm font-mono text-foreground">{patient.id}</p>
            </div>
          </CardContent>
        </Card>

        {/* Routines Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground">Rotinas Prescritas</h2>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="w-4 h-4 mr-2" />
                  Nova Rotina
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Criar Nova Rotina</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateRoutine} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="routine-title" className="text-sm font-medium">
                      Título da Rotina
                    </Label>
                    <Input
                      id="routine-title"
                      placeholder="ex: Reabilitação Pós-Cirúrgica"
                      value={routineTitle}
                      onChange={(e) => setRoutineTitle(e.target.value)}
                      disabled={submitting}
                      required
                    />
                  </div>

                  <div className="space-y-3">
                    <Label className="text-sm font-medium">Selecione Exercícios</Label>
                    <div className="space-y-2 max-h-96 overflow-y-auto border border-border rounded-md p-3">
                      {exercises.length > 0 ? (
                        exercises.map((exercise) => (
                          <div
                            key={exercise.id}
                            className="flex items-center gap-3 p-2 hover:bg-muted rounded-md transition-colors"
                          >
                            <Checkbox
                              id={`exercise-${exercise.id}`}
                              checked={selectedExercises.some(
                                (ex) => ex.exerciseId === exercise.id
                              )}
                              onCheckedChange={() =>
                                handleAddExerciseToRoutine(
                                  exercise.id,
                                  exercise.title
                                )
                              }
                            />
                            <label
                              htmlFor={`exercise-${exercise.id}`}
                              className="flex-1 cursor-pointer text-sm text-foreground"
                            >
                              <p className="font-medium">{exercise.title}</p>
                              <p className="text-xs text-muted-foreground">
                                {exercise.category}
                              </p>
                            </label>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          Nenhum exercício disponível
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Selected Exercises Summary */}
                  {selectedExercises.length > 0 && (
                    <div className="space-y-2 p-3 bg-muted rounded-md border border-border">
                      <p className="text-xs font-semibold text-foreground">
                        Exercícios Selecionados ({selectedExercises.length})
                      </p>
                      <div className="space-y-2">
                        {selectedExercises.map((ex) => (
                          <div key={ex.exerciseId} className="flex items-center justify-between text-sm">
                            <span className="text-foreground">{ex.title}</span>
                            <span className="text-muted-foreground">
                              {ex.sets}x{ex.reps}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={submitting || selectedExercises.length === 0}
                    className="w-full bg-primary text-primary-foreground"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Criando...
                      </>
                    ) : (
                      "Criar Rotina"
                    )}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Routines List */}
          {routines.length > 0 ? (
            <div className="space-y-3">
              {routines.map((routine) => (
                <Card key={routine.id} className="border border-border shadow-sm">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base font-semibold text-foreground">
                          {routine.title}
                        </CardTitle>
                        <CardDescription className="text-xs mt-1">
                          {routine.data_json?.length || 0} exercícios
                        </CardDescription>
                      </div>
                      <Badge
                        className={
                          routine.active
                            ? "bg-accent text-accent-foreground"
                            : "bg-muted text-muted-foreground"
                        }
                      >
                        {routine.active ? "Ativa" : "Inativa"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {routine.data_json && routine.data_json.length > 0 && (
                      <div className="space-y-2">
                        {routine.data_json.map((ex: RoutineExercise, idx: number) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between text-sm p-2 bg-muted rounded-md"
                          >
                            <span className="text-foreground font-medium">
                              {ex.title}
                            </span>
                            <span className="text-muted-foreground">
                              {ex.sets}x{ex.reps}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border border-border shadow-sm">
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">
                  Nenhuma rotina prescrita ainda
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Clique em "Nova Rotina" para criar uma
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
