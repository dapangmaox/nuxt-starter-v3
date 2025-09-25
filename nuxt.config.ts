// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  
  // 使用我们自己的 Prometheus 模块 (零配置)
  modules: [
    '~/modules/prometheus'
  ]
  
  // 不需要额外配置，使用默认值：
  // prometheus: {
  //   prometheusPath: '/metrics',
  //   verbose: false
  // }
})
