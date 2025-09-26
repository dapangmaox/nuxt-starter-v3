import { collectDefaultMetrics, register, Histogram, Counter } from 'prom-client'

let isInitialized = false

export function initPrometheus() {
  if (isInitialized) {
    return
  }
  
  // 收集默认系统指标：内存、CPU、垃圾回收等
  collectDefaultMetrics({
    register,
  })
  
  // 创建 HTTP 请求监控指标
  createHttpMetrics()
  
  // 创建 SSR 页面渲染监控指标
  createSsrMetrics()
  
  isInitialized = true
}

// HTTP 请求指标
let httpRequestDuration: Histogram<string>
let httpRequestsTotal: Counter<string>

// SSR 页面渲染指标
let ssrPageRenderDuration: Histogram<string>
let ssrPageRenderTotal: Counter<string>

function createHttpMetrics() {
  // HTTP 请求耗时直方图
  httpRequestDuration = new Histogram({
    name: 'http_request_duration_milliseconds',
    help: 'Duration of HTTP requests in milliseconds',
    labelNames: ['method', 'route', 'status_code'],
    buckets: [1, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000],
    registers: [register]
  })
  
  // HTTP 请求计数器
  httpRequestsTotal = new Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'status_code'],
    registers: [register]
  })
}

function createSsrMetrics() {
  // SSR 页面渲染耗时直方图
  ssrPageRenderDuration = new Histogram({
    name: 'ssr_page_render_duration_milliseconds',
    help: 'Duration of SSR page rendering in milliseconds',
    labelNames: ['route', 'status_code'],
    buckets: [10, 25, 50, 100, 250, 500, 1000, 2000, 5000], // 页面渲染通常比 API 耗时更长
    registers: [register]
  })
  
  // SSR 页面渲染计数器
  ssrPageRenderTotal = new Counter({
    name: 'ssr_page_render_total',
    help: 'Total number of SSR page renders',
    labelNames: ['route', 'status_code'],
    registers: [register]
  })
}

// 导出指标和注册器
export { 
  register, 
  httpRequestDuration, 
  httpRequestsTotal,
  ssrPageRenderDuration,
  ssrPageRenderTotal 
}
