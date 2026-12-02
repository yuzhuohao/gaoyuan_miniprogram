import { ROUTES, STUDENT_TABS } from '../../../../constants/index'
import { ensureRole } from '../../../../services/auth'
import { listThemes, loadCurrentTerm } from '../../../../services/term'
import { listMyWorks } from '../../../../services/work'
import type { Term, ThemeView } from '../../../../types/index'
import { showError } from '../../../../utils/feedback'
import { toThemeView, withQuery } from '../../../../utils/format'

type ThemeHome = ThemeView & { myCount: number }

Page({
  data: {
    tabs: STUDENT_TABS,
    term: null as Term | null,
    themes: [] as ThemeHome[],
    loading: true,
  },
  async onShow() {
    const session = await ensureRole(['student'])
    if (!session) {
      return
    }
    await this.load()
  },
  async load() {
    this.setData({ loading: true })
    try {
      const term = await loadCurrentTerm()
      if (!term) {
        this.setData({ term: null, themes: [] })
        return
      }
      const [themes, works] = await Promise.all([listThemes(term._id), listMyWorks(term._id)])
      const counts: Record<string, number> = {}
      works.forEach((work) => {
        counts[work.themeId] = (counts[work.themeId] ?? 0) + 1
      })
      this.setData({
        term,
        themes: themes.map((theme) => ({
          ...toThemeView(theme),
          myCount: counts[theme._id] ?? 0,
        })),
      })
    } catch (err) {
      showError(err)
    } finally {
      this.setData({ loading: false })
    }
  },
  onUpload(e: WechatMiniprogram.BaseEvent) {
    const { id } = e.currentTarget.dataset as { id: string }
    if (!id) {
      return
    }
    wx.navigateTo({ url: withQuery(ROUTES.studentUpload, { themeId: id }) })
  },
  onView(e: WechatMiniprogram.BaseEvent) {
    const { id, title } = e.currentTarget.dataset as { id: string; title: string }
    const { term } = this.data
    if (!id || !term) {
      return
    }
    wx.navigateTo({
      url: withQuery(ROUTES.themeWall, { themeId: id, termId: term._id, title }),
    })
  },
})
