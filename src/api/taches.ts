import type { Tache } from "../types/tache";
import api from "./http";

export type Tache = {
  id: number;
  titre: string;
  description: string;
  dateEcheance: string | null;
  priorite: string | null;
  statut: string | null;
  categorie: string | null;
};

export type CreateTachePayload = {
  titre: string;
  description: string;
  dateEcheance: string | null;
  priorite: string | null;
  statut: number | null;
  categorie: number | null;
};

export type UpdateTachePayload = {
  titre?: string;
  description?: string;
  dateEcheance?: string | null;
  priorite?: string | null;
  statut?: number | null;
  categorie?: number | null;
};

export async function fetchTaches(q?: string): Promise<Tache[]> {
  const response = await api.get<Tache[]>("/taches", {
    params: q ? { q } : undefined,
  });
  return response.data;
}

export async function createTache(
  payload: CreateTachePayload
): Promise<Tache> {
  const response = await api.post<Tache>("/taches", payload);
  return response.data;
}

export async function updateTache(
  id: number,
  payload: UpdateTachePayload
): Promise<Tache> {
  const response = await api.put<Tache>(`/taches/${id}`, payload);
  return response.data;
}

export async function deleteTache(id: number): Promise<void> {
  await api.delete(`/taches/${id}`);
}

export const fetchArchivedTaches = async (): Promise<Tache[]> => {
  const res = await api.get("/taches/archive");
  return res.data;
};

export const restoreTache = async (id: number): Promise<void> => {
  await api.post(`/taches/archive/${id}/restore`);
};