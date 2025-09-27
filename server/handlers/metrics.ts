import { defineEventHandler } from 'h3'
import { register } from '~/utils/metrics'

export default defineEventHandler(async (event) => {
  try {
    const data = await register.metrics()
    event.node.res.setHeader('Content-Type', register.contentType)
    event.node.res.end(data)
  }
  catch (e) {
    event.node.res.statusCode = 500
    event.node.res.end(e)
  }
})