# Nuxt Prometheus 性能监控系统分析

## 📋 项目概述

本项目实现了一个专注于性能的 Nuxt.js 页面监控系统，基于 Prometheus 指标收集，准确统计页面渲染性能，包括服务端渲染(SSR)时间、API 请求时间和纯渲染时间的精确分离。**不包含页面访问计数**以避免 Nuxt SSR/Hydration 导致的重复计数问题。

## 🏗️ 系统架构

### 核心组件

```
📦 Prometheus 监控系统
├── 📄 utils/metrics.ts          # 指标定义和计算逻辑
├── 🔌 server/plugins/prometheus.ts  # 核心监控插件
├── 📊 server/handlers/metrics.ts    # 指标输出端点
├── ⚙️ modules/prometheus/index.ts   # Nuxt 模块配置
└── 🧪 pages/test-api.vue          # 测试页面
```

### 监控指标

#### Histogram 指标（分布统计）
- `nuxt_page_render_duration_milliseconds` - 纯渲染时间分布
- `nuxt_page_request_duration_milliseconds` - API请求时间分布  
- `nuxt_page_total_duration_milliseconds` - 总时间分布

#### Gauge 指标（当前值）
- `nuxt_page_render_time_current_milliseconds` - 当前渲染时间
- `nuxt_page_request_time_current_milliseconds` - 当前API请求时间
- `nuxt_page_total_time_current_milliseconds` - 当前总时间

#### Counter 指标（计数）
- ~~`nuxt_page_views_total`~~ - **已移除**：页面访问计数器（避免重复计数问题）

## 🔍 核心原理分析

### 1. 监控目标

本系统专注于 **页面级性能监控**，而非 API 端点监控或访问计数：

- ✅ 监控：用户访问页面的完整渲染过程
- ❌ 不监控：直接访问 API 端点的请求
- ❌ 不统计：页面访问次数（避免 Nuxt SSR/Hydration 的重复计数问题）

### 2. 为什么移除页面访问计数器？

在 Nuxt.js 应用中，一次页面访问实际会触发多个内部请求：

1. **SSR 请求**：服务端渲染请求
2. **Hydration 请求**：客户端注水过程
3. **内部路由请求**：Nuxt 内部的路由处理

传统的计数器会对每个请求都进行计数，导致一次用户访问被计为多次访问。而性能指标（Histogram、Gauge）基于实际测量值，不存在累加计数问题，因此更适合 Nuxt 应用的监控需求。

### 3. 时间测量策略

系统采用 **三层时间分离** 策略：

```
📊 总时间 (Total Time)
├── 🌐 API请求时间 (Request Time) - 直接测量
└── ⚡ 渲染时间 (Render Time) - 计算得出 (Total - Request)
```

#### 测量原理：
- **总时间**: 从页面请求开始到响应完成的完整耗时
- **API时间**: 通过拦截器监控 SSR 期间所有外部 API 调用的累计时间
- **渲染时间**: 总时间减去 API 时间，得到纯页面处理时间

### 4. 请求拦截机制

使用 `@mswjs/interceptors` 库实现请求拦截：

```typescript
const interceptor = new BatchInterceptor({
  interceptors: [
    new FetchInterceptor(),           // 拦截 fetch (useFetch, $fetch)
    new ClientRequestInterceptor(),   // 拦截 Node.js HTTP 请求
  ],
})
```

#### 拦截策略：
- ✅ **包含**: 外部 API 调用（如 `https://api.example.com`）
- ❌ **排除**: 本地 API 调用（如 `/api/local`）
- ❌ **排除**: Nuxt 内部请求（如 `/__nuxt/*`）

## 🚀 核心源码分析：server/plugins/prometheus.ts

### 整体结构

```typescript
export default defineNitroPlugin((nitroApp) => {
  // 1. 系统初始化
  // 2. 请求开始监控 (request hook)
  // 3. 响应完成处理 (afterResponse hook) 
  // 4. 错误处理 (error hook)
  // 5. 优雅关闭处理
})
```

### 详细执行流程

#### Phase 1: 系统初始化

```typescript
// 初始化 Prometheus 指标
initPrometheus()

// 启动全局请求拦截器
interceptor.apply()
```

**作用**: 系统启动时执行一次，准备监控环境

#### Phase 2: 请求开始监控

