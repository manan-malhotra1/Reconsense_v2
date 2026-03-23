/**
 * Serves the built frontend and proxies /api to the backend.
 * Backend runs on BACKEND_PORT (default 3001), frontend on FRONTEND_PORT (default 3000).
 * If port 3001 is already in use, the backend is not spawned (use existing process).
 *
 * Usage: run from repo root after `npm run build`.
 */

import { spawn } from 'child_process'
import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'
import net from 'net'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DIST = path.join(ROOT, 'frontend', 'dist')
const BACKEND_PORT = Number(process.env.BACKEND_PORT) || 3001
const FRONTEND_PORT = Number(process.env.FRONTEND_PORT) || 3000

let backendProcess = null

/** Returns true if something is listening on the port. */
function isPortInUse(port) {
  return new Promise((resolve) => {
    const s = net.createConnection(port, '127.0.0.1', () => {
      s.destroy()
      resolve(true)
    })
    s.on('error', () => resolve(false))
  })
}

function startBackend() {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(path.join(ROOT, 'backend', 'server.js'))) {
      reject(new Error('backend/server.js not found. Run from repo root.'))
      return
    }
    backendProcess = spawn('node', ['server.js'], {
      cwd: path.join(ROOT, 'backend'),
      stdio: 'inherit',
      env: { ...process.env, PORT: String(BACKEND_PORT) },
    })
    backendProcess.on('error', reject)
    backendProcess.on('exit', (code, signal) => {
      if (code !== 0 && code !== null) process.exitCode = code
      if (signal) backendProcess = null
    })
    // Give backend a moment to bind
    setTimeout(resolve, 800)
  })
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

async function proxyToBackend(req, res) {
  const url = `http://127.0.0.1:${BACKEND_PORT}${req.originalUrl}`
  const headers = { ...req.headers, host: `127.0.0.1:${BACKEND_PORT}` }
  delete headers.referer
  const hasBody = req.method !== 'GET' && req.method !== 'HEAD'
  const body = hasBody ? await readBody(req) : undefined
  try {
    const r = await fetch(url, {
      method: req.method,
      headers,
      body,
    })
    const contentType = r.headers.get('content-type')
    if (contentType) res.setHeader('content-type', contentType)
    res.status(r.status)
    const buf = await r.arrayBuffer()
    res.end(Buffer.from(buf))
  } catch (e) {
    res.status(502).json({ error: 'Backend unreachable', message: e.message })
  }
}

async function main() {
  if (!fs.existsSync(DIST)) {
    console.error('Frontend build not found. Run: npm run build')
    process.exit(1)
  }

  const backendAlreadyUp = await isPortInUse(BACKEND_PORT)
  if (backendAlreadyUp) {
    console.log(`Backend already running on http://localhost:${BACKEND_PORT} (skipping spawn)`)
  } else {
    await startBackend()
    console.log(`Backend started on http://localhost:${BACKEND_PORT}`)
  }

  const app = express()
  app.use('/api', (req, res) => proxyToBackend(req, res))
  app.use(express.static(DIST))
  app.get('*', (req, res) => {
    res.sendFile(path.join(DIST, 'index.html'))
  })

  app.listen(FRONTEND_PORT, () => {
    console.log(`Frontend served at http://localhost:${FRONTEND_PORT}`)
    console.log('API requests /api/* are proxied to the backend.')
  })
}

function shutdown() {
  if (backendProcess) {
    backendProcess.kill()
    console.log('Backend stopped.')
  }
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
