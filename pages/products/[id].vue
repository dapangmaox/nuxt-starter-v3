<template>
  <div>
    <h1 class="text-2xl font-bold mb-4">Product Details</h1>
    <p class="mb-4">产品 ID: <span class="font-mono bg-gray-100 px-2 py-1 rounded">{{ $route.params.id }}</span></p>
    
    <div class="bg-yellow-50 p-4 rounded mb-4">
      <h2 class="font-semibold mb-2">动态路由测试：</h2>
      <ul class="list-disc pl-5 space-y-1">
        <li>URL: <code>/products/{{ $route.params.id }}</code></li>
        <li>监控路由: <code>/products/:id</code> (参数化)</li>
        <li>测试不同 ID 的页面渲染时间</li>
      </ul>
    </div>
    
    <div class="bg-green-50 p-4 rounded mb-4" v-if="data">
      <h2 class="font-semibold mb-2">产品信息：</h2>
      <p><strong>名称：</strong>{{ data.name }}</p>
      <p><strong>价格：</strong>{{ data.price }}</p>
      <p><strong>加载时间：</strong>{{ data.loadTime }}ms</p>
    </div>
    
    <div class="space-x-4">
      <NuxtLink 
        :to="`/products/${randomId}`" 
        class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
      >
        随机产品
      </NuxtLink>
      
      <NuxtLink 
        to="/"
        class="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
      >
        返回首页
      </NuxtLink>
    </div>
  </div>
</template>

<script setup>
const route = useRoute()
const productId = route.params.id

// 模拟产品数据获取
const { data } = await useLazyAsyncData(`product-${productId}`, async () => {
  const startTime = Date.now()
  
  // 模拟不同产品的不同加载时间
  const loadTime = 20 + Math.random() * 200 + (productId.toString().length * 10)
  await new Promise(resolve => setTimeout(resolve, loadTime))
  
  return {
    name: `Product ${productId}`,
    price: `$${(Math.random() * 1000).toFixed(2)}`,
    loadTime: Date.now() - startTime
  }
})

// 生成随机产品 ID
const randomId = computed(() => Math.floor(Math.random() * 1000) + 1)

// SEO
useSeoMeta({
  title: `Product ${productId} - Prometheus Demo`,
  description: `Product details for item ${productId}`
})
</script>
