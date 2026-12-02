import { ROUTES } from '../constants/index'
import type { Role, Session } from '../types/index'
import { callApi } from './request'

let cached: Session | null = null

export async function getSession(force = false): Promise<Session> {
  if (!cached || force) {
    cached = await callApi<Session>('auth', 'session')
  }
  return cached
}

export function clearSession(): void {
  cached = null
}

export async function ensureRole(allowed: Role[]): Promise<Session | null> {
  const session = await getSession()
  if (!session.role || !allowed.includes(session.role)) {
    wx.reLaunch({ url: ROUTES.entry })
    return null
  }
  return session
}

export async function registerStudent(input: {
  name: string
  phone: string
  consentVersion: string
  inviteToken: string
}): Promise<void> {
  await callApi<void>('auth', 'registerStudent', input)
  clearSession()
}

export function sendStaffCode(phone: string): Promise<void> {
  return callApi<void>('auth', 'sendStaffCode', { phone })
}

export async function loginStaff(phone: string, code: string): Promise<Role> {
  const role = await callApi<Role>('auth', 'loginStaff', { phone, code })
  clearSession()
  return role
}

export async function logout(): Promise<void> {
  try {
    await callApi<void>('auth', 'logout')
  } catch {
    void 0
  }
  clearSession()
}
