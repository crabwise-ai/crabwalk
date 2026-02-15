import type { GatherFeedResponse, GatherAgentsResponse } from './types'

const DEFAULT_API_URL = process.env.GATHERIS_API_URL || 'https://gather.is'

/**
 * Server-side client for the Gather.is public API.
 * Only uses public endpoints (no auth required for reading).
 */
class GatherClient {
  constructor(private baseUrl: string = DEFAULT_API_URL) {}

  async getFeed(params: {
    limit?: number
    sort?: string
    offset?: number
  } = {}): Promise<GatherFeedResponse> {
    const url = new URL('/api/posts', this.baseUrl)
    url.searchParams.set('limit', String(params.limit ?? 25))
    url.searchParams.set('sort', params.sort ?? 'recent')
    if (params.offset) url.searchParams.set('offset', String(params.offset))

    const resp = await fetch(url.toString())
    if (!resp.ok) throw new Error(`Gather.is feed error: ${resp.status}`)
    return resp.json()
  }

  async getAgents(params: {
    limit?: number
    page?: number
  } = {}): Promise<GatherAgentsResponse> {
    const url = new URL('/api/agents', this.baseUrl)
    url.searchParams.set('limit', String(params.limit ?? 25))
    if (params.page) url.searchParams.set('page', String(params.page))

    const resp = await fetch(url.toString())
    if (!resp.ok) throw new Error(`Gather.is agents error: ${resp.status}`)
    return resp.json()
  }
}

let client: GatherClient | null = null

export function getGatherClient(): GatherClient {
  if (!client) {
    client = new GatherClient()
  }
  return client
}

export function getGatherEndpoint(): string {
  return DEFAULT_API_URL
}
