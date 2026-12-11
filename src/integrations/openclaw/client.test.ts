import assert from 'node:assert/strict'
import { once } from 'node:events'
import test from 'node:test'
import { WebSocketServer } from 'ws'
import { ClawdbotClient } from './client.ts'
import type { HelloOk } from './protocol.ts'

test('concurrent connects wait for the same gateway handshake', async (t) => {
  const gateway = new WebSocketServer({ host: '127.0.0.1', port: 0 })
  let client: ClawdbotClient | undefined
  t.after(async () => {
    client?.disconnect()
    for (const socket of gateway.clients) socket.terminate()
    await new Promise<void>((resolve, reject) => {
      gateway.close((err) => (err ? reject(err) : resolve()))
    })
  })
  await once(gateway, 'listening')
  const address = gateway.address()
  assert(address && typeof address !== 'string')

  client = new ClawdbotClient(`ws://127.0.0.1:${address.port}`)
  const gatewayConnection = once(gateway, 'connection')
  const first = client.connect()
  const second = client.connect()
  const responses = Promise.all([first, second])
  const [socket] = await gatewayConnection
  const hello: HelloOk = {
    type: 'hello-ok',
    protocol: 4,
    features: { methods: ['sessions.list'], events: [] },
    snapshot: { presence: [], health: {}, stateVersion: { presence: 0, health: 0 } },
  }
  socket.send(JSON.stringify(hello))

  assert.deepEqual(await responses, [hello, hello])
  assert.equal(client.connected, true)
})

test('a failed WebSocket constructor does not make the next connect succeed', async () => {
  const client = new ClawdbotClient('not a gateway URL')

  await assert.rejects(client.connect(), /Failed to create WebSocket/)
  await assert.rejects(client.connect(), /Failed to create WebSocket/)
  assert.equal(client.connected, false)
})
