"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CurrencyInput } from "@/components/ui/currency-input";
import { formatCurrency } from "@/lib/currency";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { update } from "@/app/_actions/envelope/update";
import { notifyDataChanged } from "@/lib/events";
import { BudgetType, Envelope } from "@prisma/client";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "phosphor-react";

interface EditEnvelopeDialogProps {
  envelope: Envelope | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  envelopes?: Envelope[];
}

export function EditEnvelopeDialog({
  envelope,
  open,
  onOpenChange,
  onSuccess,
  envelopes = [],
}: EditEnvelopeDialogProps) {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [type, setType] = useState<BudgetType>(BudgetType.MONETARY);
  const [value, setValue] = useState<number>(0);
  const [baseEnvelopeId, setBaseEnvelopeId] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Preencher formulário ao abrir para um envelope
  useEffect(() => {
    if (envelope) {
      setName(envelope.name);
      setType(envelope.type);
      setValue(envelope.value);
      setBaseEnvelopeId((envelope as unknown as { baseEnvelopeId?: string | null }).baseEnvelopeId || "");
    }
  }, [envelope]);

  // Filtrar envelopes fixos (não zerados e excluindo o próprio envelope sendo editado)
  const fixedEnvelopes = useMemo(() => {
    return envelopes.filter(
      (env) =>
        env.id !== envelope?.id &&
        env.type === BudgetType.MONETARY &&
        env.value > 0
    );
  }, [envelopes, envelope]);

  const selectedBaseEnvelope = useMemo(() => {
    return fixedEnvelopes.find((env) => env.id === baseEnvelopeId);
  }, [fixedEnvelopes, baseEnvelopeId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!envelope) return;

    if (!name.trim()) {
      toast({
        title: "Nome obrigatório",
        description: "Por favor, informe o nome do envelope.",
        variant: "destructive",
      });
      return;
    }

    if (value < 0) {
      toast({
        title: "Valor inválido",
        description: "O valor deve ser positivo.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    const formData = new FormData();
    formData.append("name", name.trim());
    formData.append("value", String(value));
    formData.append("type", type);
    if (baseEnvelopeId) {
      formData.append("baseEnvelopeId", baseEnvelopeId);
    }

    try {
      await update(envelope.id, formData);

      toast({
        title: "Envelope atualizado",
        description: "As alterações foram salvas com sucesso.",
      });

      notifyDataChanged("envelopes");
      onOpenChange(false);
      onSuccess();
    } catch (error) {
      toast({
        title: "Erro ao atualizar envelope",
        description:
          error instanceof Error
            ? error.message
            : "Ocorreu um erro inesperado.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Editar Envelope</DialogTitle>
          <DialogDescription>
            Atualize as informações do envelope abaixo.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="edit-envelope-name">Nome do Envelope</Label>
            <Input
              id="edit-envelope-name"
              placeholder="Ex: Supermercado"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5">
                <Label htmlFor="edit-envelope-type">Tipo</Label>
                <TooltipProvider>
                  <Tooltip delayDuration={150}>
                    <TooltipTrigger asChild type="button">
                      <span className="inline-flex cursor-help text-muted-foreground hover:text-foreground">
                        <Info className="h-3.5 w-3.5" />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                      <p>O tipo do envelope não pode ser alterado após a criação.</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <Select value={type} disabled>
                <SelectTrigger
                  id="edit-envelope-type"
                  className="bg-muted cursor-not-allowed opacity-80"
                >
                  <SelectValue placeholder="Tipo de envelope" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PERCENTAGE">Percentual (%)</SelectItem>
                  <SelectItem value="MONETARY">Valor Fixo (R$)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-envelope-value">Valor</Label>
              {type === BudgetType.PERCENTAGE ? (
                <Input
                  id="edit-envelope-value"
                  type="number"
                  min="0"
                  step="any"
                  placeholder="10"
                  value={value}
                  onChange={(e) => setValue(Number(e.target.value))}
                  required
                />
              ) : (
                <CurrencyInput
                  id="edit-envelope-value"
                  placeholder="R$ 0,00"
                  value={value}
                  onChange={(e) => {
                    const numeric =
                      parseInt(e.target.value.replace(/\D/g, ""), 10) || 0;
                    setValue(numeric);
                  }}
                  required
                />
              )}
            </div>
          </div>

          {type === BudgetType.PERCENTAGE && (
            <div className="space-y-2 pt-1">
              <Label htmlFor="edit-base-envelope">
                Envelope Base (Valor Fixo)
              </Label>
              <Select
                value={baseEnvelopeId}
                onValueChange={setBaseEnvelopeId}
              >
                <SelectTrigger id="edit-base-envelope">
                  <SelectValue placeholder="Selecione o envelope base" />
                </SelectTrigger>
                <SelectContent>
                  {fixedEnvelopes.length === 0 ? (
                    <SelectItem value="none" disabled>
                      Nenhum outro envelope de valor fixo disponível
                    </SelectItem>
                  ) : (
                    fixedEnvelopes.map((env) => (
                      <SelectItem key={env.id} value={env.id}>
                        {env.name} ({formatCurrency(env.value)})
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>

              {selectedBaseEnvelope && value > 0 && (
                <p className="text-xs text-muted-foreground bg-muted/40 p-2.5 rounded-md border">
                  💡 Corresponde a aproximadamente{" "}
                  <strong className="text-foreground font-semibold">
                    {formatCurrency((selectedBaseEnvelope.value * value) / 100)}
                  </strong>{" "}
                  ({value}% de {formatCurrency(selectedBaseEnvelope.value)} do envelope &quot;{selectedBaseEnvelope.name}&quot;).
                </p>
              )}
            </div>
          )}

          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
