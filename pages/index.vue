<template>
  <div>
    <h1 class="text-2xl font-bold mb-4">Prometheus Monitoring</h1>
    <p class="mb-4">This demo collects basic system metrics using Prometheus.</p>
    
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
      <div class="bg-blue-50 p-4 rounded">
        <h2 class="font-semibold mb-2">System Metrics:</h2>
        <ul class="list-disc pl-5 space-y-1 text-sm">
          <li>Node.js process memory usage</li>
          <li>CPU usage statistics</li>
          <li>Garbage collection metrics</li>
          <li>Event loop lag</li>
        </ul>
      </div>

      <div class="bg-green-50 p-4 rounded">
        <h2 class="font-semibold mb-2">Page Performance Metrics:</h2>
        <ul class="list-disc pl-5 space-y-1 text-sm">
          <li>🎯 <strong>Total Time</strong> - 页面总处理时间（毫秒）</li>
          <li>⚡ <strong>Render Time</strong> - 纯渲染时间（毫秒，不包含API）</li>
          <li>🌐 <strong>Request Time</strong> - SSR期间的API请求时间（毫秒）</li>
          <li>📊 <strong>Histogram & Gauge</strong> - 分布统计和当前值（毫秒）</li>
          <li>👥 页面访问计数（按状态码分组）</li>
        </ul>
      </div>
    </div>

    <div class="bg-yellow-50 p-4 rounded">
      <h2 class="font-semibold mb-2">View Metrics:</h2>
      <p>Access the metrics endpoint: 
        <a href="/metrics" target="_blank" class="text-blue-500 hover:underline">
          /metrics
        </a>
      </p>
      <p class="text-sm text-gray-600 mt-2">
        Look for metrics ending with <code class="bg-gray-100 px-1 rounded">_milliseconds</code>
      </p>
    </div>

    <div class="mt-4 p-4 bg-purple-50 rounded">
      <h2 class="font-semibold mb-2">测试页面:</h2>
      <p class="mb-2">访问测试页面验证 API 请求监控功能:</p>
      <a 
        href="/test-api" 
        class="inline-block px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 transition-colors"
      >
        🧪 测试 API 监控
      </a>
    </div>
  </div>
</template>
