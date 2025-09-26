import { defineNuxtModule, addServerHandler, addServerPlugin, createResolver } from '@nuxt/kit'

// 配置接口
export interface PrometheusOptions {
  /**
   * Prometheus metrics 端点路径
   * @default '/metrics'
   */
  prometheusPath?: string
  
  /**
   * 是否启用详细日志
   * @default false
   */
  verbose?: boolean
  
  /**
   * 是否监控 HTTP 请求
   * @default true
   */
  httpMetrics?: boolean
  
  /**
   * 是否监控 SSR 页面渲染
   * @default true
   */
  ssrMetrics?: boolean
  
  /**
   * 是否监控客户端路由切换
   * @default true
   */
  clientRouterMetrics?: boolean
}

export default defineNuxtModule<PrometheusOptions>({
  meta: {
    name: 'prometheus',
    version: '1.0.0',
    configKey: 'prometheus',
    compatibility: {
      nuxt: '^3.0.0'
    }
  },
  defaults: {
    prometheusPath: '/metrics',
    verbose: false,
    httpMetrics: true,
    ssrMetrics: true,
    clientRouterMetrics: true
  },
  async setup(options, nuxt) {
    const { resolve } = createResolver(import.meta.url)
    
    // 将选项添加到运行时配置
    nuxt.options.runtimeConfig.prometheus = {
      httpMetrics: options.httpMetrics ?? true,
      ssrMetrics: options.ssrMetrics ?? true,
      clientRouterMetrics: options.clientRouterMetrics ?? true
    } as any
    
    // 注册服务端插件 (初始化 Prometheus)
    addServerPlugin(resolve('../../server/plugins/prometheus'))
    
    // 注册 metrics handler
    addServerHandler({
      route: options.prometheusPath,
      method: 'get',
      handler: resolve('../../server/handlers/metrics')
    })
    
    // HTTP 中间件通过文件系统自动注册 (server/middleware/http-metrics.ts)
    
    if (options.verbose) {
      console.log(`✅ Prometheus module loaded`)
      console.log(`📊 Metrics endpoint: ${options.prometheusPath}`)
      console.log(`🔍 HTTP metrics: ${options.httpMetrics ? 'enabled' : 'disabled'}`)
      console.log(`📄 SSR metrics: ${options.ssrMetrics ? 'enabled' : 'disabled'}`)
      console.log(`🧭 Client router metrics: ${options.clientRouterMetrics ? 'enabled' : 'disabled'}`)
    }
  }
})
