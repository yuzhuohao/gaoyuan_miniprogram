import { USE_MOCK } from '../constants/index'
import { mockCall } from './mock'

export class ApiError extends Error {
  code: number

  constructor(code: number, message: string) {
    super(message)
    this.code = code
  }
}

interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

export async function callApi<T>(
  service: string,
  action: string,
  payload: Record<string, unknown> = {},
): Promise<T> {
  if (USE_MOCK) {
    return mockCall<T>(service, action, payload)
  }
  const res = await wx.cloud.callFunction({ name: service, data: { action, payload } })
  const body = res.result as ApiResponse<T>
  if (body.code !== 0) {
    throw new ApiError(body.code, body.message)
  }
  return body.data
}
