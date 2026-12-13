import { createApp } from './app.mjs'

const port = Number(process.env.PORT ?? 3001)
const server = createApp().listen(port, '127.0.0.1', () => {
  console.log('Listening on http://127.0.0.1:' + server.address().port)
})
