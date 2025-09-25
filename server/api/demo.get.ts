export default defineEventHandler(async (event) => {
  // 模拟不同的响应时间
  const delay = Math.random() * 500 + 100 // 100-600ms
  await new Promise(resolve => setTimeout(resolve, delay))
  
  return {
    message: 'Demo API response',
    timestamp: new Date().toISOString(),
    processingTime: `${delay.toFixed(2)}ms`
  }
})
