import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { supabase } from "@/lib/supabaseClient";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Dumbbell, Globe, Lock } from "lucide-react";
import { toast } from "sonner";

interface Exercise {
  id: string;
  title: string;
  description: string;
  video_url: string;
  category: string;
  owner_id: string | null;
  isPublic: boolean;
}

/**
 * Exercises Page - Medical Minimalism
 * Library of exercises, public + custom, add new exercise form
 */
export default function Exercises() {
  const [, setLocation] = useLocation();
  const [therapistId, setTherapistId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    video_url: "",
    category: "general",
  });

  // Initialize and fetch exercises
  useEffect(() => {
    const initializeExercises = async () => {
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

        // Fetch public exercises + user's custom exercises
        const { data: exercisesData, error: exercisesError } = await supabase
          .from("exercises")
          .select("*")
          .or(`owner_id.is.null,owner_id.eq.${user.id}`);

        if (exercisesError) throw exercisesError;

        const formattedExercises = (exercisesData || []).map((ex) => ({
          ...ex,
          isPublic: ex.owner_id === null,
        }));

        setExercises(formattedExercises);
      } catch (error) {
        console.error("Error initializing exercises:", error);
        toast.error("Erro ao carregar exercícios");
      } finally {
        setLoading(false);
      }
    };

    initializeExercises();
  }, [setLocation]);

  const handleAddExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!therapistId) return;

    setSubmitting(true);

    try {
      const { error } = await supabase.from("exercises").insert({
        title: formData.title,
        description: formData.description,
        video_url: formData.video_url,
        category: formData.category,
        owner_id: therapistId,
      });

      if (error) {
        toast.error(`Erro ao adicionar exercício: ${error.message}`);
      } else {
        toast.success("Exercício adicionado com sucesso!");
        setFormData({ title: "", description: "", video_url: "", category: "general" });
        setDialogOpen(false);
        // Refresh exercises
        window.location.reload();
      }
    } catch (error) {
      console.error("Error adding exercise:", error);
      toast.error("Erro inesperado ao adicionar exercício");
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

  const publicExercises = exercises.filter((ex) => ex.isPublic);
  const customExercises = exercises.filter((ex) => !ex.isPublic);

  return (
    <DashboardLayout userEmail={userEmail || ""}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Biblioteca de Exercícios</h1>
            <p className="text-muted-foreground mt-1">
              Gerencie exercícios públicos e personalizados
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Plus className="w-4 h-4 mr-2" />
                Novo Exercício
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Adicionar Novo Exercício</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddExercise} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-sm font-medium">
                    Título
                  </Label>
                  <Input
                    id="title"
                    placeholder="ex: Flexão de Joelho"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    disabled={submitting}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="text-sm font-medium">
                    Descrição
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Descreva o exercício e instruções"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    disabled={submitting}
                    className="resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="video" className="text-sm font-medium">
                    URL do Vídeo
                  </Label>
                  <Input
                    id="video"
                    type="url"
                    placeholder="https://youtube.com/..."
                    value={formData.video_url}
                    onChange={(e) =>
                      setFormData({ ...formData, video_url: e.target.value })
                    }
                    disabled={submitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category" className="text-sm font-medium">
                    Categoria
                  </Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) =>
                      setFormData({ ...formData, category: value })
                    }
                  >
                    <SelectTrigger id="category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">Geral</SelectItem>
                      <SelectItem value="lower_body">Membros Inferiores</SelectItem>
                      <SelectItem value="upper_body">Membros Superiores</SelectItem>
                      <SelectItem value="core">Core</SelectItem>
                      <SelectItem value="flexibility">Flexibilidade</SelectItem>
                      <SelectItem value="balance">Equilíbrio</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-primary text-primary-foreground"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Adicionando...
                    </>
                  ) : (
                    "Adicionar Exercício"
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Public Exercises Section */}
        {publicExercises.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Globe className="w-5 h-5 text-primary" />
              Exercícios Públicos
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {publicExercises.map((exercise) => (
                <Card key={exercise.id} className="border border-border shadow-sm hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base font-semibold text-foreground">
                        {exercise.title}
                      </CardTitle>
                      <Badge className="bg-accent/20 text-accent-foreground border border-accent/30">
                        Público
                      </Badge>
                    </div>
                    <CardDescription className="text-xs">
                      {exercise.category}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {exercise.description}
                    </p>
                    {exercise.video_url && (
                      <a
                        href={exercise.video_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:text-primary/80 mt-2 inline-block"
                      >
                        Ver Vídeo →
                      </a>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Custom Exercises Section */}
        {customExercises.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary" />
              Meus Exercícios
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {customExercises.map((exercise) => (
                <Card key={exercise.id} className="border border-border shadow-sm hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base font-semibold text-foreground">
                        {exercise.title}
                      </CardTitle>
                      <Badge className="bg-primary/20 text-primary border border-primary/30">
                        Privado
                      </Badge>
                    </div>
                    <CardDescription className="text-xs">
                      {exercise.category}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {exercise.description}
                    </p>
                    {exercise.video_url && (
                      <a
                        href={exercise.video_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:text-primary/80 mt-2 inline-block"
                      >
                        Ver Vídeo →
                      </a>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {exercises.length === 0 && (
          <Card className="border border-border shadow-sm">
            <CardContent className="py-12 text-center">
              <Dumbbell className="w-12 h-12 text-muted mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">
                Nenhum exercício disponível
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Crie seu primeiro exercício personalizado
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