```typescript
nitroApp.hooks.hook('request', (event) => {
  const url = getRequestURL(event)
  
  // 🚫 页面级过滤：跳过非页面请求
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/_nuxt/') ||
    url.pathname.startsWith('/favicon.ico') ||
    url.pathname.startsWith('/metrics') ||
    url.pathname.startsWith('/health') ||
    (url.pathname.includes('.') && !url.pathname.endsWith('/'))
  ) {
    return  // 不监控 API 端点访问和静态资源
  }
  
  // ✅ 初始化页面性能追踪
  event.context.prometheus = {
    start: Date.now(),              // 📊 总时间开始计时
    requests: {},                   // 📊 API请求记录容器
    onRequest: ({ request }) => {   // 🎣 API请求开始回调
      // API级过滤：排除内部请求
      if (isInternalRequest(request)) return
      
      // 记录API请求开始时间
      event.context.prometheus.requests[request.url] = {
        start: Date.now(),
        end: Date.now()
      }
    },
    onResponse: ({ response }) => { // 🎣 API响应完成回调
      // 更新API请求结束时间
      if (event.context.prometheus.requests[response.url]) {
        event.context.prometheus.requests[response.url].end = Date.now()
      }
    }
  }
  
  // 🔗 注册拦截器监听器（仅限当前请求）
  interceptor.on('request', event.context.prometheus.onRequest)
  interceptor.on('response', event.context.prometheus.onResponse)
})
```

**关键理解点**:

1. **两层过滤逻辑**:
   - **第一层**: 页面级过滤 - 决定是否监控这个页面访问
   - **第二层**: API级过滤 - 决定统计哪些API请求

2. **动态监听器注册**: 
   - 每个页面请求都有独立的监听器实例
   - 避免不同页面请求之间的数据混淆

#### Phase 3: 响应完成处理

```typescript
nitroApp.hooks.hook('afterResponse', (event) => {
  if (!event.context.prometheus) return
  
  // 🧹 清理监听器，防止内存泄漏
  interceptor.off('request', event.context.prometheus.onRequest)
  interceptor.off('response', event.context.prometheus.onResponse)
  
  // 🔍 获取路径并过滤非页面请求
  const url = getRequestURL(event)
  const route = url.pathname
  
  if (
    route.startsWith('/api/') ||
    route.startsWith('/_nuxt/') ||
    route.startsWith('/favicon.ico') ||
    route.startsWith('/metrics') ||
    route.startsWith('/health') ||
    (route.includes('.') && !route.endsWith('/'))
  ) {
    return
  }
  
  // 🧮 计算性能数据
  const times = calculatePageTimes(
    event.context.prometheus.start,      // 总时间起点
    event.context.prometheus.requests    // API请求记录
  )
  
  // 📊 记录到 Prometheus 指标（仅性能数据，无计数）
  recordPageMetrics(route, times, statusCode)
  
  // 📝 输出性能日志
  console.log(`📊 [Page Metrics] ${route}:`, {
    total: `${times.total.toFixed(2)}ms`,
    render: `${times.render.toFixed(2)}ms`, 
    request: `${times.request.toFixed(2)}ms`,
    apiCalls: Object.keys(event.context.prometheus.requests).length
  })
})
```

**核心处理逻辑**:

1. **监听器清理**: 防止内存泄漏
2. **时间计算**: 调用 `calculatePageTimes` 进行复杂的时间分析
3. **指标记录**: 写入 Prometheus 各类指标
4. **日志输出**: 便于调试和监控

#### Phase 4: 时间计算算法

```typescript
// utils/metrics.ts - calculatePageTimes 函数
export function calculatePageTimes(totalStart: number, requests: Record<string, { start: number; end: number }>) {
  // 📊 计算总时间
  const totalTime = Date.now() - totalStart
  
  // 📊 计算API时间（处理并发重叠）
  let requestTime = 0
  const requestList = Object.values(requests)
  
  if (requestList.length > 0) {
    // 🔄 排序请求时间段
    const sortedRequests = requestList.sort((a, b) => a.start - b.start)
    const mergedRanges = []
    
    // 🧩 合并重叠的时间段
    let current = sortedRequests[0]
    for (let i = 1; i < sortedRequests.length; i++) {
      const next = sortedRequests[i]
      if (current.end >= next.start) {
        // 重叠：合并时间段
        current.end = Math.max(current.end, next.end)
      } else {
        // 不重叠：添加到结果
        mergedRanges.push(current)
        current = next
      }
    }
    mergedRanges.push(current)
    
    // 📊 计算合并后的总API时间
    requestTime = mergedRanges.reduce((total, range) => {
      return total + (range.end - range.start)
    }, 0)
  }
  
  // 📊 计算纯渲染时间
  const renderTime = Math.max(0, totalTime - requestTime)
  
  return { total: totalTime, request: requestTime, render: renderTime }
}
```

