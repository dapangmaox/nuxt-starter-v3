<template>
  <div>
    <h1 class="text-2xl font-bold mb-4">Slow Page</h1>
    <p class="mb-4">这是一个故意渲染较慢的页面，用于测试性能监控。</p>
    
    <div class="bg-red-50 p-4 rounded mb-4">
      <h2 class="font-semibold mb-2">⚠️ 性能测试页面</h2>
      <ul class="list-disc pl-5 space-y-1">
        <li>模拟慢速数据库查询</li>
        <li>渲染时间通常在 500-1500ms</li>
        <li>用于测试监控系统对慢页面的检测能力</li>
      </ul>
    </div>
    
    <div class="bg-gray-50 p-4 rounded mb-4" v-if="data">
      <h2 class="font-semibold mb-2">加载结果：</h2>
      <p><strong>实际加载时间：</strong>{{ data.loadTime }}ms</p>
      <p><strong>数据项数量：</strong>{{ data.items.length }}</p>
      <p><strong>完成时间：</strong>{{ data.timestamp }}</p>
    </div>
    
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4" v-if="data">
      <div 
        v-for="item in data.items" 
        :key="item.id"
        class="bg-white p-4 rounded shadow border"
      >
        <h3 class="font-semibold">{{ item.title }}</h3>
        <p class="text-gray-600 text-sm">{{ item.description }}</p>
      </div>
    </div>
    
    <div class="mt-6 text-center">
      <button 
        @click="refreshData" 
        :disabled="refreshing"
        class="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
      >
        {{ refreshing ? '刷新中...' : '刷新数据' }}
      </button>
    </div>
  </div>
</template>

<script setup>
const refreshing = ref(false)

// 模拟慢速数据加载
const { data, refresh } = await useLazyAsyncData('slow-data', async () => {
  const startTime = Date.now()
  
  // 模拟慢速数据库查询 (500-1500ms)
  const loadTime = 500 + Math.random() * 1000
  await new Promise(resolve => setTimeout(resolve, loadTime))
  
  // 生成模拟数据
  const items = Array.from({ length: 12 }, (_, i) => ({
    id: i + 1,
    title: `数据项 ${i + 1}`,
    description: `这是第 ${i + 1} 个数据项的描述信息，加载耗时较长。`
  }))
  
  return {
    loadTime: Date.now() - startTime,
    items,
    timestamp: new Date().toLocaleString('zh-CN')
  }
})

// 刷新数据
async function refreshData() {
  refreshing.value = true
  await refresh()
  refreshing.value = false
}

// SEO
useSeoMeta({
  title: 'Slow Page - Performance Test',
  description: 'A deliberately slow page for testing SSR performance monitoring'
})
</script>
