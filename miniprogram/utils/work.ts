import { getWorkImageUrl } from '../services/media'
import type { Review, Work, WorkView } from '../types/index'

export async function attachThumbUrls(works: Work[]): Promise<WorkView[]> {
  return Promise.all(
    works.map(async (work) => ({
      ...work,
      thumbUrl: await getWorkImageUrl(work._id, 'thumb').catch(() => ''),
    })),
  )
}

export function latestRatingByWork(reviews: Review[]): Record<string, number> {
  const latest: Record<string, Review> = {}
  reviews.forEach((review) => {
    const current = latest[review.workId]
    if (!current || review.createdAt > current.createdAt) {
      latest[review.workId] = review
    }
  })
  const ratings: Record<string, number> = {}
  Object.keys(latest).forEach((workId) => {
    ratings[workId] = latest[workId].rating
  })
  return ratings
}
