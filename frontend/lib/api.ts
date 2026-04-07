import axios from "axios";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem("refresh_token");
        if (refreshToken) {
          const res = await axios.post(`${API_BASE}/auth/refresh`, {}, {
            headers: { Authorization: `Bearer ${refreshToken}` },
          });
          const newToken = res.data.access_token;
          localStorage.setItem("access_token", newToken);
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        }
      } catch {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post("/auth/register", data),
  login: (data: { email: string; password: string }) =>
    api.post("/auth/login", data),
  me: () => api.get("/auth/me"),
  forgotPassword: (email: string) =>
    api.post("/auth/forgot-password", { email }),
  resetPassword: (token: string, password: string) =>
    api.post("/auth/reset-password", { token, password }),
};

// ─── Books ───────────────────────────────────────────────────────────────────
export const booksAPI = {
  list: (params?: Record<string, string>) =>
    api.get("/books", { params }),
  get: (id: string) => api.get(`/books/${id}`),
  create: (data: Record<string, unknown>) => api.post("/books", data),
  update: (id: string, data: Record<string, unknown>) =>
    api.put(`/books/${id}`, data),
  delete: (id: string) => api.delete(`/books/${id}`),
  toggleSpotlight: (id: string) => api.patch(`/books/${id}/spotlight`),
  categories: () => api.get("/books/categories"),
};

// ─── Users ───────────────────────────────────────────────────────────────────
export const usersAPI = {
  profile: () => api.get("/users/me"),
  update: (data: Record<string, unknown>) => api.patch("/users/me", data),
  leaderboard: () => api.get("/users/leaderboard"),
};

// ─── Community ───────────────────────────────────────────────────────────────
export const communityAPI = {
  addComment: (data: { book_id: string; content: string; insight_type?: string }) =>
    api.post("/community/comments", data),
  getComments: (bookId: string, page = 1) =>
    api.get(`/community/comments/${bookId}`, { params: { page } }),
  upvoteComment: (commentId: string) =>
    api.post(`/community/comments/${commentId}/upvote`),
  addDoodle: (data: { book_id: string; image_url: string; caption?: string }) =>
    api.post("/community/doodles", data),
  getDoodles: (bookId: string) => api.get(`/community/doodles/${bookId}`),
  addPlotTwist: (data: { book_id: string; content: string }) =>
    api.post("/community/plot-twists", data),
  getPlotTwists: (bookId: string) =>
    api.get(`/community/plot-twists/${bookId}`),
};

// ─── Gamification ────────────────────────────────────────────────────────────
export const gamificationAPI = {
  getBingo: () => api.get("/gamification/bingo"),
  checkBingo: (cellIndex: number) =>
    api.post("/gamification/bingo/check", { cell_index: cellIndex }),
  getBadges: () => api.get("/gamification/badges"),
  checkin: () => api.post("/gamification/checkin"),
  checkinProgress: () => api.get("/gamification/checkin/progress"),
  nominate: (commentId: string) =>
    api.post("/gamification/nominations", { comment_id: commentId }),
  getVotes: () => api.get("/gamification/votes"),
  submitVote: (voteId: string) =>
    api.post("/gamification/votes", { vote_id: voteId }),
  suggestBook: (data: { book_title: string; book_author?: string }) =>
    api.post("/gamification/votes/suggest", data),
};

// ─── Admin ───────────────────────────────────────────────────────────────────
export const adminAPI = {
  getQuote: () => api.get("/admin/quotes"),
  setQuote: (data: { content: string; author: string }) =>
    api.post("/admin/quotes", data),
  analytics: () => api.get("/admin/analytics"),
};

// ─── Events ──────────────────────────────────────────────────────────────────
export const eventsAPI = {
  list: () => api.get("/events"),
  create: (data: Record<string, unknown>) => api.post("/events", data),
};

// ─── AI ──────────────────────────────────────────────────────────────────────
export const aiAPI = {
  recommendations: () => api.get("/ai/recommendations"),
};
