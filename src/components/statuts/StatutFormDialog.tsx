import React, { useEffect, useState } from "react";
import { Dialog } from "../ui/Dialog";
import { TextField } from "../ui/TextField";
import { Button } from "../ui/Button";
import type { Statut } from "../../types/statut";

type StatutFormDialogProps = {
  trigger: React.ReactNode;
  title: string;
  initialValue?: Statut;
  onSubmit: (data: Omit<Statut, "id">, id?: number) => Promise<void>;
};

export const StatutFormDialog: React.FC<StatutFormDialogProps> = ({
  trigger,
  title,
  initialValue,
  onSubmit,
}) => {
  const [libelle, setLibelle] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (initialValue) {
      setLibelle(initialValue.libelle);
    } else {
      setLibelle("");
    }
  }, [initialValue, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit({ libelle }, initialValue?.id);
      setOpen(false);
    } catch (err) {
      console.error("Erreur lors de l'enregistrement du statut :", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      trigger={trigger}
      title={title}
      open={open}
      onOpenChange={setOpen}
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <TextField
          label="Libellé"
          name="libelle"
          value={libelle}
          onChange={(e) => setLibelle(e.target.value)}
        />

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setOpen(false)}
          >
            Annuler
          </Button>
          <Button type="submit" disabled={loading}>
            {initialValue ? "Enregistrer" : "Créer"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
