import { ROUTES, STUDENT_TABS } from '../../../../constants/index'
import { ensureRole } from '../../../../services/auth'
import { getWorkImageUrl } from '../../../../services/media'
import { getMyReview } from '../../../../services/review'
import { listThemes, loadCurrentTerm } from '../../../../services/term'
import { deleteWork, listMyWorks } from '../../../../services/work'
import type { Term, ThemeView, WorkView } from '../../../../types/index'
import { showError } from '../../../../utils/feedback'
import { formatDateTime, toThemeView, withQuery } from '../../../../utils/format'

interface WorkRow extends WorkView {
  themeTitle: string
  rating: number
  comment: string
  createdText: string
}

interface ThemeGroup {
  themeId: string
  title: string
  deadlineText: string
  works: WorkRow[]
}

Page({
  data: {
    tabs: STUDENT_TABS,
    term: null as Term | null,
    groups: [] as ThemeGroup[],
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
        this.setData({ term: null, groups: [] })
        return
      }
      const [themes, works] = await Promise.all([listThemes(term._id), listMyWorks(term._id)])
      const themeViews: ThemeView[] = themes.map(toThemeView)
      const rows = await Promise.all(
        works.map(async (work) => {
          const [review, thumbUrl] = await Promise.all([
            getMyReview(work._id).catch(() => null),
            getWorkImageUrl(work._id, 'thumb').catch(() => ''),
          ])
          return {
            ...work,
            thumbUrl,
            themeTitle: themeViews.find((theme) => theme._id === work.themeId)?.title ?? '未命名主题',
            rating: review?.rating ?? 0,
            comment: review?.comment ?? '',
            createdText: formatDateTime(work.createdAt),
          }
        }),
      )
      this.setData({
        term,
        groups: themeViews.map((theme) => ({
          themeId: theme._id,
          title: theme.title,
          deadlineText: theme.deadlineText,
          works: rows.filter((row) => row.themeId === theme._id),
        })),
      })
    } catch (err) {
      showError(err)
    } finally {
      this.setData({ loading: false })
    }
  },
  onOpen(e: WechatMiniprogram.BaseEvent) {
    const { id } = e.currentTarget.dataset as { id: string }
    if (!id) {
      return
    }
    wx.navigateTo({ url: withQuery(ROUTES.photo, { workId: id }) })
  },
  async onDelete(e: WechatMiniprogram.BaseEvent) {
    const { id } = e.currentTarget.dataset as { id: string }
    if (!id) {
      return
    }
    const { confirm } = await wx.showModal({
      title: '删除作品',
      content: '删除后该照片的点评记录也会一并移除，确定删除吗？',
    })
    if (!confirm) {
      return
    }
    try {
      await deleteWork(id)
      wx.showToast({ title: '已删除', icon: 'success' })
      await this.load()
    } catch (err) {
      showError(err)
    }
  },
})
