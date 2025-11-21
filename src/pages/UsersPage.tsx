import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/Button";
import { UserFormDialog } from "../components/users/UserFormDialog";
import { fetchUsers, createUser } from "../api/users";
import type { User } from "../types/user";
import type { CreateUserPayload } from "../api/users";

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
  } catch {
    return false;
  }
}

export const UsersPage = () => {
  const { token } = useAuth();
  const isAdmin = tokenIsAdmin(token);

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isAdmin) {
    return (
      <div className="p-6 space-y-2">
        <h2 className="text-xl font-semibold text-slate-900">
          Utilisateurs
        </h2>
        <p className="text-sm text-red-600">
          Accès réservé aux administrateurs.
        </p>
      </div>
    );
  }

  const loadUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchUsers();
      setUsers(data);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger les utilisateurs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreate = async (payload: CreateUserPayload) => {
    await createUser(payload);
    await loadUsers();
  };

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-slate-900">
          Utilisateurs
        </h2>

        <UserFormDialog
          title="Nouvel utilisateur"
          onSubmit={handleCreate}
          trigger={<Button>+ Nouvel utilisateur</Button>}
        />
      </div>

      {loading && <p>Chargement des utilisateurs...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="overflow-hidden rounded-lg border bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left font-medium text-slate-700">
                Pseudo
              </th>
              <th className="px-4 py-2 text-left font-medium text-slate-700">
                Email
              </th>
              <th className="px-4 py-2 text-left font-medium text-slate-700">
                Rôles
              </th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="px-4 py-2">{u.pseudo}</td>
                <td className="px-4 py-2">{u.email}</td>
                <td className="px-4 py-2">
                  {Array.isArray(u.roles)
                    ? u.roles.join(", ")
                    : "—"}
                </td>
              </tr>
            ))}

            {!loading && users.length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="px-4 py-4 text-center text-slate-500"
                >
                  Aucun utilisateur pour le moment.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
