import { api } from "./http";
import type { Categorie } from "../types/categorie";

export const fetchCategories = async (): Promise<Categorie[]> => {
  const res = await api.get("/categories");
  return res.data;
};

export const createCategory = async (
  data: Omit<Categorie, "id">
): Promise<Categorie> => {
  const res = await api.post("/categories", data);
  return res.data;
};

export const updateCategory = async (
  id: number,
  data: Omit<Categorie, "id">
): Promise<Categorie> => {
  const res = await api.put(`/categories/${id}`, data);
  return res.data;
};

export const deleteCategory = async (id: number): Promise<void> => {
  await api.delete(`/categories/${id}`);
};
