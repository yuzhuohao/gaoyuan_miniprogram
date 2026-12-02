import { USE_MOCK } from '../constants/index'
import type { ImageKind } from '../types/index'
import { callApi } from './request'

const URL_TTL_MS = 5 * 60 * 1000
const THUMB_MAX_EDGE = 1280

const urlCache = new Map<string, { url: string; expiresAt: number }>()

export async function getWorkImageUrl(workId: string, kind: ImageKind): Promise<string> {
  const key = `${workId}:${kind}`
  const hit = urlCache.get(key)
  if (hit && hit.expiresAt > Date.now()) {
    return hit.url
  }
  const { url } = await callApi<{ url: string }>('media', 'workImageUrl', { workId, kind })
  urlCache.set(key, { url, expiresAt: Date.now() + URL_TTL_MS })
  return url
}

export function makeThumb(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    wx.getImageInfo({
      src: filePath,
      success: (info) => {
        const maxEdge = Math.max(info.width, info.height)
        const scale = maxEdge > THUMB_MAX_EDGE ? THUMB_MAX_EDGE / maxEdge : 1
        const options = {
          src: filePath,
          quality: 80,
          compressedWidth: Math.round(info.width * scale),
          compressedHeight: Math.round(info.height * scale),
        } as unknown as WechatMiniprogram.CompressImageOption
        wx.compressImage({
          ...options,
          success: (res) => resolve(res.tempFilePath),
          fail: (err) => reject(err),
        })
      },
      fail: (err) => reject(err),
    })
  })
}

export function uploadImage(kind: ImageKind, filePath: string): Promise<string> {
  if (USE_MOCK) {
    return Promise.resolve(filePath)
  }
  const cloudPath = `${kind}s/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.jpg`
  return wx.cloud
    .uploadFile({ cloudPath, filePath })
    .then((res) => res.fileID)
}

export function downloadToTemp(url: string): Promise<string> {
  if (url.startsWith('/') || url.startsWith('wxfile://')) {
    return Promise.resolve(url)
  }
  return new Promise((resolve, reject) => {
    wx.downloadFile({
      url,
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.tempFilePath)
        } else {
          reject(new Error(`download failed: ${res.statusCode}`))
        }
      },
      fail: (err) => reject(err),
    })
  })
}
