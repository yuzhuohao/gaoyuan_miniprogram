import type { Term, Theme } from '../types/index'
import { callApi } from './request'

const CURRENT_TERM_KEY = 'currentTermId'

export function getCurrentTermId(): string {
  return wx.getStorageSync(CURRENT_TERM_KEY) || ''
}

export function setCurrentTermId(termId: string): void {
  wx.setStorageSync(CURRENT_TERM_KEY, termId)
}

export async function loadCurrentTerm(): Promise<Term | null> {
  const terms = await listTerms()
  if (terms.length === 0) {
    return null
  }
  const saved = getCurrentTermId()
  const term = terms.find((t) => t._id === saved) ?? terms[0]
  setCurrentTermId(term._id)
  return term
}

export function listTerms(): Promise<Term[]> {
  return callApi<Term[]>('term', 'list')
}

export function createTerm(name: string): Promise<Term> {
  return callApi<Term>('term', 'create', { name })
}

export function getInviteQr(termId: string): Promise<{ url: string }> {
  return callApi<{ url: string }>('term', 'inviteQr', { termId })
}

export function listThemes(termId: string): Promise<Theme[]> {
  return callApi<Theme[]>('term', 'listThemes', { termId })
}

export function getTheme(themeId: string): Promise<Theme> {
  return callApi<Theme>('term', 'getTheme', { themeId })
}

export function saveTheme(input: {
  termId: string
  themeId?: string
  title: string
  deadline: number
}): Promise<Theme> {
  return callApi<Theme>('term', 'saveTheme', input)
}
