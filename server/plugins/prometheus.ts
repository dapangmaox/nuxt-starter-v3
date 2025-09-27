import { initPrometheus, calculatePageTimes, recordPageMetrics } from '~/utils/metrics'
import { BatchInterceptor } from '@mswjs/interceptors'
import { ClientRequestInterceptor } from '@mswjs/interceptors/ClientRequest'
import { FetchInterceptor } from '@mswjs/interceptors/fetch'

// 定义状态接口
interface PrometheusState {
  start: number
  requests: Record<string, { start: number; end: number }>
  onRequest?: (event: { request: Request }) => void
  onResponse?: (event: { response: Response }) => void
}

// 扩展 Nitro 事件上下文类型
declare module 'h3' {
  interface EventContext {
    prometheus?: PrometheusState
  }
}

// 创建请求拦截器实例
const interceptor = new BatchInterceptor({
  name: 'nuxt-prometheus-interceptor',
  interceptors: [
    new FetchInterceptor(),           // 拦截 fetch 请求 (useFetch, $fetch)
    new ClientRequestInterceptor(),   // 拦截 Node.js HTTP 请求
  ],
})

export default defineNitroPlugin((nitroApp) => {
  // 初始化 Prometheus
  initPrometheus()
  
  console.log('✅ Prometheus metrics initialized')
  
  // 启动请求拦截器
  interceptor.apply()
  console.log('✅ Request interceptor started')
  
  // Hook: 请求开始时
  nitroApp.hooks.hook('request', (event) => {
    const url = getRequestURL(event)
    
    // 跳过非页面请求
    if (
      url.pathname.startsWith('/api/') ||
      url.pathname.startsWith('/_nuxt/') ||
      url.pathname.startsWith('/favicon.ico') ||
      url.pathname.startsWith('/metrics') ||
      url.pathname.includes('.')
    ) {
      return
    }
    
    // 初始化性能追踪状态
    event.context.prometheus = {
      start: Date.now(),
      requests: {},
      onRequest: ({ request }: { request: Request }) => {
        const requestUrl = new URL(request.url)
        
        // 排除 Nuxt 内部请求和相对 URL
        if (
          /^\/__/.test(requestUrl.pathname) ||
          requestUrl.hostname === 'localhost' ||
          requestUrl.hostname === '127.0.0.1' ||
          requestUrl.protocol === 'file:'
        ) {
          return
        }
        
        const requestId = request.url
        event.context.prometheus!.requests[requestId] = {
          start: Date.now(),
          end: Date.now()
        }
        
        console.log(`📡 [API Request Start] ${request.method} ${request.url}`)
      },
      onResponse: ({ response }: { response: Response }) => {
        const responseId = response.url
        if (event.context.prometheus!.requests[responseId]) {
          event.context.prometheus!.requests[responseId].end = Date.now()
          
          const duration = event.context.prometheus!.requests[responseId].end - 
                          event.context.prometheus!.requests[responseId].start
          console.log(`✅ [API Response] ${response.status} ${response.url} (${duration}ms)`)
        }
      }
    } as PrometheusState
    
    // 为这个请求注册拦截器监听器
    interceptor.on('request', event.context.prometheus.onRequest!)
    interceptor.on('response', event.context.prometheus.onResponse!)
  })
  
  // Hook: 响应完成后
  nitroApp.hooks.hook('afterResponse', (event) => {
    if (!event.context.prometheus) {
      return
    }
    
    // 移除拦截器监听器，避免内存泄漏
    if (event.context.prometheus.onRequest) {
      interceptor.off('request', event.context.prometheus.onRequest)
    }
    if (event.context.prometheus.onResponse) {
      interceptor.off('response', event.context.prometheus.onResponse)
    }
    
    // 获取请求路径并过滤非页面请求
    const url = getRequestURL(event)
    const route = url.pathname
    
    // 跳过非页面请求，但允许正常页面请求通过
    if (
      route.startsWith('/api/') ||
      route.startsWith('/_nuxt/') ||
      route.startsWith('/favicon.ico') ||
      route.startsWith('/metrics') ||
      route.startsWith('/health') ||
      route.includes('.') && !route.endsWith('/')
    ) {
      return
    }
    
    const statusCode = event.node.res.statusCode || 200
    
    // 计算性能数据
    const times = calculatePageTimes(
      event.context.prometheus.start,
      event.context.prometheus.requests
    )
    
    // 记录指标
    recordPageMetrics(route, times, statusCode)
    
    console.log(`📊 [Page Metrics] ${route}:`, {
      total: `${times.total.toFixed(2)}ms`,
      render: `${times.render.toFixed(2)}ms`,
      request: `${times.request.toFixed(2)}ms`,
      apiCalls: Object.keys(event.context.prometheus.requests).length,
      status: statusCode
    })
    console.log(`🔍 [Debug] Metrics recorded for route: ${route}`)
  })
  
  // Hook: 错误处理
  nitroApp.hooks.hook('error', (error, { event }) => {
    // 清理拦截器监听器
    if (event?.context.prometheus) {
      if (event.context.prometheus.onRequest) {
        interceptor.off('request', event.context.prometheus.onRequest)
      }
      if (event.context.prometheus.onResponse) {
        interceptor.off('response', event.context.prometheus.onResponse)
      }
    }
    
    console.log('❌ [Error] Request processing failed:', error.message)
    return error
  })
  
  // 优雅关闭时清理拦截器
  process.on('SIGINT', () => {
    console.log('🔄 [Shutdown] Cleaning up request interceptor...')
    interceptor.dispose()
    process.exit(0)
  })
  
  process.on('SIGTERM', () => {
    console.log('🔄 [Shutdown] Cleaning up request interceptor...')
    interceptor.dispose()
    process.exit(0)
  })
})
