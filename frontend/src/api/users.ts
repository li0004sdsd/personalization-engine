import http from './http'

export const usersApi = {
  getAll: () => http.get('/users'),
  getOne: (id: number) => http.get(`/users/${id}`),
  getMe: () => http.get('/users/me'),
  updateProfile: (id: number, data: any) => http.put(`/users/${id}/profile`, data),
}
