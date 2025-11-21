import { useEffect, useState, FormEvent } from "react";
import type { Tache } from "../types/tache";
import { fetchArchivedTaches, restoreTache } from "../api/taches";
import { Button } from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";

function tokenIsAdmin(token: string | null): boolean {
  if (!token) return false;

  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;

    const payloadBase64 = parts[1];
    const payloadJson = atob(payloadBase64);
    const payload = JSON.parse(payloadJson);

    const roles: string[] = payload.roles ?? [];
    return Array.isArray(roles) && roles.includes("ROLE_ADMIN");
  } catch (e) {
    console.error("Impossible de décoder le token :", e);
    return false;
  }
}

export const ArchivesPage = () => {
  const { token } = useAuth();
  const isAdmin = tokenIsAdmin(token);

  const [taches, setTaches] = useState<Tache[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  if (!isAdmin) {
    return (
      <div className="p-6">
        <h2 className="text-xl font-semibold text-slate-900">
          Archives
        </h2>
        <p className="mt-2 text-sm text-red-600">
          Accès réservé aux administrateurs.
        </p>
      </div>
    );
  }

  const loadArchives = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchArchivedTaches();
      setTaches(data);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger les tâches archivées");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadArchives();
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
  };

  const handleRestore = async (id: number) => {
    const ok = window.confirm("Restaurer cette tâche ?");
    if (!ok) return;

    try {
      await restoreTache(id);
      await loadArchives();
    } catch (err) {
      console.error(err);
      alert("Impossible de restaurer la tâche.");
    }
  };


  const filteredTaches = taches.filter((t) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      t.titre.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-slate-900">
          Tâches archivées
        </h2>

        <form
          onSubmit={handleSearch}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="Rechercher dans les archives..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 bg-white"
          />
        </form>
      </div>

      {loading && <p>Chargement des archives...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredTaches.map((tache) => (
          <div
            key={tache.id}
            className="rounded-lg border bg-white p-4 shadow-sm flex flex-col justify-between"
          >
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-slate-900">
                {tache.titre}
              </h3>
              <p className="text-sm text-slate-700 line-clamp-3">
                {tache.description}
              </p>

              <div className="mt-2 space-y-1 text-xs text-slate-600">
                <p>
                  <span className="font-semibold">Priorité :</span>{" "}
                  {tache.priorite ?? "—"}
                </p>
                <p>
                  <span className="font-semibold">Statut :</span>{" "}
                  {tache.statut ?? "—"}
                </p>
                <p>
                  <span className="font-semibold">Catégorie :</span>{" "}
                  {tache.categorie ?? "—"}
                </p>
                <p>
                  <span className="font-semibold">Échéance :</span>{" "}
                  {tache.dateEcheance
                    ? new Date(tache.dateEcheance).toLocaleDateString()
                    : "—"}
                </p>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <Button onClick={() => handleRestore(tache.id)}>
                Restaurer
              </Button>
            </div>
          </div>
        ))}

        {!loading && filteredTaches.length === 0 && (
          <p className="text-sm text-slate-500">
            Aucune tâche archivée ne correspond à votre recherche.
          </p>
        )}
      </div>
    </div>
  );
};
