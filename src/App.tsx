import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { LoginPage } from "./pages/LoginPage";
import { TachesPage } from "./pages/TachesPage";
import { CategoriesPage } from "./pages/CategoriesPage";
import { StatutsPage } from "./pages/StatutsPage";
import { ArchivesPage } from "./pages/ArchivesPage";
import { UsersPage } from "./pages/UsersPage";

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

function App() {
  const { token, logout } = useAuth();
  const isAdmin = tokenIsAdmin(token);

  if (!token) {
    return <LoginPage />;
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-100">
        <header className="flex items-center justify-between px-6 py-4 bg-white shadow">
          <h1 className="text-lg font-semibold text-slate-900">
            DoItNow
          </h1>

          <div className="flex items-center gap-4">
            <nav className="flex items-center gap-3 text-sm">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  isActive
                    ? "text-blue-600 font-medium"
                    : "text-slate-600 hover:text-slate-900"
                }
              >
                Tâches
              </NavLink>

              <NavLink
                to="/categories"
                className={({ isActive }) =>
                  isActive
                    ? "text-blue-600 font-medium"
                    : "text-slate-600 hover:text-slate-900"
                }
              >
                Catégories
              </NavLink>

              <NavLink
                to="/statuts"
                className={({ isActive }) =>
                  isActive
                    ? "text-blue-600 font-medium"
                    : "text-slate-600 hover:text-slate-900"
                }
              >
                Statuts
              </NavLink>

              {isAdmin && (
                <>
                  <NavLink
                    to="/archives"
                    className={({ isActive }) =>
                      isActive
                        ? "text-blue-600 font-medium"
                        : "text-slate-600 hover:text-slate-900"
                    }
                  >
                    Archives
                  </NavLink>

                  <NavLink
                    to="/users"
                    className={({ isActive }) =>
                      isActive
                        ? "text-blue-600 font-medium"
                        : "text-slate-600 hover:text-slate-900"
                    }
                  >
                    Utilisateurs
                  </NavLink>
                </>
              )}
            </nav>

            <button
              onClick={logout}
              className="text-sm text-red-600 hover:underline border border-red-500 bg-white"
            >
              Se déconnecter
            </button>
          </div>
        </header>

        <main className="w-full p-6">
          <Routes>
            <Route path="/" element={<TachesPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/statuts" element={<StatutsPage />} />
            <Route path="/archives" element={<ArchivesPage />} />
            <Route path="/users" element={<UsersPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
