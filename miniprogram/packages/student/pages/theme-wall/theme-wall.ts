import { ROUTES } from '../../../../constants/index'
import { ensureRole } from '../../../../services/auth'
import { listReviewsByTerm } from '../../../../services/review'
import { listThemeWorks } from '../../../../services/work'
import type { WorkView } from '../../../../types/index'
import { showError } from '../../../../utils/feedback'
import { withQuery } from '../../../../utils/format'
import { latestRatingByWork } from '../../../../utils/work'

Page({
  data: {
    title: '本期作品',
    works: [] as WorkView[],
    loading: true,
  },
  async onLoad(options: Record<string, string | undefined>) {
    const session = await ensureRole(['student'])
    if (!session) {
      return
    }
    const themeId = options.themeId ?? ''
    const termId = options.termId ?? ''
    const title = options.title ? decodeURIComponent(options.title) : '本期作品'
    this.setData({ title })
    try {
      const works = await listThemeWorks(themeId)
      const reviews = termId ? await listReviewsByTerm(termId) : []
      const ratings = latestRatingByWork(reviews)
      this.setData({
        works: works.map((work) => ({ ...work, rating: ratings[work._id] ?? 0 })),
      })
    } catch (err) {
      showError(err)
    } finally {
      this.setData({ loading: false })
    }
  },
  onSelect(e: WechatMiniprogram.CustomEvent<{ workId: string }>) {
    wx.navigateTo({ url: withQuery(ROUTES.photo, { workId: e.detail.workId }) })
  },
})
