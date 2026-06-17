import http from './http'

export const authApi = {
  login: (email: string, password: string) => http.post('/auth/login', { email, password }),
  register: (email: string, password: string, name: string) => http.post('/auth/register', { email, password, name }),
}
