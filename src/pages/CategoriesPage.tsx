import { useEffect, useState } from "react";
import { Button } from "../components/ui/Button";
import { CategoryFormDialog } from "../components/categories/CategoryFormDialog";
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../api/categories";
import type { Categorie } from "../types/categorie";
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

export const CategoriesPage = () => {
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { token } = useAuth();
  const isAdmin = tokenIsAdmin(token);

  const loadCategories = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchCategories();
      setCategories(data);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger les catégories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleSubmit = async (
    data: Omit<Categorie, "id">,
    id?: number
  ) => {
    try {
      if (id) {
        const updated = await updateCategory(id, data);
        setCategories((prev) =>
          prev.map((c) => (c.id === updated.id ? updated : c))
        );
      } else {
        const created = await createCategory(data);
        setCategories((prev) => [...prev, created]);
      }
    } catch (err) {
      console.error(err);
      alert("Erreur lors de l’enregistrement de la catégorie");
    }
  };

  const handleDelete = async (id: number) => {
    const ok = window.confirm("Supprimer cette catégorie ?");
    if (!ok) return;

    try {
      await deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      console.error(err);
      alert("Impossible de supprimer la catégorie");
    }
  };

  return (
    <div className="p-6 space-y-4">

      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-slate-900">
          Catégories
        </h2>

        {isAdmin && (
          <CategoryFormDialog
            title="Nouvelle catégorie"
            onSubmit={handleSubmit}
            trigger={<Button>+ Nouvelle catégorie</Button>}
          />
        )}
      </div>

      {loading && <p>Chargement des catégories...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="overflow-hidden rounded-lg border bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left font-medium text-slate-700">
                Nom
              </th>
              <th className="px-4 py-2 text-left font-medium text-slate-700">
                Couleur
              </th>
              {isAdmin && <th className="px-4 py-2" />}
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat.id} className="border-t">
                <td className="px-4 py-2">{cat.libelle}</td>
                <td className="px-4 py-2">
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="h-4 w-4 rounded-full border"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="text-xs text-slate-500">
                      {cat.color}
                    </span>
                  </span>
                </td>

                {isAdmin && (
                  <td className="px-4 py-2 text-right space-x-2">
                    <CategoryFormDialog
                      title="Modifier la catégorie"
                      initialValue={cat}
                      onSubmit={handleSubmit}
                      trigger={
                        <Button variant="secondary">
                          Modifier
                        </Button>
                      }
                    />

                    <Button onClick={() => handleDelete(cat.id)}>
                      Supprimer
                    </Button>
                  </td>
                )}
              </tr>
            ))}

            {!loading && categories.length === 0 && (
              <tr>
                <td
                  colSpan={isAdmin ? 3 : 2}
                  className="px-4 py-4 text-center text-slate-500"
                >
                  Aucune catégorie pour le moment.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
