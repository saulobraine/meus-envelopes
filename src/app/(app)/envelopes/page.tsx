"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Trash,
  PencilSimple,
  Plus,
  ArrowsDownUp,
  MagnifyingGlass,
  FolderSimple,
  EnvelopeSimple,
} from "phosphor-react";
import { useToast } from "@/hooks/use-toast";
import { Envelope } from "@prisma/client";
import { formatCurrency } from "@/lib/currency";
import { get, remove } from "@/app/_actions/envelope";
import { useEffect, useState, useCallback, useMemo, Suspense } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { AddEnvelopeDialog } from "@/components/envelopes/AddEnvelopeDialog";
import { EditEnvelopeDialog } from "@/components/envelopes/EditEnvelopeDialog";
import { EnvelopesSkeleton } from "@/components/ui/skeletons";
import { useRealtimeSync } from "@/hooks/use-realtime-sync";
import { notifyDataChanged } from "@/lib/events";

type EnvelopeWithBase = Envelope & {
  baseEnvelope?: {
    id: string;
    name: string;
    value: number;
    type: string;
  } | null;
};

type SortOption =
  | "name_asc"
  | "name_desc"
  | "value_desc"
  | "value_asc"
  | "type_monetary"
  | "type_percentage";

export default function EnvelopesPageWrapper() {
  return (
    <Suspense fallback={<EnvelopesSkeleton />}>
      <EnvelopesPageContent />
    </Suspense>
  );
}

