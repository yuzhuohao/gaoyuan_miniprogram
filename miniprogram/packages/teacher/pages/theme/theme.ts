import { ROUTES, TEACHER_TABS } from '../../../../constants/index'
import { ensureRole } from '../../../../services/auth'
import { listStudents } from '../../../../services/member'
import { listThemes, loadCurrentTerm, saveTheme } from '../../../../services/term'
import { listThemeWorks } from '../../../../services/work'
import type { Term, ThemeView } from '../../../../types/index'
import { showError } from '../../../../utils/feedback'
import { endOfDay, toThemeView, withQuery } from '../../../../utils/format'

interface ThemeRow extends ThemeView {
  submittedCount: number
  memberCount: number
  notSubmittedNames: string
}

Page({
  data: {
    tabs: TEACHER_TABS,
    term: null as Term | null,
    themes: [] as ThemeRow[],
    editing: false,
    editId: '',
    title: '',
    deadlineDate: '',
    saving: false,
  },
  async onShow() {
    const session = await ensureRole(['teacher'])
    if (!session) {
      return
    }
    await this.load()
  },
  async load() {
    try {
      const term = await loadCurrentTerm()
      if (!term) {
        this.setData({ term: null, themes: [] })
        return
      }
      const [themes, members] = await Promise.all([listThemes(term._id), listStudents(term._id)])
      const worksByTheme = await Promise.all(themes.map((theme) => listThemeWorks(theme._id)))
      const rows = themes.map((theme, index) => {
        const submitted = new Set(worksByTheme[index].map((work) => work.userId))
        const notSubmitted = members
          .filter((member) => !submitted.has(member.userId))
          .map((member) => member.name)
        return {
          ...toThemeView(theme),
          submittedCount: submitted.size,
          memberCount: members.length,
          notSubmittedNames: notSubmitted.join('、'),
        }
      })
      this.setData({ term, themes: rows })
    } catch (err) {
      showError(err)
    }
  },
  onNew() {
    this.setData({ editing: true, editId: '', title: '', deadlineDate: '' })
  },
  onView(e: WechatMiniprogram.CustomEvent<{ id: string }>) {
    wx.navigateTo({ url: withQuery(ROUTES.teacherReview, { themeId: e.detail.id }) })
  },
  onEdit(e: WechatMiniprogram.CustomEvent<{ id: string }>) {
    const row = this.data.themes.find((theme) => theme._id === e.detail.id)
    if (!row) {
      return
    }
    this.setData({
      editing: true,
      editId: row._id,
      title: row.title,
      deadlineDate: row.deadlineDate,
    })
  },
  onTitleInput(e: WechatMiniprogram.Input) {
    this.setData({ title: e.detail.value })
  },
  onDateChange(e: WechatMiniprogram.PickerChange) {
    this.setData({ deadlineDate: String(e.detail.value) })
  },
  onCancel() {
    this.setData({ editing: false })
  },
  async onSave() {
    const { term, editId, title, deadlineDate } = this.data
    if (!term) {
      return
    }
    if (!title.trim() || !deadlineDate) {
      wx.showToast({ title: '请填写主题和截止日期', icon: 'none' })
      return
    }
    this.setData({ saving: true })
    try {
      await saveTheme({
        termId: term._id,
        themeId: editId || undefined,
        title: title.trim(),
        deadline: endOfDay(deadlineDate),
      })
      this.setData({ editing: false })
      await this.load()
    } catch (err) {
      showError(err)
    } finally {
      this.setData({ saving: false })
    }
  },
})
