import { useState, FormEvent, useEffect } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { createTache, type CreateTachePayload } from "../../api/taches";
import { Button } from "../ui/Button";
import { fetchStatuts, fetchCategories } from "../../api/meta";
import type { Statut } from "../../types/statut";
import type { Categorie } from "../../types/categorie";

type Props = {
  onCreated?: () => void;
};

export const NewTacheDialog = ({ onCreated }: Props) => {
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [dateEcheance, setDateEcheance] = useState<string>("");
  const [priorite, setPriorite] = useState<string>("");

  const [statuts, setStatuts] = useState<Statut[]>([]);
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [statut, setStatut] = useState<number | "">("");
  const [categorie, setCategorie] = useState<number | "">("");

  // Charger statuts / catégories quand le dialog s’ouvre
  useEffect(() => {
    if (!open) return;

    const loadMeta = async () => {
      try {
        const [s, c] = await Promise.all([
          fetchStatuts(),
          fetchCategories(),
        ]);

        setStatuts(s);
        setCategories(c);

        if (statut === "" && s.length > 0) setStatut(s[0].id);
        if (categorie === "" && c.length > 0) setCategorie(c[0].id);
      } catch (err) {
        console.error(err);
        setError("Impossible de charger les statuts et catégories.");
      }
    };

    loadMeta();
  }, [open]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSending(true);

    if (!statut || !categorie) {
      setError("Veuillez choisir un statut et une catégorie.");
      setSending(false);
      return;
    }

    const payload: CreateTachePayload = {
      titre,
      description,
      dateEcheance: dateEcheance || null,
      priorite: priorite || null,
      statut,     // 👈 LE NOM EXACT QUE TON BACKEND ATTEND
      categorie,  // 👈 LA CLÉ EXACTE QUE TON BACKEND ATTEND
    };

    try {
      await createTache(payload);

      // reset formulaire
      setTitre("");
      setDescription("");
      setDateEcheance("");
      setPriorite("");
      setStatut("");
      setCategorie("");

      setOpen(false);
      onCreated?.();
    } catch (err) {
      console.error(err);
      setError("Impossible de créer la tâche.");
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button>
          + Nouvelle tâche
        </Button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40" />

        <Dialog.Content className="fixed left-1/2 top-1/2 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-6 shadow-lg">
          <Dialog.Title className="text-lg font-semibold mb-2">
            Nouvelle tâche
          </Dialog.Title>

          <Dialog.Description className="text-sm text-slate-500 mb-4">
            Crée une nouvelle tâche dans DoItNow.
          </Dialog.Description>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <label className="text-sm font-medium">Titre</label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium">Description</label>
              <textarea
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-sm font-medium">Date d&apos;échéance</label>
                <input
                  type="date"
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  value={dateEcheance}
                  onChange={(e) => setDateEcheance(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium">Priorité</label>
                <input
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  placeholder="Ex : Haute / Moyenne / Basse"
                  value={priorite}
                  onChange={(e) => setPriorite(e.target.value)}
                />
              </div>
            </div>

            {/* Statut */}
            <div className="space-y-1">
              <label className="text-sm font-medium">Statut</label>
              <select
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
                value={statut}
                onChange={(e) => setStatut(Number(e.target.value))}
              >
                {statuts.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.libelle}
                  </option>
                ))}
              </select>
            </div>

            {/* Catégorie */}
            <div className="space-y-1">
              <label className="text-sm font-medium">Catégorie</label>
              <select
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
                value={categorie}
                onChange={(e) => setCategorie(Number(e.target.value))}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.libelle}
                  </option>
                ))}
              </select>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="mt-4 flex justify-end gap-2">
              <Dialog.Close asChild>
                <Button variant="secondary" type="button">
                  Annuler
                </Button>
              </Dialog.Close>

              <Button type="submit" disabled={sending}>
                {sending ? "Création..." : "Créer la tâche"}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
