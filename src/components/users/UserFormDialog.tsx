import React, { useState } from "react";
import { Dialog } from "../ui/Dialog";
import { TextField } from "../ui/TextField";
import { Button } from "../ui/Button";
import type { CreateUserPayload } from "../../api/users";

type UserFormDialogProps = {
  trigger: React.ReactNode;
  title: string;
  onSubmit: (data: CreateUserPayload) => Promise<void>;
};

export const UserFormDialog: React.FC<UserFormDialogProps> = ({
  trigger,
  title,
  onSubmit,
}) => {
  const [pseudo, setPseudo] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit({ pseudo, email, password });
      setOpen(false);
      setPseudo("");
      setEmail("");
      setPassword("");
    } catch (err) {
      console.error("Erreur création user :", err);
      alert("Impossible de créer l'utilisateur.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      trigger={trigger}
      title={title}
      open={open}
      onOpenChange={setOpen}
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <TextField
          label="Pseudo"
          name="pseudo"
          value={pseudo}
          onChange={(e) => setPseudo(e.target.value)}
        />

        <TextField
          label="Email"
          name="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="exemple@doitnow.com"
        />

        <TextField
          label="Mot de passe"
          name="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="********"
        />

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setOpen(false)}
          >
            Annuler
          </Button>
          <Button type="submit" disabled={loading}>
            Créer
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
