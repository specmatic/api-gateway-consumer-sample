import { before, after, test } from 'node:test'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { GenericContainer, Wait } from 'testcontainers'
import { createApp } from '../src/app.mjs'

let gateway
before(async () => { gateway = await startMock() })
after(async () => { await gateway?.mock.stop({timeout: 30_000}) })

async function catalog(t) {
  const server = createApp({gatewayUrl: gateway.url, apiKey: 'example-api-key'}).listen(0, '127.0.0.1')
  t.after(() => server.close())
  await once(server, 'listening')
  const url = `http://127.0.0.1:${server.address().port}/catalog/products`
  return async (body, id) => {
    const response = await fetch(id == null ? url : url + '/' + id, {
      method: id == null ? 'POST' : 'PUT',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(body)
    })
    return {status: response.status, body: await response.json()}
  }
}

const table = {name: 'Small Steel Table', cost: 468}

for (const [pathId, product, id] of [['1', {name: 'Artificial Lamp', cost: 100}, 1], ['956', table, 207]]) {
  test('return the updated details for product ' + pathId, async t => {
    const send = await catalog(t)
    assert.deepEqual(await send(product, pathId), {status: 200, body: {id, ...product}})
  })
}

test('create a product and return its ID', async t => {
  const send = await catalog(t)
  const response = await send({name: 'Wooden Sofa', cost: 300})
  assert.equal(response.status, 200)
  assert.ok(Number.isInteger(response.body.id))
})

async function startMock() {
  const reports = resolve('build/reports/specmatic')
  await mkdir(reports, {recursive: true})
  const mock = await new GenericContainer('specmatic/specmatic:latest')
    .withCommand(['mock'])
    .withBindMounts([{source: reports, target: '/usr/src/app/build/reports/specmatic'}])
    .withEnvironment({MOCK_URL: 'http://0.0.0.0:9000'})
    .withCopyFilesToContainer([
      {source: resolve('specmatic.yaml'), target: '/usr/src/app/specmatic.yaml'}
    ])
    .withStartupTimeout(180_000)
    .withLogConsumer(stream => {
      stream.on('data', chunk => process.stdout.write(chunk))
      stream.on('err', chunk => process.stderr.write(chunk))
    })
    .withExposedPorts(9000)
    .withWaitStrategy(Wait.forLogMessage('Mock server is running'))
    .start()
  return {mock, url: `http://${mock.getHost()}:${mock.getMappedPort(9000)}`}
}
