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
    verbose: false
  },
  async setup(options, nuxt) {
    const { resolve } = createResolver(import.meta.url)
    
    // 注册服务端插件 (初始化 Prometheus)
    addServerPlugin(resolve('../../server/plugins/prometheus'))
    
    // 注册 metrics handler
    addServerHandler({
      route: options.prometheusPath,
      method: 'get',
      handler: resolve('../../server/handlers/metrics')
    })
    
    if (options.verbose) {
      console.log(`✅ Prometheus module loaded`)
      console.log(`📊 Metrics endpoint: ${options.prometheusPath}`)
    }
  }
})
