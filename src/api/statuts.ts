import { api } from "./http";
import type { Statut } from "../types/statut";

export const fetchStatuts = async (): Promise<Statut[]> => {
  const res = await api.get("/statuts");
  return res.data;
};

export const createStatut = async (
  data: Omit<Statut, "id">
): Promise<Statut> => {
  const res = await api.post("/statuts", data);
  return res.data;
};

export const updateStatut = async (
  id: number,
  data: Omit<Statut, "id">
): Promise<Statut> => {
  const res = await api.put(`/statuts/${id}`, data);
  return res.data;
};

export const deleteStatut = async (id: number): Promise<void> => {
  await api.delete(`/statuts/${id}`);
};
