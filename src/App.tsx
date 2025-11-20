import { useAuth } from "./context/AuthContext";
import { LoginPage } from "./pages/LoginPage";
import { TachesPage } from "./pages/TachesPage";

function App() {
  const { token, logout } = useAuth();

  if (!token) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between px-6 py-4 bg-white shadow">
        <h1 className="text-lg font-semibold text-slate-900">DoItNow</h1>

        <button
          onClick={logout}
          className="text-sm text-red-600 hover:underline"
        >
          Se déconnecter
        </button>
      </header>

      <main>
        <TachesPage />
      </main>
    </div>
  );
}

export default App;