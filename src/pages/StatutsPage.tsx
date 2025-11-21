import { useEffect, useState } from "react";
import { Button } from "../components/ui/Button";
import { StatutFormDialog } from "../components/statuts/StatutFormDialog";
import {
  fetchStatuts,
  createStatut,
  updateStatut,
  deleteStatut,
} from "../api/statuts";
import type { Statut } from "../types/statut";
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

export const StatutsPage = () => {
  const [statuts, setStatuts] = useState<Statut[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { token } = useAuth();
  const isAdmin = tokenIsAdmin(token);

  const loadStatuts = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchStatuts();
      setStatuts(data);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger les statuts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatuts();
  }, []);

  const handleSubmit = async (data: Omit<Statut, "id">, id?: number) => {
    try {
      if (id) {
        const updated = await updateStatut(id, data);
        setStatuts((prev) =>
          prev.map((s) => (s.id === updated.id ? updated : s))
        );
      } else {
        const created = await createStatut(data);
        setStatuts((prev) => [...prev, created]);
      }
    } catch (err) {
      console.error(err);
      alert("Erreur lors de l’enregistrement du statut");
    }
  };

  const handleDelete = async (id: number) => {
    const ok = window.confirm("Supprimer ce statut ?");
    if (!ok) return;

    try {
      await deleteStatut(id);
      setStatuts((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      console.error(err);
      alert("Impossible de supprimer le statut");
    }
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-slate-900">Statuts</h2>

        {isAdmin && (
          <StatutFormDialog
            title="Nouveau statut"
            onSubmit={handleSubmit}
            trigger={<Button>+ Nouveau statut</Button>}
          />
        )}
      </div>

      {loading && <p>Chargement des statuts...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="w-full overflow-hidden rounded-lg border bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left font-medium text-slate-700">
                Libellé
              </th>
              {isAdmin && <th className="px-4 py-2" />}
            </tr>
          </thead>
          <tbody>
            {statuts.map((statut) => (
              <tr key={statut.id} className="border-t">
                <td className="px-4 py-2">{statut.libelle}</td>

                {isAdmin && (
                  <td className="px-4 py-2 text-right space-x-2">
                    <StatutFormDialog
                      title="Modifier le statut"
                      initialValue={statut}
                      onSubmit={handleSubmit}
                      trigger={
                        <Button variant="secondary">
                          Modifier
                        </Button>
                      }
                    />

                    <Button onClick={() => handleDelete(statut.id)}>
                      Supprimer
                    </Button>
                  </td>
                )}
              </tr>
            ))}

            {!loading && statuts.length === 0 && (
              <tr>
                <td
                  colSpan={isAdmin ? 2 : 1}
                  className="px-4 py-4 text-center text-slate-500"
                >
                  Aucun statut pour le moment.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