function EnvelopesPageContent() {
  const { toast } = useToast();
  const [envelopes, setEnvelopes] = useState<EnvelopeWithBase[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingEnvelope, setEditingEnvelope] = useState<EnvelopeWithBase | null>(
    null
  );
  const [sortBy, setSortBy] = useState<SortOption>("name_asc");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchEnvelopes = useCallback(async () => {
    const fetchedEnvelopes = await get();
    setEnvelopes(fetchedEnvelopes as EnvelopeWithBase[]);
  }, []);

  useEffect(() => {
    fetchEnvelopes();
  }, [fetchEnvelopes]);

  // Sincronização em tempo real ao interagir com o app ou alternar abas
  useRealtimeSync(fetchEnvelopes, { eventTypes: ["envelopes", "all"] });

  const handleDeleteEnvelope = async (id: string) => {
    await remove(id);
    setEnvelopes(envelopes.filter((env) => env.id !== id));
    notifyDataChanged("envelopes");
    toast({
      title: "Envelope removido",
      description: "O envelope foi removido com sucesso.",
    });
  };

  const filteredAndSortedEnvelopes = useMemo(() => {
    let result = [...envelopes];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter((env) => env.name.toLowerCase().includes(term));
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case "name_asc":
          return a.name.localeCompare(b.name, "pt-BR");
        case "name_desc":
          return b.name.localeCompare(a.name, "pt-BR");
        case "value_desc":
          return b.value - a.value;
        case "value_asc":
          return a.value - b.value;
        case "type_monetary":
          if (a.type !== b.type) return a.type === "MONETARY" ? -1 : 1;
          return a.name.localeCompare(b.name, "pt-BR");
        case "type_percentage":
          if (a.type !== b.type) return a.type === "PERCENTAGE" ? -1 : 1;
          return a.name.localeCompare(b.name, "pt-BR");
        default:
          return 0;
      }
    });

    return result;
  }, [envelopes, sortBy, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Envelopes</h1>
          <p className="text-muted-foreground mt-2">
            Gerencie os envelopes das suas transações com valores ou percentuais
          </p>
        </div>
        <Button onClick={() => setIsAddOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Adicionar Envelope
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle>Seus Envelopes</CardTitle>
              <CardDescription>
                {envelopes.length === 1
                  ? "1 envelope cadastrado"
                  : `${envelopes.length} envelopes cadastrados`}
              </CardDescription>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative min-w-[200px]">
                <MagnifyingGlass className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar envelope..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 h-9"
                />
              </div>

              <div className="flex items-center gap-2">
                <ArrowsDownUp className="h-4 w-4 text-muted-foreground shrink-0 hidden sm:inline-block" />
                <Select
                  value={sortBy}
                  onValueChange={(val: SortOption) => setSortBy(val)}
                >
                  <SelectTrigger className="w-[180px] h-9">
                    <SelectValue placeholder="Ordenar por" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="name_asc">Nome (A - Z)</SelectItem>
                    <SelectItem value="name_desc">Nome (Z - A)</SelectItem>
                    <SelectItem value="value_desc">Maior Valor</SelectItem>
                    <SelectItem value="value_asc">Menor Valor</SelectItem>
                    <SelectItem value="type_monetary">
                      Valor Fixo primeiro
                    </SelectItem>
                    <SelectItem value="type_percentage">
                      Percentual primeiro
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredAndSortedEnvelopes.length === 0 ? (
            <div className="text-center py-12 border border-dashed rounded-2xl bg-muted/20">
              <FolderSimple className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
              <p className="text-muted-foreground font-medium">
                {searchTerm.trim()
                  ? "Nenhum envelope encontrado para a busca."
                  : "Nenhum envelope criado ainda."}
              </p>
              {!searchTerm.trim() && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAddOpen(true)}
                  className="mt-4"
                >
                  <Plus className="mr-2 h-4 w-4" /> Criar primeiro envelope
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAndSortedEnvelopes.map((envelope) => (
                <div
                  key={envelope.id}
                  className="group flex flex-col justify-between p-5 border rounded-2xl bg-primary/[0.04] border-primary/20 hover:bg-primary/[0.08] hover:border-primary/40 dark:bg-primary/[0.08] dark:border-primary/25 dark:hover:bg-primary/[0.14] dark:hover:border-primary/50 transition-all duration-200 shadow-xs hover:shadow-md"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary dark:bg-primary/20 shrink-0 group-hover:scale-105 transition-transform">
                          <EnvelopeSimple className="h-5 w-5" />
                        </div>
                        <h3
                          className="font-semibold text-base leading-tight truncate text-foreground"
                          title={envelope.name}
                        >
                          {envelope.name}
                        </h3>
                      </div>
                      <Badge
                        variant={
                          envelope.type === "PERCENTAGE"
                            ? "secondary"
                            : "outline"
                        }
                        className="shrink-0 text-xs font-normal bg-background/80 dark:bg-background/40 border-primary/20"
                      >
                        {envelope.type === "PERCENTAGE"
                          ? "Percentual"
                          : "Valor Fixo"}
                      </Badge>
                    </div>

                    <div className="pl-1">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-0.5">
                        {envelope.type === "PERCENTAGE"
                          ? envelope.baseEnvelope
                            ? `Alocação sobre ${envelope.baseEnvelope.name}`
                            : "Alocação"
                          : "Valor Planejado"}
                      </p>
                      <div className="flex items-baseline gap-2">
                        <p className="text-2xl font-bold tracking-tight text-foreground">
                          {envelope.type === "PERCENTAGE"
                            ? `${envelope.value}%`
                            : formatCurrency(envelope.value)}
                        </p>
                        {envelope.type === "PERCENTAGE" &&
                          envelope.baseEnvelope && (
                            <span className="text-xs text-muted-foreground font-medium">
                              (≈{" "}
                              {formatCurrency(
                                Math.round(
                                  (envelope.baseEnvelope.value *
                                    envelope.value) /
                                    100
                                )
                              )}
                              )
                            </span>
                          )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1 pt-3.5 border-t border-primary/15 dark:border-primary/20 mt-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditingEnvelope(envelope)}
                      title="Editar envelope"
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground hover:bg-primary/10"
                    >
                      <PencilSimple className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={!envelope.isDeletable}
                          title="Excluir envelope"
                          className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Você tem certeza absoluta?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            Essa ação não pode ser desfeita. Isso vai remover
                            permanentemente o envelope &quot;{envelope.name}
                            &quot;.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteEnvelope(envelope.id)}
                          >
                            Continuar
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AddEnvelopeDialog
        open={isAddOpen}
        onOpenChange={setIsAddOpen}
        onSuccess={fetchEnvelopes}
        envelopes={envelopes}
      />

      <EditEnvelopeDialog
        envelope={editingEnvelope}
        open={!!editingEnvelope}
        onOpenChange={(open) => !open && setEditingEnvelope(null)}
        onSuccess={fetchEnvelopes}
        envelopes={envelopes}
      />
    </div>
  );
}
