import http from './http'

export const rulesApi = {
  getAll: () => http.get('/rules'),
  getOne: (id: number) => http.get(`/rules/${id}`),
  create: (data: any) => http.post('/rules', data),
  update: (id: number, data: any) => http.put(`/rules/${id}`, data),
  remove: (id: number) => http.delete(`/rules/${id}`),
}
