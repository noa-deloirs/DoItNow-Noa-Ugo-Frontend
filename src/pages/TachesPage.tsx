// src/pages/TachesPage.tsx

import { useEffect, useState } from "react";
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

  const [statutFilter, setStatutFilter] = useState<string>("");
  const [categorieFilter, setCategorieFilter] = useState<string>("");

  const loadTaches = async () => {
    setLoading(true);
    setError("");

    try {
      // recherche côté backend
      const data = await fetchTaches(search || undefined);
      setTaches(data);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger les tâches");
    } finally {
      setLoading(false);
    }
  };

  // chargement initial
  useEffect(() => {
    loadTaches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // recherche en temps réel
  useEffect(() => {
    loadTaches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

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

  // options de filtres à partir des tâches chargées
  const statutOptions = Array.from(
    new Set(taches.map((t) => t.statut).filter(Boolean))
  ) as string[];

  const categorieOptions = Array.from(
    new Set(taches.map((t) => t.categorie).filter(Boolean))
  ) as string[];

  // filtrage local par statut + catégorie
  const filteredTaches = taches.filter((t) => {
    const matchesStatut =
      !statutFilter || t.statut === statutFilter;

    const matchesCategorie =
      !categorieFilter || t.categorie === categorieFilter;

    return matchesStatut && matchesCategorie;
  });

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-slate-900">
          Mes Tâches
        </h2>

        <div className="flex items-center gap-2">
          {/* Recherche en temps réel */}
          <input
            type="text"
            placeholder="Rechercher une tâche..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500"
          />

          <NewTacheDialog onCreated={loadTaches} />
        </div>
      </div>

      {/* Filtres statut / catégorie */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={statutFilter}
          onChange={(e) => setStatutFilter(e.target.value)}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="">Tous les statuts</option>
          {statutOptions.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={categorieFilter}
          onChange={(e) => setCategorieFilter(e.target.value)}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="">Toutes les catégories</option>
          {categorieOptions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading && <p>Chargement des tâches...</p>}
      {error && <p className="text-red-600 text-sm">{error}</p>}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredTaches.map((tache) => (
          <TacheCard
            key={tache.id}
            tache={tache}
            onUpdated={loadTaches}
            onArchive={() => handleArchive(tache.id)}
          />
        ))}

        {!loading && filteredTaches.length === 0 && (
          <p className="text-sm text-slate-500">
            Aucune tâche trouvée.
          </p>
        )}
      </div>
    </div>
  );
};
