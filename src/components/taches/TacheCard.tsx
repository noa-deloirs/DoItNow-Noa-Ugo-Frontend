import type { Tache } from "../../types/tache";
import { EditTacheDialog } from "./EditTacheDialog";

type Props = {
  tache: Tache;
  onUpdated?: () => void;
  onArchive?: () => void;
};

export const TacheCard = ({ tache, onUpdated, onArchive }: Props) => {
  return (
    <div className="rounded-lg bg-white p-4 shadow flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-900">{tache.titre}</h3>
      </div>

      <p className="text-sm text-slate-700">{tache.description}</p>

      <div className="mt-2 text-xs text-slate-500 space-y-1">
        <div>
          <span className="font-medium">Priorité :</span>{" "}
          {tache.priorite ?? "Sans priorité"}
        </div>
        <div>
          <span className="font-medium">Statut :</span>{" "}
          {tache.statut ?? "n/a"}
        </div>
        <div>
          <span className="font-medium">Catégorie :</span>{" "}
          {tache.categorie ?? "n/a"}
        </div>
        {tache.dateEcheance && (
          <div>
            <span className="font-medium">Échéance :</span>{" "}
            {tache.dateEcheance}
          </div>
        )}
      </div>

      <div className="mt-3 flex justify-between items-center">
        <EditTacheDialog tache={tache} onUpdated={onUpdated} />

        {onArchive && (
          <button
            type="button"
            onClick={onArchive}
            className="text-xs rounded-md border border-red-500 px-3 py-1 text-red-600 hover:bg-red-50 bg-white "
          >
            Supprimer (archive)
          </button>
        )}
      </div>
    </div>
  );
};