**算法亮点**:

1. **重叠处理**: 正确处理并发API请求，避免时间重复计算
2. **时间分离**: 准确分离出纯渲染时间和API请求时间
3. **边界处理**: 使用 `Math.max(0, ...)` 确保时间不会为负数

### 错误处理和资源清理

```typescript
// 错误处理
nitroApp.hooks.hook('error', (error, { event }) => {
  // 清理监听器
  if (event?.context.prometheus) {
    interceptor.off('request', event.context.prometheus.onRequest)
    interceptor.off('response', event.context.prometheus.onResponse)
  }
})

// 优雅关闭
process.on('SIGINT', () => {
  interceptor.dispose()
  process.exit(0)
})
```

## 🎯 使用场景和实际效果

### 监控场景示例

当用户访问 `/test-api` 页面时：

```
🔄 用户请求: GET /test-api
├── ✅ 通过页面过滤，开始监控
├── 📊 记录总时间起点: t0 = Date.now()
│
🌐 SSR 执行过程:
├── useFetch('https://jsonplaceholder.typicode.com/users/1')
│   ├── 📡 拦截器捕获请求: t1 = Date.now()
│   ├── HTTP 请求执行... (150ms)
│   └── ✅ 拦截器捕获响应: t2 = Date.now()
│
├── useFetch('https://jsonplaceholder.typicode.com/posts/1') 
│   ├── 📡 拦截器捕获请求: t3 = Date.now() 
│   ├── HTTP 请求执行... (140ms)
│   └── ✅ 拦截器捕获响应: t4 = Date.now()
│
📄 页面渲染完成: t5 = Date.now()
│
📊 性能计算:
├── Total Time: t5 - t0 = 500ms
├── API Time: (t2-t1) + (t4-t3) = 290ms (处理重叠)
├── Render Time: 500 - 290 = 210ms
└── API Calls: 2
```

### 预期输出

```bash
✅ Prometheus metrics initialized
✅ Request interceptor started
📡 [API Request Start] GET https://jsonplaceholder.typicode.com/users/1
✅ [API Response] 200 https://jsonplaceholder.typicode.com/users/1 (150ms)
📡 [API Request Start] GET https://jsonplaceholder.typicode.com/posts/1  
✅ [API Response] 200 https://jsonplaceholder.typicode.com/posts/1 (140ms)
📊 [Page Metrics] /test-api: {
  total: "500.00ms",
  render: "210.00ms",
  request: "290.00ms", 
  apiCalls: 2,
  status: 200
}
```

## 📈 指标查看

访问 `http://localhost:3000/metrics` 可以看到类似输出：

```prometheus
# HELP nuxt_page_total_duration_milliseconds Total page processing time in milliseconds (render + requests)
# TYPE nuxt_page_total_duration_milliseconds histogram
nuxt_page_total_duration_milliseconds_bucket{le="100",route="/test-api"} 0
nuxt_page_total_duration_milliseconds_bucket{le="500",route="/test-api"} 1
nuxt_page_total_duration_milliseconds_sum{route="/test-api"} 500
nuxt_page_total_duration_milliseconds_count{route="/test-api"} 1

# HELP nuxt_page_render_time_current_milliseconds Current page render time in milliseconds
# TYPE nuxt_page_render_time_current_milliseconds gauge
nuxt_page_render_time_current_milliseconds{route="/test-api"} 210

# HELP nuxt_page_request_time_current_milliseconds Current page API request time in milliseconds
# TYPE nuxt_page_request_time_current_milliseconds gauge
nuxt_page_request_time_current_milliseconds{route="/test-api"} 290
```

## 🎯 总结

这个监控系统的核心价值在于：

1. **精确分离**: 准确区分渲染时间和API请求时间
2. **智能过滤**: 多层过滤机制，只监控有意义的指标
3. **并发处理**: 正确处理并发API请求的时间计算
4. **资源管理**: 完善的监听器清理机制，避免内存泄漏
5. **专注性能**: 提供 Histogram、Gauge 指标，专注性能监控而非访问计数
6. **避免重复**: 不统计页面访问次数，避免 Nuxt SSR/Hydration 的重复计数问题

通过这套系统，开发者可以清晰了解每个页面的性能瓶颈，判断问题是出在外部API依赖还是页面渲染逻辑上，为性能优化提供精确的数据支撑。
