import { httpRequestDuration, httpRequestsTotal, ssrPageRenderDuration, ssrPageRenderTotal } from '~/utils/metrics'

export default defineEventHandler(async (event) => {
  // 通过运行时配置检查是否启用监控
  const config = useRuntimeConfig()
  const httpMetricsEnabled = (config.prometheus as any)?.httpMetrics !== false
  const ssrMetricsEnabled = (config.prometheus as any)?.ssrMetrics !== false
  
  if (!httpMetricsEnabled && !ssrMetricsEnabled) {
    return
  }
  // 跳过 metrics 端点本身，避免循环
  if (event.node.req.url === '/metrics') {
    return
  }
  
  const startTime = process.hrtime.bigint()
  const method = event.node.req.method || 'GET'
  const originalUrl = event.node.req.url || ''
  
  // 监听响应完成事件
  event.node.res.on('finish', () => {
    try {
      const endTime = process.hrtime.bigint()
      const duration = Number(endTime - startTime) / 1e6 // 转换为毫秒
      const statusCode = event.node.res.statusCode || 200
      
      // 清理路径：移除查询参数，参数化动态路径
      let cleanPath = originalUrl.split('?')[0]
      
      // 调试日志（仅在开发模式显示）
      if (process.env.NODE_ENV === 'development') {
        console.log(`[Metrics Debug] ${method} ${originalUrl} → CleanPath: ${cleanPath}, Duration: ${duration}ms, Status: ${statusCode}`)
      }
      
      // 参数化常见的动态路径模式
      cleanPath = cleanPath
        .replace(/\/\d+/g, '/:id')                    // /api/users/123 → /api/users/:id
        .replace(/\/[a-f0-9-]{36}/g, '/:uuid')        // UUID 路径
        .replace(/\/[a-f0-9]{24}/g, '/:objectId')     // MongoDB ObjectId
      
      // 判断请求类型并分别记录指标
      if (cleanPath.startsWith('/api/')) {
        // API 请求监控
        if (httpMetricsEnabled) {
          const apiRoute = cleanPath // API 路径保持详细
          
          httpRequestDuration
            .labels(method, apiRoute, statusCode.toString())
            .observe(duration)
            
          httpRequestsTotal
            .labels(method, apiRoute, statusCode.toString())
            .inc()
        }
        
      } else if (cleanPath.startsWith('/_nuxt/') || cleanPath.includes('.')) {
        // 静态资源请求 (跳过监控，避免指标过多)
        return
        
      } else {
        // 页面请求监控 (SSR)
        let pageRoute = cleanPath === '' ? '/' : cleanPath
        
        // 处理常见的页面路由模式
        if (pageRoute === '/') {
          pageRoute = '/index'
        }
        
        if (process.env.NODE_ENV === 'development') {
          console.log(`[SSR Debug] PageRoute: ${pageRoute}, SSR Enabled: ${ssrMetricsEnabled}`)
        }
        
        if (ssrMetricsEnabled) {
          // 记录 SSR 页面渲染指标
          ssrPageRenderDuration
            .labels(pageRoute, statusCode.toString())
            .observe(duration)
            
          ssrPageRenderTotal
            .labels(pageRoute, statusCode.toString())
            .inc()
            
          if (process.env.NODE_ENV === 'development') {
            console.log(`[SSR Debug] Recorded SSR metrics for ${pageRoute}`)
          }
        }
        
        if (httpMetricsEnabled) {
          // 同时记录到通用 HTTP 指标（用于整体统计）
          httpRequestDuration
            .labels(method, `[PAGE]${pageRoute}`, statusCode.toString())
            .observe(duration)
            
          httpRequestsTotal
            .labels(method, `[PAGE]${pageRoute}`, statusCode.toString())
            .inc()
        }
      }
      
    } catch (error) {
      // 静默处理错误，避免影响正常请求
      console.debug('HTTP metrics error:', error)
    }
  })
})
