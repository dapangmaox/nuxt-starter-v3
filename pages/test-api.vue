<template>
  <div>
    <h1 class="text-2xl font-bold mb-4">API Request Monitoring Test</h1>
    <p class="mb-4">这个页面会在 SSR 期间发起 API 请求来测试性能监控功能。</p>
    
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="bg-blue-50 p-4 rounded">
        <h2 class="font-semibold mb-2">模拟数据（来自 JSONPlaceholder）:</h2>
        <div v-if="pending" class="text-gray-600">加载中...</div>
        <div v-else>
          <p><strong>用户:</strong> {{ user?.name }}</p>
          <p><strong>Email:</strong> {{ user?.email }}</p>
          <p><strong>公司:</strong> {{ user?.company?.name }}</p>
        </div>
      </div>

      <div class="bg-green-50 p-4 rounded">
        <h2 class="font-semibold mb-2">Post 数据:</h2>
        <div v-if="postPending" class="text-gray-600">加载中...</div>
        <div v-else>
          <p><strong>标题:</strong> {{ post?.title }}</p>
          <p><strong>内容:</strong> {{ post?.body?.substring(0, 100) }}...</p>
        </div>
      </div>
    </div>

    <div class="mt-6 p-4 bg-yellow-50 rounded">
      <h2 class="font-semibold mb-2">监控说明:</h2>
      <ul class="list-disc pl-5 space-y-1 text-sm">
        <li>这个页面会在 SSR 期间发起 2 个外部 API 请求</li>
        <li>请求会被拦截器捕获并记录到性能指标中</li>
        <li>查看服务端控制台可以看到请求日志</li>
        <li>访问 <a href="/metrics" class="text-blue-500 underline" target="_blank">/metrics</a> 查看具体指标</li>
      </ul>
    </div>
  </div>
</template>

<script setup>
// 在 SSR 期间发起多个 API 请求
const { data: user, pending } = await useFetch('https://jsonplaceholder.typicode.com/users/1')
const { data: post, pending: postPending } = await useFetch('https://jsonplaceholder.typicode.com/posts/1')

// 设置页面元数据
useHead({
  title: 'API Request Monitoring Test'
})
</script>
