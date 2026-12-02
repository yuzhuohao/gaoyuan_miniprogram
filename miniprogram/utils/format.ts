import type { Theme, ThemeView } from '../types/index'

const pad = (n: number) => `0${n}`.slice(-2)

export function formatDate(ts: number): string {
  const d = new Date(ts)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function formatDateTime(ts: number): string {
  return `${formatDate(ts)} ${pad(new Date(ts).getHours())}:${pad(new Date(ts).getMinutes())}`
}

export function isPastDeadline(deadline: number): boolean {
  return Date.now() > deadline
}

export function toThemeView(theme: Theme): ThemeView {
  return {
    ...theme,
    deadlineText: formatDateTime(theme.deadline),
    deadlineDate: formatDate(theme.deadline),
    expired: isPastDeadline(theme.deadline),
  }
}

export function endOfDay(dateStr: string): number {
  return new Date(`${dateStr}T23:59:59`).getTime()
}

export function withQuery(url: string, params: Record<string, string>): string {
  const query = Object.keys(params)
    .map((key) => `${key}=${encodeURIComponent(params[key])}`)
    .join('&')
  return query ? `${url}?${query}` : url
}
