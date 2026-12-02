import type { Review, Work } from '../types/index'
import { callApi } from './request'

export function saveReview(input: {
  workId: string
  rating: number
  comment: string
}): Promise<Review> {
  return callApi<Review>('review', 'save', input)
}

export function getMyReview(workId: string): Promise<Review | null> {
  return callApi<Review | null>('review', 'getMine', { workId })
}

export function listReviews(workId: string): Promise<Review[]> {
  return callApi<Review[]>('review', 'listByWork', { workId })
}

export function listReviewsByTerm(termId: string): Promise<Review[]> {
  return callApi<Review[]>('review', 'listByTerm', { termId })
}

export function listWorksForReview(termId: string, themeId?: string): Promise<Work[]> {
  return callApi<Work[]>('review', 'listWorks', { termId, themeId })
}

