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
        <li><strong>HTTP request duration & count</strong> (自定义监控)</li>
      </ul>
    </div>

    <div class="bg-yellow-50 p-4 rounded mb-4">
      <h2 class="font-semibold mb-2">Test HTTP Monitoring:</h2>
      <button 
        @click="testApi" 
        class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 mr-2"
      >
        Test Demo API
      </button>
      <span v-if="apiResult" class="text-sm text-gray-600">{{ apiResult }}</span>
    </div>

    <div class="bg-green-50 p-4 rounded">
      <h2 class="font-semibold mb-2">View Metrics:</h2>
      <p>Access the metrics endpoint: 
        <a href="/metrics" target="_blank" class="text-blue-500 hover:underline">
          /metrics
        </a>
      </p>
      <p class="text-sm text-gray-600 mt-2">
        看到的指标包括：<code>http_request_duration_milliseconds</code> 和 <code>http_requests_total</code>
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
