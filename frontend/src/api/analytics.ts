import http from './http'

export const analyticsApi = {
  getOverview: () => http.get('/analytics/overview'),
  getRuleStats: () => http.get('/analytics/rules'),
  getVariantStats: () => http.get('/analytics/variants'),
  getTimeSeries: () => http.get('/analytics/timeseries'),
}
