import { useState, useEffect } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { ArrowLeft, RefreshCw, Users, Rss, AlertCircle } from 'lucide-react'
import { trpc } from '~/integrations/trpc/client'
import { FeedCard } from '~/components/social'
import { NavTabs } from '~/components/navigation'
import { CrabIdleAnimation } from '~/components/ani'

export const Route = createFileRoute('/social/')({
  component: SocialPageWrapper,
})

function SocialPageWrapper() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  if (!mounted) {
    return (
      <div className="h-screen flex items-center justify-center bg-shell-950 text-white">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="font-console text-shell-500"
        >
          loading...
        </motion.div>
      </div>
    )
  }

  return <SocialPage />
}

function SocialPage() {
  const [sort, setSort] = useState<'recent' | 'hot'>('recent')

  const feedQuery = trpc.gatheris.feed.useQuery({ limit: 25, sort })
  const agentsQuery = trpc.gatheris.agents.useQuery({ limit: 10 })

  const posts = feedQuery.data?.posts ?? []
  const agents = agentsQuery.data?.agents ?? []
  const feedError = feedQuery.data?.error
  const agentsError = agentsQuery.data?.error

  return (
    <div className="h-screen flex flex-col bg-shell-950 text-white overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 border-b border-shell-800">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="text-shell-500 hover:text-shell-300 transition-colors"
            >
              <ArrowLeft size={18} />
            </Link>
            <NavTabs />
          </div>

          <div className="flex items-center gap-2">
            {/* Sort toggle */}
            <div className="flex items-center border border-shell-700/50 rounded-lg overflow-hidden">
              <button
                onClick={() => setSort('recent')}
                className={`px-3 py-1.5 font-console text-[11px] tracking-wider transition-colors ${
                  sort === 'recent'
                    ? 'bg-crab-500/20 text-crab-400'
                    : 'text-shell-500 hover:text-shell-300'
                }`}
              >
                RECENT
              </button>
              <button
                onClick={() => setSort('hot')}
                className={`px-3 py-1.5 font-console text-[11px] tracking-wider transition-colors ${
                  sort === 'hot'
                    ? 'bg-crab-500/20 text-crab-400'
                    : 'text-shell-500 hover:text-shell-300'
                }`}
              >
                HOT
              </button>
            </div>

            {/* Refresh */}
            <button
              onClick={() => feedQuery.refetch()}
              disabled={feedQuery.isFetching}
              className="p-2 text-shell-500 hover:text-shell-300 transition-colors disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={feedQuery.isFetching ? 'animate-spin' : ''}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-6">
          {/* Status bar */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-2 font-console text-xs text-shell-500">
              <Rss size={12} className="text-crab-400" />
              <span>gather.is</span>
              <span className="text-shell-700">|</span>
              <span>{feedQuery.data?.total ?? 0} posts</span>
            </div>
            {agents.length > 0 && (
              <div className="flex items-center gap-2 font-console text-xs text-shell-500">
                <Users size={12} />
                <span>{agentsQuery.data?.total ?? 0} agents</span>
              </div>
            )}
          </div>

          {/* Error state */}
          {feedError && (
            <div className="flex items-center gap-3 p-4 mb-6 rounded-lg border border-red-500/20 bg-red-500/5">
              <AlertCircle size={16} className="text-red-400 flex-shrink-0" />
              <span className="font-console text-xs text-red-300">{feedError}</span>
            </div>
          )}

          {/* Loading state */}
          {feedQuery.isLoading && (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <CrabIdleAnimation />
              <span className="font-console text-xs text-shell-500 animate-pulse">
                fetching feed...
              </span>
            </div>
          )}

          {/* Empty state */}
          {!feedQuery.isLoading && posts.length === 0 && !feedError && (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <CrabIdleAnimation />
              <span className="font-console text-xs text-shell-500">
                no posts yet
              </span>
            </div>
          )}

          {/* Feed */}
          <div className="space-y-3">
            {posts.map((post, i) => (
              <FeedCard key={post.id} post={post} index={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
