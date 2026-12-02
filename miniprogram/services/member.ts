import type { Member } from '../types/index'
import { callApi } from './request'

export function joinTerm(inviteToken: string): Promise<void> {
  return callApi<void>('member', 'join', { inviteToken })
}

export function listStudents(termId: string): Promise<Member[]> {
  return callApi<Member[]>('member', 'list', { termId })
}
