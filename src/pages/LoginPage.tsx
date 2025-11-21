import { FormEvent, useState } from "react";
import { api } from "../api/http";
import { useAuth } from "../context/AuthContext";
import { TextField } from "../components/ui/TextField";
import { Button } from "../components/ui/Button";

export const LoginPage = () => {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      console.log("Données envoyées au backend :", {
        email,
        password,
      });

      // ⚠️ On garde EXACTEMENT /login comme avant
      const response = await api.post("/login", {
        email: email.trim(),
        password,
      });

      console.log("Réponse /login :", response.data);

      // le backend doit renvoyer { token: "..." }
      login(response.data.token);
    } catch (err) {
      console.error("Erreur API /login :", err);
      setError("Email ou mot de passe incorrect");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
      <form
        onSubmit={handleSubmit}
        autoComplete="off"
        className="w-full max-w-sm rounded-lg bg-white p-6 shadow-md flex flex-col gap-4"
      >
        <h1 className="text-xl font-semibold text-center">
          Connexion DoItNow
        </h1>

        <TextField
          label="Email"
          name="email"
          type="email"
          value={email}
          placeholder="exemple.exemple@gmail.com"
          onChange={(e) => setEmail(e.target.value)}
        />

        <TextField
          label="Mot de passe"
          name="password"
          type="password"
          value={password}
          placeholder="*******"
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <p className="text-sm text-red-600 text-center">{error}</p>
        )}

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "Connexion..." : "Se connecter"}
        </Button>
      </form>
    </div>
  );
};
