import { preview } from 'vite'

export default async () => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 4175, strictPort: true } })
  return async () => {
    server.httpServer.closeAllConnections()
    await new Promise((resolve) => server.httpServer.close(resolve))
  }
}
