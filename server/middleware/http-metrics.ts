import { httpRequestDuration, httpRequestsTotal } from '~/utils/metrics'

export default defineEventHandler(async (event) => {
  // 通过运行时配置检查是否启用 HTTP 监控
  const config = useRuntimeConfig()
  const httpMetricsEnabled = config.prometheus?.httpMetrics !== false
  
  if (!httpMetricsEnabled) {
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
      
      // 参数化常见的动态路径模式
      cleanPath = cleanPath
        .replace(/\/\d+/g, '/:id')                    // /api/users/123 → /api/users/:id
        .replace(/\/[a-f0-9-]{36}/g, '/:uuid')        // UUID 路径
        .replace(/\/[a-f0-9]{24}/g, '/:objectId')     // MongoDB ObjectId
      
      // 分类路径
      let routeLabel = cleanPath
      if (cleanPath.startsWith('/api/')) {
        routeLabel = cleanPath // API 路径保持详细
      } else if (cleanPath.startsWith('/_nuxt/')) {
        routeLabel = '/_nuxt/*' // 静态资源聚合
      } else if (cleanPath.includes('.')) {
        routeLabel = '/static/*' // 其他静态文件
      }
      
      // 记录指标
      httpRequestDuration
        .labels(method, routeLabel, statusCode.toString())
        .observe(duration)
        
      httpRequestsTotal
        .labels(method, routeLabel, statusCode.toString())
        .inc()
        
    } catch (error) {
      // 静默处理错误，避免影响正常请求
      console.debug('HTTP metrics error:', error)
    }
  })
})
