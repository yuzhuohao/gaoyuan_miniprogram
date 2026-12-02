import { ROUTES } from '../../../../constants/index'
import { ensureRole } from '../../../../services/auth'
import { makeThumb } from '../../../../services/media'
import { getTheme } from '../../../../services/term'
import { uploadWork } from '../../../../services/work'
import type { Theme } from '../../../../types/index'
import { isCancelError, showError } from '../../../../utils/feedback'
import { toThemeView } from '../../../../utils/format'

const MAX_PHOTOS = 9

Page({
  data: {
    themeId: '',
    theme: null as Theme | null,
    deadlineText: '',
    expired: false,
    files: [] as string[],
    description: '',
    choosing: false,
    submitting: false,
  },
  async onLoad(options: Record<string, string | undefined>) {
    const session = await ensureRole(['student'])
    if (!session) {
      return
    }
    const themeId = options.themeId ?? ''
    if (!themeId) {
      wx.showToast({ title: '缺少作业主题', icon: 'none' })
      wx.navigateBack()
      return
    }
    this.setData({ themeId })
    try {
      const theme = await getTheme(themeId)
      const view = toThemeView(theme)
      this.setData({
        theme,
        deadlineText: view.deadlineText,
        expired: view.expired,
      })
    } catch (err) {
      showError(err)
    }
  },
  async onChoose() {
    const remain = MAX_PHOTOS - this.data.files.length
    if (remain <= 0) {
      return
    }
    this.setData({ choosing: true })
    try {
      const { tempFiles } = await wx.chooseMedia({
        count: remain,
        mediaType: ['image'],
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
      })
      const paths = tempFiles.map((file) => file.tempFilePath)
      this.setData({ files: [...this.data.files, ...paths] })
    } catch (err) {
      if (!isCancelError(err)) {
        showError(err)
      }
    } finally {
      this.setData({ choosing: false })
    }
  },
  onRemove(e: WechatMiniprogram.BaseEvent) {
    const { index } = e.currentTarget.dataset as { index: number }
    const files = this.data.files.filter((_, i) => i !== index)
    this.setData({ files })
  },
  onDescriptionInput(e: WechatMiniprogram.Input) {
    this.setData({ description: e.detail.value })
  },
  async onSubmit() {
    const { themeId, files, description, expired, submitting } = this.data
    if (submitting) {
      return
    }
    if (expired) {
      wx.showToast({ title: '该主题已截止', icon: 'none' })
      return
    }
    if (!themeId || !files.length) {
      wx.showToast({ title: '请先选择照片', icon: 'none' })
      return
    }
    this.setData({ submitting: true })
    try {
      for (const path of files) {
        const thumbPath = await makeThumb(path)
        await uploadWork({
          themeId,
          originalPath: path,
          thumbPath,
          description: description.trim(),
        })
      }
      wx.showToast({ title: '已提交', icon: 'success' })
      wx.reLaunch({ url: ROUTES.studentWorks })
    } catch (err) {
      showError(err)
    } finally {
      this.setData({ submitting: false })
    }
  },
})
