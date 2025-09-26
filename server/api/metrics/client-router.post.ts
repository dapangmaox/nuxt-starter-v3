import { clientRouterDuration, clientRouterTotal } from '~/utils/metrics'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    
    // 验证数据格式
    if (!body || typeof body.route !== 'string' || typeof body.duration !== 'number') {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid client router metrics data'
      })
    }
    
    const { route, fromRoute, duration, success, timestamp } = body
    
    // 清理路径：参数化动态路由
    let cleanRoute = route
      .replace(/\/\d+/g, '/:id')                    // /products/123 → /products/:id
      .replace(/\/[a-f0-9-]{36}/g, '/:uuid')        // UUID 路径
      .replace(/\/[a-f0-9]{24}/g, '/:objectId')     // MongoDB ObjectId
    
    // 记录客户端路由切换指标
    clientRouterDuration
      .labels(cleanRoute, success ? '200' : '500', fromRoute || 'direct')
      .observe(duration)
      
    clientRouterTotal
      .labels(cleanRoute, success ? '200' : '500', fromRoute || 'direct')
      .inc()
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Client Router API] Recorded: ${fromRoute || 'direct'} → ${cleanRoute}, Duration: ${duration.toFixed(2)}ms`)
    }
    
    return { success: true }
    
  } catch (error) {
    console.error('Client router metrics API error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to record client router metrics'
    })
  }
})
