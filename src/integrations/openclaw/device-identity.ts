import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

export interface DeviceIdentity {
  deviceId: string
  publicKeyPem: string
  privateKeyPem: string
}

interface StoredIdentity {
  version: 1
  deviceId: string
  publicKeyPem: string
  privateKeyPem: string
  createdAtMs: number
}

export interface StoredDeviceToken {
  deviceId: string
  token: string
  role: string
  scopes: string[]
  updatedAtMs: number
}

const ED25519_SPKI_PREFIX = Buffer.from('302a300506032b6570032100', 'hex')

export function base64UrlEncode(buf: Buffer): string {
  return buf
    .toString('base64')
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/g, '')
}

function base64UrlDecode(input: string): Buffer {
  const normalized = input.replaceAll('-', '+').replaceAll('_', '/')
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
  return Buffer.from(padded, 'base64')
}

function derivePublicKeyRaw(publicKeyPem: string): Buffer {
  const key = crypto.createPublicKey(publicKeyPem)
  const spki = key.export({ type: 'spki', format: 'der' }) as Buffer
  if (
    spki.length === ED25519_SPKI_PREFIX.length + 32 &&
    spki.subarray(0, ED25519_SPKI_PREFIX.length).equals(ED25519_SPKI_PREFIX)
  ) {
    return spki.subarray(ED25519_SPKI_PREFIX.length)
  }
  return spki
}

export function deriveDeviceId(publicKeyPem: string): string {
  const raw = derivePublicKeyRaw(publicKeyPem)
  return crypto.createHash('sha256').update(raw).digest('hex')
}

export function publicKeyToBase64Url(publicKeyPem: string): string {
  return base64UrlEncode(derivePublicKeyRaw(publicKeyPem))
}

export function signPayload(privateKeyPem: string, payload: string): string {
  const key = crypto.createPrivateKey(privateKeyPem)
  const sig = crypto.sign(null, Buffer.from(payload, 'utf8'), key)
  return base64UrlEncode(sig)
}

function resolveDefaultDir(): string {
  return path.join(os.homedir(), '.crabwalk')
}

function ensureDir(filePath: string) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
}

function generateIdentity(): DeviceIdentity {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519')
  const publicKeyPem = publicKey.export({ type: 'spki', format: 'pem' }).toString()
  const privateKeyPem = privateKey
    .export({ type: 'pkcs8', format: 'pem' })
    .toString()
  const deviceId = deriveDeviceId(publicKeyPem)
  return { deviceId, publicKeyPem, privateKeyPem }
}

export function loadOrCreateDeviceIdentity(
  filePath?: string,
): DeviceIdentity {
  const resolved = filePath ?? path.join(resolveDefaultDir(), 'device.json')
  try {
    if (fs.existsSync(resolved)) {
      const raw = fs.readFileSync(resolved, 'utf8')
      const parsed = JSON.parse(raw) as StoredIdentity
      if (
        parsed?.version === 1 &&
        typeof parsed.deviceId === 'string' &&
        typeof parsed.publicKeyPem === 'string' &&
        typeof parsed.privateKeyPem === 'string'
      ) {
        const derivedId = deriveDeviceId(parsed.publicKeyPem)
        return {
          deviceId: derivedId,
          publicKeyPem: parsed.publicKeyPem,
          privateKeyPem: parsed.privateKeyPem,
        }
      }
    }
  } catch {
    // fall through to regenerate
  }

  const identity = generateIdentity()
  ensureDir(resolved)
  const stored: StoredIdentity = {
    version: 1,
    deviceId: identity.deviceId,
    publicKeyPem: identity.publicKeyPem,
    privateKeyPem: identity.privateKeyPem,
    createdAtMs: Date.now(),
  }
  fs.writeFileSync(resolved, `${JSON.stringify(stored, null, 2)}\n`, {
    mode: 0o600,
  })
  console.log(`[crabwalk] created device identity: ${identity.deviceId.slice(0, 12)}...`)
  return identity
}

export function loadDeviceToken(
  filePath?: string,
): StoredDeviceToken | null {
  const resolved = filePath ?? path.join(resolveDefaultDir(), 'device-token.json')
  try {
    if (fs.existsSync(resolved)) {
      const raw = fs.readFileSync(resolved, 'utf8')
      const parsed = JSON.parse(raw) as StoredDeviceToken
      if (parsed?.deviceId && parsed?.token) {
        return parsed
      }
    }
  } catch {
    // ignore
  }
  return null
}

export function saveDeviceToken(
  token: StoredDeviceToken,
  filePath?: string,
): void {
  const resolved = filePath ?? path.join(resolveDefaultDir(), 'device-token.json')
  ensureDir(resolved)
  fs.writeFileSync(resolved, `${JSON.stringify(token, null, 2)}\n`, {
    mode: 0o600,
  })
  console.log(`[crabwalk] saved device token for role=${token.role}`)
}
