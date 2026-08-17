"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { EnvelopeForm } from "./EnvelopeForm";
import { Envelope } from "@prisma/client";

interface AddEnvelopeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  envelopes?: Envelope[];
  trigger?: React.ReactNode;
}

export function AddEnvelopeDialog({
  open,
  onOpenChange,
  onSuccess,
  envelopes,
  trigger,
}: AddEnvelopeDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Adicionar Envelope</DialogTitle>
          <DialogDescription>
            Crie um novo envelope com valor fixo ou percentual
          </DialogDescription>
        </DialogHeader>
        <EnvelopeForm
          onSuccess={() => {
            onOpenChange(false);
            onSuccess();
          }}
          envelopes={envelopes}
        />
      </DialogContent>
    </Dialog>
  );
}
