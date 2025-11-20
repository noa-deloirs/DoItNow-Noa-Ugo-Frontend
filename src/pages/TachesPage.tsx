import { useEffect, useState, FormEvent } from "react";
import { fetchTaches, deleteTache } from "../api/taches";
import type { Tache } from "../types/tache";
import { TacheCard } from "../components/taches/TacheCard";
import { Button } from "../components/ui/Button";
import { NewTacheDialog } from "../components/taches/NewTacheDialog";

export const TachesPage = () => {
  const [taches, setTaches] = useState<Tache[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadTaches = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchTaches(search || undefined);
      setTaches(data);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger les tâches");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTaches();
  }, []);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    await loadTaches();
  };

  const handleArchive = async (id: number) => {
    const ok = window.confirm(
      "Supprimer cette tâche ? Elle sera archivée côté backend."
    );
    if (!ok) return;

    try {
      await deleteTache(id);
      await loadTaches();
    } catch (err) {
      console.error(err);
      alert("Impossible de supprimer / archiver la tâche.");
    }
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-slate-900">Mes Tâches</h2>

        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Rechercher une tâche..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500"
          />

          <Button type="submit" variant="secondary">
            Rechercher
          </Button>

          <NewTacheDialog onCreated={loadTaches} />
        </form>
      </div>

      {loading && <p>Chargement des tâches...</p>}
      {error && <p className="text-red-600 text-sm">{error}</p>}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {taches.map((tache) => (
          <TacheCard
            key={tache.id}
            tache={tache}
            onUpdated={loadTaches}
            onArchive={() => handleArchive(tache.id)}
          />
        ))}

        {!loading && taches.length === 0 && (
          <p className="text-sm text-slate-500">Aucune tâche trouvée.</p>
        )}
      </div>
    </div>
  );
};
