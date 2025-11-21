import { useEffect, useState, FormEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "../ui/Button";
import { updateTache, type UpdateTachePayload } from "../../api/taches";
import { fetchStatuts, fetchCategories } from "../../api/meta";
import type { Statut } from "../../types/statut";
import type { Categorie } from "../../types/categorie";
import type { Tache } from "../../types/tache";

type Props = {
  tache: Tache;
  onUpdated?: () => void;
};

export const EditTacheDialog = ({ tache, onUpdated }: Props) => {
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const [titre, setTitre] = useState(tache.titre);
  const [description, setDescription] = useState(tache.description);
  const [dateEcheance, setDateEcheance] = useState<string>(
    tache.dateEcheance ?? ""
  );
  const [priorite, setPriorite] = useState<string>(tache.priorite ?? "");

  const [statuts, setStatuts] = useState<Statut[]>([]);
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [statutId, setStatutId] = useState<string>("");
  const [categorieId, setCategorieId] = useState<string>("");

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

        const foundStatut = s.find((st) => st.libelle === tache.statut);
        const foundCategorie = c.find((cat) => cat.libelle === tache.categorie);
        if (foundStatut) setStatutId(String(foundStatut.id));
        if (foundCategorie) setCategorieId(String(foundCategorie.id));
      } catch (e) {
        console.error(e);
        setError("Impossible de charger les statuts / catégories.");
      }
    };

    loadMeta();
  }, [open, tache.statut, tache.categorie]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSending(true);

    const payload: UpdateTachePayload = {
      titre,
      description,
      dateEcheance: dateEcheance || null,
      priorite: priorite || null,
      statut: statutId ? Number(statutId) : undefined,
      categorie: categorieId ? Number(categorieId) : undefined,
    };

    try {
      await updateTache(tache.id, payload);
      setOpen(false);
      onUpdated?.();
    } catch (err) {
      console.error(err);
      setError("Impossible de modifier la tâche.");
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button variant="secondary" size="sm">
          Modifier
        </Button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-6 shadow-lg">
          <Dialog.Title className="text-lg font-semibold mb-2">
            Modifier la tâche
          </Dialog.Title>

          <Dialog.Description className="text-sm text-slate-500 mb-4">
            Mets à jour les informations de la tâche.
          </Dialog.Description>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <label className="text-sm font-medium">Titre</label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium">Description</label>
              <textarea
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-sm font-medium">
                  Date d&apos;échéance
                </label>
                <input
                  type="date"
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
                  value={dateEcheance}
                  onChange={(e) => setDateEcheance(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium">Priorité</label>
                <input
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
                  placeholder="Ex : Haute / Moyenne / Basse"
                  value={priorite}
                  onChange={(e) => setPriorite(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-sm font-medium">Statut</label>
                <select
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
                  value={statutId}
                  onChange={(e) => setStatutId(e.target.value)}
                >
                  <option value="">(inchangé)</option>
                  {statuts.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.libelle}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium">Catégorie</label>
                <select
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
                  value={categorieId}
                  onChange={(e) => setCategorieId(e.target.value)}
                >
                  <option value="">(inchangé)</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.libelle}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="mt-4 flex justify-end gap-2">
              <Dialog.Close asChild>
                <Button variant="secondary" type="button">
                  Annuler
                </Button>
              </Dialog.Close>

              <Button type="submit" disabled={sending}>
                {sending ? "Enregistrement..." : "Enregistrer"}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
