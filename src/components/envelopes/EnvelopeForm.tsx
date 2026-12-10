"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { CurrencyInput } from "@/components/ui/currency-input";
import { formatCurrency } from "@/lib/currency";
import { useToast } from "@/hooks/use-toast";
import { create, get } from "@/app/_actions/envelope";
import { notifyDataChanged } from "@/lib/events";
import { Plus } from "phosphor-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BudgetType, Envelope } from "@prisma/client";
import { useEffect, useMemo, useState } from "react";

const FormSchema = z.object({
  name: z.string().min(2, {
    message: "O nome do envelope deve ter pelo menos 2 caracteres.",
  }),
  value: z.number().min(0, {
    message: "O valor deve ser um número positivo.",
  }),
  type: z.nativeEnum(BudgetType).refine((val) => !!val, {
    message: "Selecione um tipo de valor.",
  }),
  baseEnvelopeId: z.string().optional(),
});

interface EnvelopeFormProps {
  onSuccess: () => void;
  envelopes?: Envelope[];
}

export function EnvelopeForm({ onSuccess, envelopes }: EnvelopeFormProps) {
  const { toast } = useToast();
  const [internalEnvelopes, setInternalEnvelopes] = useState<Envelope[]>(
    envelopes || []
  );

  useEffect(() => {
    if (envelopes) {
      setInternalEnvelopes(envelopes);
    } else if (typeof get === "function") {
      try {
        const result = get();
        if (result && typeof result.then === "function") {
          result
            .then((data) => {
              if (data && Array.isArray(data)) setInternalEnvelopes(data);
            })
            .catch(() => {});
        }
      } catch {
        // Ignora erros de carregamento assíncrono em testes
      }
    }
  }, [envelopes]);

  // Filtrar apenas envelopes com valor fixo (MONETARY) e com valor maior que zero
  const fixedEnvelopes = useMemo(() => {
    return internalEnvelopes.filter(
      (env) => env.type === BudgetType.MONETARY && env.value > 0
    );
  }, [internalEnvelopes]);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: "",
      value: 0,
      type: BudgetType.MONETARY,
      baseEnvelopeId: "",
    },
  });

  const selectedType = form.watch("type");
  const selectedBaseEnvelopeId = form.watch("baseEnvelopeId");
  const currentValue = form.watch("value");

  const selectedBaseEnvelope = useMemo(() => {
    return fixedEnvelopes.find((env) => env.id === selectedBaseEnvelopeId);
  }, [fixedEnvelopes, selectedBaseEnvelopeId]);

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("value", String(data.value));
    formData.append("type", data.type);
    if (data.baseEnvelopeId) {
      formData.append("baseEnvelopeId", data.baseEnvelopeId);
    }

    try {
      await create(formData);

      toast({
        title: "Envelope adicionado",
        description: "O envelope foi criado com sucesso.",
      });

      form.reset();
      notifyDataChanged("envelopes");
      onSuccess();
    } catch (error) {
      toast({
        title: "Erro ao adicionar envelope",
        description:
          error instanceof Error
            ? error.message
            : "Ocorreu um erro inesperado.",
        variant: "destructive",
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome do envelope</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Supermercado" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Tipo de Valor</FormLabel>
                <Select
                  onValueChange={(val) => {
                    field.onChange(val);
                    if (val === BudgetType.MONETARY) {
                      form.setValue("baseEnvelopeId", "");
                    }
                  }}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="PERCENTAGE">Percentual (%)</SelectItem>
                    <SelectItem value="MONETARY">Valor Fixo (R$)</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="value"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Valor</FormLabel>
                <FormControl>
                  {selectedType === BudgetType.PERCENTAGE ? (
                    <Input
                      type="number"
                      placeholder="10"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  ) : (
                    <CurrencyInput
                      placeholder="R$ 0,00"
                      value={field.value}
                      onChange={(e) => {
                        const numeric =
                          parseInt(e.target.value.replace(/\D/g, ""), 10) || 0;
                        field.onChange(numeric);
                      }}
                    />
                  )}
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {selectedType === BudgetType.PERCENTAGE && (
          <div className="space-y-2">
            <FormField
              control={form.control}
              name="baseEnvelopeId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Envelope Base (Valor Fixo)</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value || ""}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o envelope base com valor fixo" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {fixedEnvelopes.length === 0 ? (
                        <SelectItem value="none" disabled>
                          Nenhum envelope de valor fixo disponível (com valor &gt; 0)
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
                  <FormMessage />
                </FormItem>
              )}
            />

            {selectedBaseEnvelope && currentValue > 0 && (
              <p className="text-xs text-muted-foreground bg-muted/40 p-2.5 rounded-md border">
                💡 Corresponde a aproximadamente{" "}
                <strong className="text-foreground font-semibold">
                  {formatCurrency((selectedBaseEnvelope.value * currentValue) / 100)}
                </strong>{" "}
                ({currentValue}% de {formatCurrency(selectedBaseEnvelope.value)} do envelope &quot;{selectedBaseEnvelope.name}&quot;).
              </p>
            )}
          </div>
        )}

        <Button
          type="submit"
          className="w-full"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? (
            "Adicionando..."
          ) : (
            <>
              <Plus className="mr-2 h-4 w-4" /> Adicionar Envelope
            </>
          )}
        </Button>
      </form>
    </Form>
  );
}
