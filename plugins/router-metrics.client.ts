export default defineNuxtPlugin((nuxtApp) => {
  // 检查是否启用客户端路由监控
  const config = useRuntimeConfig()
  const clientRouterEnabled = (config.prometheus as any)?.clientRouterMetrics !== false
  
  if (!clientRouterEnabled) {
    console.log('[Client Router] Monitoring disabled')
    return
  }
  
  const router = useRouter()
  
  // 路由切换时间记录
  let navigationStartTime: number = 0
  let currentRoute: string = ''
  
  // 记录导航开始时间
  router.beforeEach((to, from) => {
    navigationStartTime = performance.now()
    currentRoute = to.path
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Client Router] Navigation started: ${from.path} → ${to.path}`)
    }
    return true
  })
  
  // 记录导航完成时间并上报指标
  router.afterEach((to, from, failure) => {
    if (navigationStartTime > 0) {
      const navigationDuration = performance.now() - navigationStartTime
      
      if (process.env.NODE_ENV === 'development') {
        console.log(`[Client Router] Navigation completed: ${to.path}, Duration: ${navigationDuration.toFixed(2)}ms`)
      }
      
      // 上报客户端路由指标到服务端
      reportClientRouterMetrics({
        route: to.path,
        fromRoute: from.path,
        duration: navigationDuration,
        success: !failure,
        timestamp: Date.now()
      })
      
      navigationStartTime = 0
    }
  })
  
  // 页面可见性变化监控（用于检测页面切换）
  if (process.client) {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && process.env.NODE_ENV === 'development') {
        console.log(`[Client Router] Page became visible: ${currentRoute}`)
      }
    })
  }
})

// 上报客户端指标到服务端
async function reportClientRouterMetrics(data: {
  route: string
  fromRoute: string
  duration: number
  success: boolean
  timestamp: number
}) {
  try {
    await $fetch('/api/metrics/client-router', {
      method: 'POST',
      body: data
    })
  } catch (error) {
    console.debug('Failed to report client router metrics:', error)
  }
}
