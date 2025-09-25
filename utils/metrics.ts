import { collectDefaultMetrics, register } from 'prom-client'

let isInitialized = false

export function initPrometheus() {
  if (isInitialized) {
    return
  }
  
  // 收集默认系统指标：内存、CPU、垃圾回收等
  collectDefaultMetrics({
    register,
  })
  
  isInitialized = true
}

// 导出注册器
export { register }
