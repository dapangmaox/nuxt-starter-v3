import { initPrometheus } from '~/utils/metrics'

export default defineNitroPlugin((nitroApp) => {
  // 初始化 Prometheus
  initPrometheus()
  
  console.log('✅ Prometheus metrics initialized')
})
