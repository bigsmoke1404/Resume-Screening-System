import api from "./api";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  role?: string;
}

export const authService = {
  login: async (credentials: LoginCredentials) => {
    const { data } = await api.post("/auth/login", credentials);
    return data;
  },

  register: async (credentials: RegisterCredentials) => {
    const { data } = await api.post("/auth/register", credentials);
    return data;
  },

  getMe: async () => {
    const { data } = await api.get("/auth/me");
    return data;
  },

  forgotPassword: async (email: string) => {
    const { data } = await api.post("/auth/forgot-password", { email });
    return data;
  },

  resetPassword: async (token: string, password: string) => {
    const { data } = await api.post("/auth/reset-password", { token, password });
    return data;
  },

  logout: () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  },
};
