import React, { useEffect, useState } from "react";
import { Dialog } from "../ui/Dialog";
import { TextField } from "../ui/TextField";
import { Button } from "../ui/Button";
import type { Categorie } from "../../types/categorie";

type CategoryFormDialogProps = {
  trigger: React.ReactNode;
  title: string;
  initialValue?: Categorie;
  onSubmit: (data: Omit<Categorie, "id">, id?: number) => Promise<void>;
};

export const CategoryFormDialog: React.FC<CategoryFormDialogProps> = ({
  trigger,
  title,
  initialValue,
  onSubmit,
}) => {
  const [libelle, setLibelle] = useState("");
  const [color, setColor] = useState("#22c55e");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (initialValue) {
      setLibelle(initialValue.libelle);
      setColor(initialValue.color);
    } else {
      setLibelle("");
      setColor("#22c55e");
    }
  }, [initialValue, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit({ libelle, color }, initialValue?.id);
      setOpen(false);
    } catch (err) {
      console.error("Erreur lors de l'enregistrement de la catégorie :", err);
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
          label="Nom"
          name="libelle"
          value={libelle}
          onChange={(e) => setLibelle(e.target.value)}
        />

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">
            Couleur
          </label>
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-8 w-12 rounded border "
          />
          <span className="text-xs text-gray-500">{color}</span>
        </div>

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
