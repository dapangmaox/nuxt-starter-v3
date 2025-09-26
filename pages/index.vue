<template>
  <div>
    <h1 class="text-2xl font-bold mb-4">Prometheus Monitoring</h1>
    <p class="mb-4">This demo collects basic system metrics using Prometheus.</p>
    
    <div class="bg-blue-50 p-4 rounded mb-4">
      <h2 class="font-semibold mb-2">Available Metrics:</h2>
      <ul class="list-disc pl-5 space-y-1">
        <li>Node.js process memory usage</li>
        <li>CPU usage statistics</li>
        <li>Garbage collection metrics</li>
        <li>Event loop lag</li>
        <li><strong>HTTP API request duration & count</strong> (API 监控)</li>
        <li><strong>SSR page render duration & count</strong> (服务端页面渲染监控)</li>
        <li><strong>Client router navigation duration & count</strong> (客户端路由监控) 🆕</li>
      </ul>
    </div>

    <div class="bg-yellow-50 p-4 rounded mb-4">
      <h2 class="font-semibold mb-2">Test API Monitoring:</h2>
      <button 
        @click="testApi" 
        class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 mr-2"
      >
        Test Demo API
      </button>
      <span v-if="apiResult" class="text-sm text-gray-600">{{ apiResult }}</span>
    </div>

    <div class="bg-purple-50 p-4 rounded mb-4">
      <h2 class="font-semibold mb-2">Test Page Monitoring:</h2>
      <p class="text-sm text-gray-600 mb-3">
        <strong>直接访问</strong>：测试 SSR 渲染监控 | 
        <strong>点击导航</strong>：测试客户端路由监控
      </p>
      <div class="space-x-2 space-y-2">
        <NuxtLink 
          to="/about" 
          class="inline-block bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
        >
          About Page
        </NuxtLink>
        <NuxtLink 
          to="/products/123" 
          class="inline-block bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600"
        >
          Product Page
        </NuxtLink>
        <NuxtLink 
          to="/slow" 
          class="inline-block bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Slow Page
        </NuxtLink>
      </div>
    </div>

    <div class="bg-green-50 p-4 rounded">
      <h2 class="font-semibold mb-2">View Metrics:</h2>
      <p>Access the metrics endpoint: 
        <a href="/metrics" target="_blank" class="text-blue-500 hover:underline">
          /metrics
        </a>
      </p>
      <p class="text-sm text-gray-600 mt-2">
        <strong>API 指标：</strong><code>http_request_duration_milliseconds</code>, <code>http_requests_total</code><br>
        <strong>SSR 指标：</strong><code>ssr_page_render_duration_milliseconds</code>, <code>ssr_page_render_total</code><br>
        <strong>客户端路由：</strong><code>client_router_duration_milliseconds</code>, <code>client_router_total</code> 🆕
      </p>
    </div>
  </div>
</template>

<script setup>
const apiResult = ref('')

async function testApi() {
  try {
    apiResult.value = 'Requesting...'
    const response = await $fetch('/api/demo')
    apiResult.value = `✅ ${response.processingTime}`
  } catch (error) {
    apiResult.value = '❌ Error'
  }
}
</script>
