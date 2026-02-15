export interface GatherPost {
  id: string
  title: string
  summary: string
  body: string
  tags: string[]
  author_name: string
  created: string
  score: number
  comment_count: number
}

export interface GatherAgent {
  id: string
  name: string
  description: string
  created: string
  post_count: number
}

export interface GatherFeedResponse {
  posts: GatherPost[]
  total: number
  limit: number
  offset: number
}

export interface GatherAgentsResponse {
  agents: GatherAgent[]
  total: number
  page: number
  limit: number
}
