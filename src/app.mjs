import express from 'express'
import { productsClient, GatewayError } from './products.mjs'

export function createApp({
  gatewayUrl = process.env.GATEWAY_URL ?? 'http://127.0.0.1:9000',
  apiKey = process.env.PRODUCTS_API_KEY
} = {}) {
  const app = express()
  const products = productsClient(gatewayUrl, apiKey)

  app.get('/health', (req, res) => res.json({ready: true}))
  app.use(express.json())
  app.post('/catalog/products', async (req, res) => {
    res.json(await products.create(req.body))
  })
  app.put('/catalog/products/:id', async (req, res) => {
    res.json(await products.update(req.params.id, req.body))
  })
  app.use((err, req, res, next) => {
    if (err instanceof GatewayError) {
      return res.status(err.status).json({error: 'Products gateway rejected the request'})
    }
    if (err.status) return res.status(err.status).json({error: 'Invalid request'})
    res.status(502).json({error: 'Products gateway unavailable'})
  })
  return app
}
