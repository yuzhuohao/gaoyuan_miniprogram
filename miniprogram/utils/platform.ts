export function isPC(): boolean {
  const { platform } = wx.getSystemInfoSync()
  return platform === 'windows' || platform === 'mac'
}

export function saveImageLocally(filePath: string): Promise<void> {
  if (filePath.startsWith('/assets/')) {
    wx.showToast({ title: '示例图片无需保存', icon: 'none' })
    return Promise.resolve()
  }
  return new Promise((resolve, reject) => {
    const options = {
      filePath,
      success: () => resolve(),
      fail: (err: unknown) => reject(err),
    }
    if (isPC()) {
      wx.saveFileToDisk(options)
    } else {
      wx.saveImageToPhotosAlbum(options)
    }
  })
}
