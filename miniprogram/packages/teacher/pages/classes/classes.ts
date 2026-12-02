import { ROUTES, TEACHER_TABS } from '../../../../constants/index'
import { ensureRole } from '../../../../services/auth'
import { loadCurrentTerm } from '../../../../services/term'
import type { Term } from '../../../../types/index'
import { showError } from '../../../../utils/feedback'
import { withQuery } from '../../../../utils/format'

Page({
  data: {
    tabs: TEACHER_TABS,
    term: null as Term | null,
  },
  async onShow() {
    const session = await ensureRole(['teacher'])
    if (!session) {
      return
    }
    try {
      this.setData({ term: await loadCurrentTerm() })
    } catch (err) {
      showError(err)
    }
  },
  onCreate() {
    wx.navigateTo({ url: ROUTES.classCreate })
  },
  onArchive() {
    wx.navigateTo({ url: ROUTES.archive })
  },
  onQr() {
    const { term } = this.data
    if (!term) {
      return
    }
    wx.navigateTo({ url: withQuery(ROUTES.classQr, { termId: term._id }) })
  },
  onStudents() {
    wx.navigateTo({ url: ROUTES.students })
  },
})
