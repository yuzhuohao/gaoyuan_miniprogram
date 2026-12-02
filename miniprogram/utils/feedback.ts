export function showError(err: unknown): void {
  const title = err instanceof Error ? err.message : '操作失败'
  wx.showToast({ title, icon: 'none' })
}

export function isCancelError(err: unknown): boolean {
  if (err instanceof Error) {
    return err.message.includes('cancel')
  }
  if (typeof err === 'object' && err !== null) {
    return String((err as { errMsg?: string }).errMsg ?? '').includes('cancel')
  }
  return false
}
