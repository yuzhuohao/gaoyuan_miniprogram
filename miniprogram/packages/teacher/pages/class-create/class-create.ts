import { ROUTES } from '../../../../constants/index'
import { ensureRole } from '../../../../services/auth'
import { createTerm, listThemes, listTerms, saveTheme, setCurrentTermId } from '../../../../services/term'
import { showError } from '../../../../utils/feedback'
import { endOfDay, withQuery } from '../../../../utils/format'

interface ThemeDraft {
  title: string
  deadlineDate: string
}

Page({
  data: {
    name: '',
    themes: [
      { title: '', deadlineDate: '' },
      { title: '', deadlineDate: '' },
    ] as ThemeDraft[],
    hasPrevious: false,
    previousName: '',
    previousTermId: '',
    copying: false,
    submitting: false,
  },
  async onLoad() {
    const session = await ensureRole(['teacher'])
    if (!session) {
      return
    }
    try {
      const terms = await listTerms()
      if (terms.length) {
        this.setData({
          hasPrevious: true,
          previousName: terms[0].name,
          previousTermId: terms[0]._id,
        })
      }
    } catch (err) {
      showError(err)
    }
  },
  onNameInput(e: WechatMiniprogram.Input) {
    this.setData({ name: e.detail.value })
  },
  onThemeTitleInput(e: WechatMiniprogram.Input) {
    const { index } = e.currentTarget.dataset as { index: number }
    this.setData({ [`themes[${index}].title`]: e.detail.value })
  },
  onThemeDateChange(e: WechatMiniprogram.PickerChange) {
    const { index } = e.currentTarget.dataset as { index: number }
    this.setData({ [`themes[${index}].deadlineDate`]: String(e.detail.value) })
  },
  async onCopyPrevious() {
    const { previousTermId, copying } = this.data
    if (!previousTermId || copying) {
      return
    }
    this.setData({ copying: true })
    try {
      const themes = await listThemes(previousTermId)
      this.setData({
        themes: this.data.themes.map((draft, index) => ({
          title: themes[index]?.title ?? draft.title,
          deadlineDate: '',
        })),
      })
    } catch (err) {
      showError(err)
    } finally {
      this.setData({ copying: false })
    }
  },
  async onCreate() {
    const { name, themes, submitting } = this.data
    if (submitting) {
      return
    }
    if (!name.trim()) {
      wx.showToast({ title: '请输入班级名称', icon: 'none' })
      return
    }
    if (themes.some((theme) => !theme.title.trim() || !theme.deadlineDate)) {
      wx.showToast({ title: '请填写两个主题和截止日期', icon: 'none' })
      return
    }
    this.setData({ submitting: true })
    try {
      const term = await createTerm(name.trim())
      for (const theme of themes) {
        await saveTheme({
          termId: term._id,
          title: theme.title.trim(),
          deadline: endOfDay(theme.deadlineDate),
        })
      }
      setCurrentTermId(term._id)
      wx.redirectTo({ url: withQuery(ROUTES.classQr, { termId: term._id }) })
    } catch (err) {
      showError(err)
    } finally {
      this.setData({ submitting: false })
    }
  },
})
