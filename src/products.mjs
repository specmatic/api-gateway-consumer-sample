export function productsClient(baseUrl, apiKey) {
  async function send(method, path, product) {
    const headers = {'Content-Type': 'application/json'}
    if (apiKey) headers.Authorization = apiKey
    const response = await fetch(new URL(path, baseUrl), {
      method, headers, body: JSON.stringify(product), signal: AbortSignal.timeout(5000), redirect: "error"
    })
    if (!response.ok) {
      await response.body?.cancel()
      throw new GatewayError(response.status)
    }
    return response.json()
  }
  return {
    create: product => send('POST', '/products', product),
    update: (id, product) => send('PUT', '/products/' + encodeURIComponent(id), product)
  }
}

export class GatewayError extends Error {
  constructor(status) {
    super(`Products gateway returned ${status}`)
    this.status = status
  }
}
