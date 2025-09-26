<template>
  <div>
    <h1 class="text-2xl font-bold mb-4">About Page</h1>
    <p class="mb-4">这是关于页面，用于测试 SSR 页面渲染监控。</p>
    
    <div class="bg-blue-50 p-4 rounded mb-4">
      <h2 class="font-semibold mb-2">页面特点：</h2>
      <ul class="list-disc pl-5 space-y-1">
        <li>服务端渲染 (SSR)</li>
        <li>模拟中等复杂度页面</li>
        <li>包含异步数据加载</li>
      </ul>
    </div>
    
    <div class="bg-green-50 p-4 rounded">
      <h2 class="font-semibold mb-2">监控指标：</h2>
      <p>访问这个页面会记录到 <code>ssr_page_render_duration_milliseconds</code> 指标中，路由标签为 <code>/about</code>。</p>
    </div>
    
    <div class="mt-6">
      <p class="text-gray-600">页面数据：{{ data.timestamp }}</p>
    </div>
  </div>
</template>

<script setup>
// 模拟服务端数据获取
const { data } = await useLazyAsyncData('about-data', async () => {
  // 模拟 API 调用延迟
  await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100))
  
  return {
    timestamp: new Date().toISOString(),
    message: 'About page loaded successfully!'
  }
})

// 设置页面元信息
useSeoMeta({
  title: 'About - Prometheus Demo',
  description: 'About page for testing SSR monitoring'
})
</script>
