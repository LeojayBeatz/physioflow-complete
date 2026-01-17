import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { supabase } from "@/lib/supabaseClient";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Users, AlertCircle, Loader2, Plus, Heart } from "lucide-react";
import { toast } from "sonner";

interface Patient {
  id: string;
  full_name: string;
  email?: string;
}

interface Stats {
  totalPatients: number;
  alertCount: number;
}

/**
 * Dashboard Page - Medical Minimalism
 * Stats cards, patient list, invite modal
 */
export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [therapistId, setTherapistId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [stats, setStats] = useState<Stats>({ totalPatients: 0, alertCount: 0 });
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [patientEmail, setPatientEmail] = useState("");
  const [inviting, setInviting] = useState(false);

  // Initialize and fetch data
  useEffect(() => {
    const initializeDashboard = async () => {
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

        // Fetch therapist's patients
        const { data: relationships, error: relError } = await supabase
          .from("relationships")
          .select("patient_id")
          .eq("therapist_id", user.id)
          .eq("status", "active");

        if (relError) throw relError;

        const patientIds = relationships?.map((r) => r.patient_id) || [];

        if (patientIds.length > 0) {
          // Fetch patient profiles
          const { data: profiles, error: profileError } = await supabase
            .from("profiles")
            .select("id, full_name")
            .in("id", patientIds);

          if (profileError) throw profileError;
          setPatients(profiles || []);

          // Fetch pain alerts
          const { data: painLogs, error: painError } = await supabase
            .from("pain_logs")
            .select("id")
            .in("patient_id", patientIds)
            .gt("pain_level", 7);

          if (painError) throw painError;

          setStats({
            totalPatients: profiles?.length || 0,
            alertCount: painLogs?.length || 0,
          });
        } else {
          setStats({ totalPatients: 0, alertCount: 0 });
        }
      } catch (error) {
        console.error("Error initializing dashboard:", error);
        toast.error("Erro ao carregar dashboard");
      } finally {
        setLoading(false);
      }
    };

    initializeDashboard();
  }, [setLocation]);

  const handleInvitePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!therapistId) return;

    setInviting(true);

    try {
      // For now, we'll create a mock relationship
      // In production, you'd verify the patient exists first
      const { error } = await supabase.from("relationships").insert({
        therapist_id: therapistId,
        patient_id: patientEmail, // In real app, resolve email to patient ID
        status: "active",
      });

      if (error) {
        // If error is because patient doesn't exist, show helpful message
        if (error.message.includes("foreign key")) {
          toast.error("Paciente não encontrado. Verifique o ID.");
        } else {
          toast.error(`Erro ao convidar paciente: ${error.message}`);
        }
      } else {
        toast.success("Paciente convidado com sucesso!");
        setPatientEmail("");
        setInviteOpen(false);
        // Refresh patients list
        window.location.reload();
      }
    } catch (error) {
      console.error("Error inviting patient:", error);
      toast.error("Erro inesperado ao convidar paciente");
    } finally {
      setInviting(false);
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

  return (
    <DashboardLayout userEmail={userEmail || ""}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Bem-vindo de volta, Fisioterapeuta
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Total Patients Card */}
          <Card className="border border-border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                Total de Pacientes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {stats.totalPatients}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Pacientes ativos vinculados
              </p>
            </CardContent>
          </Card>

          {/* Alerts Card */}
          <Card className="border border-border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-secondary" />
                Alertas de Dor
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-secondary">
                {stats.alertCount}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Pacientes com dor &gt; 7
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Patients Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground">Meus Pacientes</h2>
            <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="w-4 h-4 mr-2" />
                  Convidar Paciente
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Convidar Novo Paciente</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleInvitePatient} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="patient-id">ID do Paciente</Label>
                    <Input
                      id="patient-id"
                      placeholder="Cole o UUID do paciente"
                      value={patientEmail}
                      onChange={(e) => setPatientEmail(e.target.value)}
                      disabled={inviting}
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      Solicite o ID do paciente ou email registrado
                    </p>
                  </div>
                  <Button
                    type="submit"
                    disabled={inviting}
                    className="w-full bg-primary text-primary-foreground"
                  >
                    {inviting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Convidando...
                      </>
                    ) : (
                      "Convidar"
                    )}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Patients Table */}
          {patients.length > 0 ? (
            <Card className="border border-border shadow-sm">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border">
                    <TableHead className="text-foreground font-semibold">
                      Nome
                    </TableHead>
                    <TableHead className="text-foreground font-semibold">
                      Status
                    </TableHead>
                    <TableHead className="text-foreground font-semibold text-right">
                      Ações
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {patients.map((patient) => (
                    <TableRow key={patient.id} className="border-b border-border hover:bg-muted/50">
                      <TableCell className="text-foreground font-medium">
                        {patient.full_name}
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-accent text-accent-foreground">
                          Ativo
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <a
                          href={`/patients/${patient.id}`}
                          className="text-primary hover:text-primary/80 text-sm font-medium transition-colors"
                        >
                          Ver Detalhes
                        </a>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          ) : (
            <Card className="border border-border shadow-sm">
              <CardContent className="py-12 text-center">
                <Heart className="w-12 h-12 text-muted mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">
                  Nenhum paciente vinculado ainda
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Clique em "Convidar Paciente" para começar
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
