import type { Work } from '../types/index'
import { uploadImage } from './media'
import { callApi } from './request'

export async function uploadWork(input: {
  themeId: string
  originalPath: string
  thumbPath: string
  description?: string
}): Promise<Work> {
  const [originalFileId, thumbFileId] = await Promise.all([
    uploadImage('original', input.originalPath),
    uploadImage('thumb', input.thumbPath),
  ])
  return callApi<Work>('work', 'submit', {
    themeId: input.themeId,
    originalFileId,
    thumbFileId,
    description: input.description ?? '',
  })
}

export function getWork(workId: string): Promise<Work> {
  return callApi<Work>('work', 'get', { workId })
}

export function listMyWorks(termId: string): Promise<Work[]> {
  return callApi<Work[]>('work', 'listMine', { termId })
}

export function listThemeWorks(themeId: string): Promise<Work[]> {
  return callApi<Work[]>('work', 'listByTheme', { themeId })
}

export function listWorksByTerm(termId: string): Promise<Work[]> {
  return callApi<Work[]>('work', 'listByTerm', { termId })
}

export function setFeatured(workId: string, featured: boolean): Promise<void> {
  return callApi<void>('work', 'setFeatured', { workId, featured })
}

export function deleteWork(workId: string): Promise<void> {
  return callApi<void>('work', 'delete', { workId })
}
