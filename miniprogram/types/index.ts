export type Role = 'student' | 'teacher' | 'assistant'

export interface Session {
  role: Role | null
  name: string
  userId?: string
}

export interface Term {
  _id: string
  name: string
  inviteToken: string
  memberCount: number
  createdAt: number
}

export interface Theme {
  _id: string
  termId: string
  title: string
  deadline: number
  order: number
}

export interface ThemeView extends Theme {
  deadlineText: string
  deadlineDate: string
  expired: boolean
}

export interface Work {
  _id: string
  termId: string
  themeId: string
  userId: string
  userName: string
  createdAt: number
  updatedAt: number
  originalFileId?: string
  thumbFileId?: string
  description?: string
  featured?: boolean
  featuredBy?: string
  featuredAt?: number
}

export interface WorkView extends Work {
  thumbUrl?: string
  rating?: number
  reviewCount?: number
}

export interface ThemeStats {
  themeId: string
  submittedCount: number
  memberCount: number
  notSubmittedNames: string[]
}

export interface Review {
  _id: string
  workId: string
  reviewerId: string
  rating: number
  comment: string
  createdAt: number
}

export interface Member {
  termId: string
  userId: string
  name: string
  joinedAt: number
}

export interface TabItem {
  key: string
  text: string
  url: string
}

export type ImageKind = 'thumb' | 'original'
