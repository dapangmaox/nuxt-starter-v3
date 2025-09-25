import { register } from '~/utils/metrics'

export default defineEventHandler(async (event) => {
  try {
    const data = await register.metrics()
    setHeader(event, 'Content-Type', register.contentType)
    return data
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to generate metrics'
    })
  }
})
