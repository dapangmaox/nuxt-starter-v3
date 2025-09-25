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
        <li>HTTP request statistics (built-in)</li>
      </ul>
    </div>

    <div class="bg-green-50 p-4 rounded">
      <h2 class="font-semibold mb-2">View Metrics:</h2>
      <p>Access the metrics endpoint: 
        <a href="/api/metrics" target="_blank" class="text-blue-500 hover:underline">
          /api/metrics
        </a>
      </p>
    </div>
  </div>
</template>
