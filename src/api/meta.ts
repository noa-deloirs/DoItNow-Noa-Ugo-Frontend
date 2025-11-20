import api from "./http";
import type { Statut } from "../types/statut";
import type { Categorie } from "../types/categorie";

export async function fetchStatuts(): Promise<Statut[]> {
  const response = await api.get<Statut[]>("/statuts");
  return response.data;
}


export async function fetchCategories(): Promise<Categorie[]> {
  const response = await api.get<Categorie[]>("/categories");
  return response.data;
}
