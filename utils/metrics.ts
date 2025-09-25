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
  
  isInitialized = true
}

// HTTP 请求指标
let httpRequestDuration: Histogram<string>
let httpRequestsTotal: Counter<string>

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

// 导出指标和注册器
export { register, httpRequestDuration, httpRequestsTotal }
