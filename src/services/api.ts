import axios from 'axios';
import type { Student, StudentPayload } from '../types';

const api = axios.create({ baseURL: 'http://localhost:3000' });

// Injeta token JWT em todas as requisições
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('edu-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Se receber 401, limpa o token e redireciona para login
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('edu-token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const studentService = {
  getAll: () => api.get<Student[]>('/students').then(r => r.data),
  create: (data: StudentPayload) => api.post<Student>('/students', data).then(r => r.data),
  // Backend usa PATCH, não PUT
  update: (id: string, data: Partial<StudentPayload>) => api.patch<Student>(`/students/${id}`, data).then(r => r.data),
  remove: (id: string) => api.delete(`/students/${id}`),
};

export const authService = {
  // Retorna { access_token: string }
  login: (email: string, password: string) =>
    api.post<{ access_token: string }>('/auth/login', { email, password }).then(r => r.data),
  register: (email: string, password: string) =>
    api.post('/auth/register', { email, password }).then(r => r.data),
};

export default api;
