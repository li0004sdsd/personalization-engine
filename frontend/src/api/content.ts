import http from './http'

export const contentApi = {
  deliver: () => http.get('/content/deliver'),
  deliverForUser: (userId: number) => http.get(`/content/deliver/${userId}`),
  recordClick: (deliveryId: number) => http.post(`/content/click/${deliveryId}`),
  recordConversion: (deliveryId: number) => http.post(`/content/convert/${deliveryId}`),
  getDeliveries: (userId: number) => http.get(`/content/deliveries/${userId}`),
}
