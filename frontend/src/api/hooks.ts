import { useQuery } from '@tanstack/react-query'
import { apiFetch } from './client'
import type {
  AdminUsersResponse,
  HeadToHeadResponse,
  LeaderboardResponse,
  MatchDetailResponse,
  MatchListResponse,
  OverviewResponse,
  PlayerBattingResponse,
  PlayerBowlingResponse,
  PlayerListResponse,
  TeamListResponse,
} from '../types/api'

export function useOverview(matchType?: string) {
  return useQuery({
    queryKey: ['overview', matchType || 'ALL'],
    queryFn: () =>
      apiFetch<OverviewResponse>('/stats/overview', {
        params: { match_type: matchType && matchType !== 'All' ? matchType : undefined },
      }),
    staleTime: 60_000,
  })
}

export function useLeaderboard(params: {
  metric?: 'runs' | 'wickets'
  matchType?: string
  season?: string
  minMatches?: number
  limit?: number
}) {
  return useQuery({
    queryKey: ['leaderboard', params],
    queryFn: () =>
      apiFetch<LeaderboardResponse>('/stats/leaderboard', {
        params: {
          metric: params.metric ?? 'runs',
          match_type:
            params.matchType && params.matchType !== 'All'
              ? params.matchType
              : undefined,
          season: params.season,
          min_matches: params.minMatches ?? 1,
          limit: params.limit ?? 5,
        },
      }),
    staleTime: 60_000,
  })
}

export function useMatches(params: {
  page: number
  limit: number
  team?: string
  venue?: string
  matchType?: string
  season?: string
}) {
  return useQuery({
    queryKey: ['matches', params],
    queryFn: () =>
      apiFetch<MatchListResponse>('/matches', {
        params: {
          page: params.page,
          limit: params.limit,
          team: params.team?.trim() || undefined,
          venue: params.venue?.trim() || undefined,
          match_type:
            params.matchType && params.matchType !== 'All'
              ? params.matchType
              : undefined,
          season: params.season?.trim() || undefined,
        },
      }),
    placeholderData: (prev) => prev,
  })
}

export function useMatchDetail(matchId: string | undefined) {
  return useQuery({
    queryKey: ['match', matchId],
    queryFn: () => apiFetch<MatchDetailResponse>(`/matches/${matchId}`),
    enabled: Boolean(matchId),
  })
}

export function usePlayers(search: string, page = 1, limit = 24) {
  return useQuery({
    queryKey: ['players', search, page, limit],
    queryFn: () =>
      apiFetch<PlayerListResponse>('/players', {
        params: { search: search.trim() || undefined, page, limit },
      }),
    placeholderData: (prev) => prev,
  })
}

export function usePlayerBatting(playerId: string | null) {
  return useQuery({
    queryKey: ['player-batting', playerId],
    queryFn: () =>
      apiFetch<PlayerBattingResponse>(`/players/${playerId}/batting`),
    enabled: Boolean(playerId),
  })
}

export function usePlayerBowling(playerId: string | null) {
  return useQuery({
    queryKey: ['player-bowling', playerId],
    queryFn: () =>
      apiFetch<PlayerBowlingResponse>(`/players/${playerId}/bowling`),
    enabled: Boolean(playerId),
  })
}

export function useTeams(search = '', page = 1, limit = 12) {
  return useQuery({
    queryKey: ['teams', search, page, limit],
    queryFn: () =>
      apiFetch<TeamListResponse>('/teams', {
        params: {
          search: search.trim() || undefined,
          page,
          limit,
        },
      }),
    placeholderData: (prev) => prev,
    staleTime: 60_000,
  })
}

export function useAdminUsers() {
  return useQuery({
    queryKey: ['admin-users'],
    queryFn: () => apiFetch<AdminUsersResponse>('/admin/users'),
    retry: false,
  })
}

export function useHeadToHead(
  team1: string,
  team2: string,
  matchType?: string,
) {
  return useQuery({
    queryKey: ['h2h', team1, team2, matchType || 'ALL'],
    queryFn: () =>
      apiFetch<HeadToHeadResponse>(
        `/teams/${encodeURIComponent(team1)}/vs/${encodeURIComponent(team2)}`,
        {
          params: {
            match_type:
              matchType && matchType !== 'All' ? matchType : undefined,
            recent_limit: 10,
          },
        },
      ),
    enabled: Boolean(team1 && team2 && team1 !== team2),
  })
}
