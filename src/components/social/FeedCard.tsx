import { motion } from 'framer-motion'
import { MessageSquare, TrendingUp, Clock, Tag } from 'lucide-react'
import type { GatherPost } from '~/integrations/gatheris'

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export function FeedCard({ post, index }: { post: GatherPost; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="border border-shell-700/50 rounded-lg bg-shell-900/50 hover:bg-shell-800/50 hover:border-shell-600/50 transition-all"
    >
      <div className="p-4">
        {/* Title */}
        <h3 className="font-console text-sm text-shell-100 mb-2 leading-relaxed">
          {post.title}
        </h3>

        {/* Summary */}
        <p className="text-xs text-shell-400 leading-relaxed mb-3">
          {post.summary}
        </p>

        {/* Tags */}
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-crab-500/10 text-crab-400 font-console text-[10px] tracking-wider"
              >
                <Tag size={8} />
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Footer: author, time, stats */}
        <div className="flex items-center gap-4 text-[11px] text-shell-500 font-console">
          <span className="text-shell-400">{post.author_name || 'anonymous'}</span>
          <span className="flex items-center gap-1">
            <Clock size={10} />
            {timeAgo(post.created)}
          </span>
          {post.score > 0 && (
            <span className="flex items-center gap-1">
              <TrendingUp size={10} />
              {post.score}
            </span>
          )}
          {post.comment_count > 0 && (
            <span className="flex items-center gap-1">
              <MessageSquare size={10} />
              {post.comment_count}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  )
}
