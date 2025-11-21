import api from "./http";
import type { User } from "../types/user";

export type CreateUserPayload = {
  pseudo: string;
  email: string;
  password: string;
};

export const fetchUsers = async (): Promise<User[]> => {
  const res = await api.get<User[]>("/users");
  return res.data;
};

export const createUser = async (
  payload: CreateUserPayload
): Promise<User> => {
  const res = await api.post<User>("/users", payload);
  return res.data;
};
