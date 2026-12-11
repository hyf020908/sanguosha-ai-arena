import type { AIConfig, CreateGameResponse, GameState } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const headers = new Headers(options?.headers);
  if (options?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    const detail = payload?.detail;
    const message = Array.isArray(detail)
      ? detail.map((item) => item?.msg).filter(Boolean).join('；')
      : detail;
    throw new Error(typeof message === 'string' && message ? message : `请求失败：${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function createGame(
  humanName: string,
  aiPlayers: AIConfig[],
  aiTimeoutSeconds: number
): Promise<CreateGameResponse> {
  return request<CreateGameResponse>('/api/games', {
    method: 'POST',
    body: JSON.stringify({
      human_name: humanName,
      ai_players: aiPlayers,
      ai_timeout_seconds: aiTimeoutSeconds
    })
  });
}

export async function getGame(gameId: string): Promise<GameState> {
  return request<GameState>(`/api/games/${gameId}`);
}

export async function submitAction(gameId: string, actionId: string): Promise<GameState> {
  return request<GameState>(`/api/games/${gameId}/actions`, {
    method: 'POST',
    body: JSON.stringify({ action_id: actionId })
  });
}

export function gameStreamUrl(gameId: string): string {
  return `${API_BASE}/api/games/${gameId}/stream`;
}
