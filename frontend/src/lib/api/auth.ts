import {api} from "./axios";

export const loginRequest = (email: string, password: string) => {
  return api.post("/auth/login", { email, password });
};

export const registerRequest = (email: string, password: string) => {
  return api.post("/auth/register", { email, password });
};

export const meRequest = () => {
  return api.get("/auth/me");
};
