import api from "./api";

export const jobService = {
  getAll: async (params?: Record<string, string>) => {
    const { data } = await api.get("/jobs", { params });
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get(`/jobs/${id}`);
    return data;
  },

  create: async (payload: Record<string, unknown>) => {
    const { data } = await api.post("/jobs", payload);
    return data;
  },

  update: async (id: string, payload: Record<string, unknown>) => {
    const { data } = await api.patch(`/jobs/${id}`, payload);
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete(`/jobs/${id}`);
    return data;
  },

  duplicate: async (id: string) => {
    const { data } = await api.post(`/jobs/${id}/duplicate`);
    return data;
  },
};

export const candidateService = {
  getAll: async (params?: Record<string, string>) => {
    const { data } = await api.get("/candidates", { params });
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get(`/candidates/${id}`);
    return data;
  },

  search: async (params: Record<string, string>) => {
    const { data } = await api.get("/candidates/search", { params });
    return data;
  },
};

export const applicationService = {
  getAll: async (params?: Record<string, string>) => {
    const { data } = await api.get("/applications", { params });
    return data;
  },

  create: async (payload: { jobId: string; candidateId: string; resumeId?: string }) => {
    const { data } = await api.post("/applications", payload);
    return data;
  },

  updateStatus: async (id: string, status: string) => {
    const { data } = await api.patch(`/applications/${id}/status`, { status });
    return data;
  },

  getAiAnalysis: async (id: string) => {
    const { data } = await api.get(`/applications/${id}/ai-analysis`);
    return data;
  },
};

export const resumeService = {
  upload: async (formData: FormData) => {
    const { data } = await api.post("/resumes/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  getByCandidate: async (candidateId: string) => {
    const { data } = await api.get(`/resumes/candidate/${candidateId}`);
    return data;
  },
};

export const analyticsService = {
  getDashboard: async () => {
    const { data } = await api.get("/analytics/dashboard");
    return data;
  },

  getHiringTrends: async () => {
    const { data } = await api.get("/analytics/hiring-trends");
    return data;
  },
};
