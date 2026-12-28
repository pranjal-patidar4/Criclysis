import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMatches, useOverview } from '../api/hooks'
import { ApiErrorBanner } from '../components/ApiState'
import './UtilityPages.css'

const READ_KEY = 'criclysis_read_notifications'

interface NotificationItem {
  id: string
  title: string
  body: string
  category: string
  link?: string
}

function loadReadIds(): Set<string> {
  try {
    const raw = localStorage.getItem(READ_KEY)
    return new Set(raw ? (JSON.parse(raw) as string[]) : [])
  } catch {
    return new Set()
  }
}

function Notifications() {
  const [readIds, setReadIds] = useState<Set<string>>(loadReadIds)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')

  const overview = useOverview()
  const latestMatches = useMatches({ page: 1, limit: 5 })
  const userName = localStorage.getItem('user_name') || 'Player'

  const items = useMemo<NotificationItem[]>(() => {
    const list: NotificationItem[] = [
      {
        id: 'welcome-account',
        title: `Welcome to Criclysis, ${userName}!`,
        body: 'Explore live ball-by-ball scorecards, career stats, and head-to-head team comparisons.',
        category: 'Account',
        link: '/dashboard',
      },
    ]

    if (overview.data) {
      list.push({
        id: `db-stats-${overview.data.total_matches}`,
        title: 'Live Database Ready',
        body: `${overview.data.total_matches.toLocaleString()} matches, ${overview.data.total_players.toLocaleString()} players, and ${overview.data.total_teams.toLocaleString()} teams are indexed and searchable.`,
        category: 'System',
        link: '/matches',
      })
    }

    for (const m of latestMatches.data?.matches ?? []) {
      list.push({
        id: `match-${m.match_id}`,
        title: `Latest Match: ${m.teams}`,
        body: `${m.format || 'Match'} • ${m.date || 'Date N/A'} • ${m.venue || 'Venue N/A'}${m.winner ? ` — Winner: ${m.winner}` : ''}`,
        category: 'Match',
        link: `/matches/${m.match_id}`,
      })
    }

    return list
  }, [userName, overview.data, latestMatches.data])

  const persistRead = (next: Set<string>) => {
    setReadIds(new Set(next))
    localStorage.setItem(READ_KEY, JSON.stringify(Array.from(next)))
  }

  const markAsRead = (id: string) => {
    const next = new Set(readIds)
    next.add(id)
    persistRead(next)
  }

  const markAllRead = () => {
    const next = new Set(readIds)
    for (const item of items) next.add(item.id)
    persistRead(next)
  }

  const visibleItems =
    filter === 'unread' ? items.filter((i) => !readIds.has(i.id)) : items
  const unreadCount = items.filter((i) => !readIds.has(i.id)).length

  return (
    <div className="utility-page">
      <div className="utility-header">
        <div>
          <span className="utility-eyebrow">ACTIVITY CENTER</span>
          <h1>Notifications</h1>
          <p>Stay updated with latest matches and platform alerts</p>
        </div>
        <div className="notif-badge">{unreadCount} Unread</div>
      </div>

      {(overview.error || latestMatches.error) && (
        <ApiErrorBanner error={overview.error || latestMatches.error} />
      )}

      <div className="utility-card">
        <div className="utility-toolbar">
          <div className="utility-tabs">
            <button
              type="button"
              className={`utility-btn ${filter === 'all' ? 'primary' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({items.length})
            </button>
            <button
              type="button"
              className={`utility-btn ${filter === 'unread' ? 'primary' : ''}`}
              onClick={() => setFilter('unread')}
            >
              Unread ({unreadCount})
            </button>
          </div>

          <button
            type="button"
            className="utility-btn"
            disabled={unreadCount === 0}
            onClick={markAllRead}
          >
            Mark All Read
          </button>
        </div>

        {(overview.isLoading || latestMatches.isLoading) && (
          <p className="utility-sub">Loading notifications...</p>
        )}

        <div className="notif-list">
          {visibleItems.map((item) => {
            const isUnread = !readIds.has(item.id)
            return (
              <div
                key={item.id}
                className={`notif-item ${isUnread ? 'unread' : ''}`}
              >
                <div>
                  <h3>
                    {item.title}{' '}
                    <span className="role-pill">{item.category}</span>
                  </h3>
                  <p>{item.body}</p>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                  {item.link && (
                    <Link
                      to={item.link}
                      className="utility-btn"
                      style={{ textDecoration: 'none' }}
                      onClick={() => markAsRead(item.id)}
                    >
                      Open
                    </Link>
                  )}
                  {isUnread && (
                    <button
                      type="button"
                      className="utility-btn primary"
                      onClick={() => markAsRead(item.id)}
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            )
          })}

          {visibleItems.length === 0 && (
            <p className="utility-sub">You are all caught up — no unread notifications.</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Notifications
