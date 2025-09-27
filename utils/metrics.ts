import { collectDefaultMetrics, register, Histogram, Gauge, Summary } from 'prom-client'

let isInitialized = false

// 页面性能指标 - Histogram 类型（用于分布统计）
const pageRenderDurationHist = new Histogram({
  name: 'nuxt_page_render_duration_milliseconds',
  help: 'Pure page rendering time in milliseconds (excluding API requests)',
  labelNames: ['route'],
  buckets: [1, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000]
})

const pageRequestDurationHist = new Histogram({
  name: 'nuxt_page_request_duration_milliseconds', 
  help: 'Time spent on API requests during SSR in milliseconds',
  labelNames: ['route'],
  buckets: [1, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000]
})

const pageTotalDurationHist = new Histogram({
  name: 'nuxt_page_total_duration_milliseconds',
  help: 'Total page processing time in milliseconds (render + requests)',
  labelNames: ['route'],
  buckets: [1, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000]
})

// 页面性能指标 - Gauge 类型（用于当前值）
const pageRenderTimeGauge = new Gauge({
  name: 'nuxt_page_render_time_current_milliseconds',
  help: 'Current page render time in milliseconds',
  labelNames: ['route']
})

const pageRequestTimeGauge = new Gauge({
  name: 'nuxt_page_request_time_current_milliseconds',
  help: 'Current page API request time in milliseconds', 
  labelNames: ['route']
})

const pageTotalTimeGauge = new Gauge({
  name: 'nuxt_page_total_time_current_milliseconds',
  help: 'Current page total time in milliseconds',
  labelNames: ['route']
})

// 页面访问计数器已移除 - 避免重复计数问题，只保留性能统计

export function initPrometheus() {
  if (isInitialized) {
    return
  }
  
  // 收集默认系统指标：内存、CPU、垃圾回收等
  collectDefaultMetrics({
    register,
  })
  
  // 注册所有自定义指标
  register.registerMetric(pageRenderDurationHist)
  register.registerMetric(pageRequestDurationHist)
  register.registerMetric(pageTotalDurationHist)
  register.registerMetric(pageRenderTimeGauge)
  register.registerMetric(pageRequestTimeGauge)
  register.registerMetric(pageTotalTimeGauge)
  
  isInitialized = true
}

// 工具函数：计算时间分配（返回毫秒）
export function calculatePageTimes(totalStart: number, requests: Record<string, { start: number; end: number }>) {
  const totalTime = Date.now() - totalStart
  
  // 计算所有 API 请求的累计时间
  let requestTime = 0
  const requestList = Object.values(requests)
  
  // 合并重叠的请求时间段
  if (requestList.length > 0) {
    const sortedRequests = requestList.sort((a, b) => a.start - b.start)
    const mergedRanges: { start: number; end: number }[] = []
    
    let current = sortedRequests[0]
    
    for (let i = 1; i < sortedRequests.length; i++) {
      const next = sortedRequests[i]
      if (current.end >= next.start) {
        // 重叠，合并
        current.end = Math.max(current.end, next.end)
      } else {
        // 不重叠，添加到结果并更新当前
        mergedRanges.push(current)
        current = next
      }
    }
    mergedRanges.push(current)
    
    // 计算合并后的总请求时间（毫秒）
    requestTime = mergedRanges.reduce((total, range) => {
      return total + (range.end - range.start)
    }, 0)
  }
  
  const renderTime = Math.max(0, totalTime - requestTime)
  
  return {
    total: totalTime,
    request: requestTime,
    render: renderTime
  }
}

// 记录页面性能指标
export function recordPageMetrics(route: string, times: { total: number; request: number; render: number }, statusCode: number = 200) {
  // 记录 Histogram 指标
  pageRenderDurationHist.labels(route).observe(times.render)
  pageRequestDurationHist.labels(route).observe(times.request)
  pageTotalDurationHist.labels(route).observe(times.total)
  
  // 记录 Gauge 指标
  pageRenderTimeGauge.labels(route).set(times.render)
  pageRequestTimeGauge.labels(route).set(times.request)
  pageTotalTimeGauge.labels(route).set(times.total)
  
  // 页面访问计数器已移除 - 只保留性能统计
}

// 导出注册器和主要函数
export { register }
