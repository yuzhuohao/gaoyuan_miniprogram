import { ROUTES, TEACHER_TABS } from '../../../../constants/index'
import { ensureRole } from '../../../../services/auth'
import { getWorkImageUrl } from '../../../../services/media'
import { listStudents } from '../../../../services/member'
import { getMyReview, listReviews, listReviewsByTerm, listWorksForReview, saveReview } from '../../../../services/review'
import { listThemes, loadCurrentTerm } from '../../../../services/term'
import { setFeatured } from '../../../../services/work'
import type { Review, Term, WorkView } from '../../../../types/index'
import { showError } from '../../../../utils/feedback'
import { formatDateTime, withQuery } from '../../../../utils/format'
import { latestRatingByWork } from '../../../../utils/work'

interface ReviewRow extends Review {
  createdText: string
}

Page({
  data: {
    tabs: TEACHER_TABS,
    term: null as Term | null,
    themeItems: [] as Array<{ id: string; label: string }>,
    themeId: '',
    initialThemeId: '',
    works: [] as WorkView[],
    notSubmittedNames: '',
    selectedId: '',
    selectedWork: null as WorkView | null,
    selectedCreatedText: '',
    imageUrl: '',
    rating: 0,
    comment: '',
    reviews: [] as ReviewRow[],
    saving: false,
    featuring: false,
  },
  onLoad(options: Record<string, string | undefined>) {
    this.setData({ initialThemeId: options.themeId ?? '' })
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
        this.setData({ term: null, works: [], themeItems: [] })
        return
      }
      const themes = await listThemes(term._id)
      const themeId = this.data.themeId || this.data.initialThemeId
      this.setData({
        term,
        themeId,
        themeItems: [{ id: '', label: '全部主题' }, ...themes.map((theme) => ({ id: theme._id, label: theme.title }))],
      })
      await this.loadWorks()
    } catch (err) {
      showError(err)
    }
  },
  async loadWorks() {
    const { term, themeId } = this.data
    if (!term) {
      return
    }
    try {
      const [works, members, reviews] = await Promise.all([
        listWorksForReview(term._id, themeId || undefined),
        listStudents(term._id),
        listReviewsByTerm(term._id),
      ])
      const ratings = latestRatingByWork(reviews)
      const counts: Record<string, number> = {}
      reviews.forEach((review) => {
        counts[review.workId] = (counts[review.workId] ?? 0) + 1
      })
      const notSubmitted = themeId
        ? members
            .filter((member) => !works.some((work) => work.userId === member.userId))
            .map((member) => member.name)
        : []
      this.setData({
        works: works.map((work) => ({
          ...work,
          rating: ratings[work._id] ?? 0,
          reviewCount: counts[work._id] ?? 0,
        })),
        notSubmittedNames: notSubmitted.join('、'),
      })
    } catch (err) {
      showError(err)
    }
  },
  async onFilter(e: WechatMiniprogram.CustomEvent<{ value: string }>) {
    this.setData({
      themeId: e.detail.value,
      selectedId: '',
      selectedWork: null,
      imageUrl: '',
      reviews: [],
    })
    await this.loadWorks()
  },
  async onSelect(e: WechatMiniprogram.CustomEvent<{ workId: string }>) {
    const workId = e.detail.workId
    const work = this.data.works.find((item) => item._id === workId)
    if (!work) {
      return
    }
    try {
      const [imageUrl, mine, reviews] = await Promise.all([
        getWorkImageUrl(workId, 'original'),
        getMyReview(workId),
        listReviews(workId),
      ])
      this.setData({
        selectedId: workId,
        selectedWork: work,
        selectedCreatedText: formatDateTime(work.createdAt),
        imageUrl,
        rating: mine?.rating ?? 0,
        comment: mine?.comment ?? '',
        reviews: reviews.map((review) => ({
          ...review,
          createdText: formatDateTime(review.createdAt),
        })),
      })
    } catch (err) {
      showError(err)
    }
  },
  onRating(e: WechatMiniprogram.CustomEvent<{ value: number }>) {
    this.setData({ rating: e.detail.value })
  },
  onComment(e: WechatMiniprogram.Input) {
    this.setData({ comment: e.detail.value })
  },
  async onSave() {
    const { selectedId, rating, comment, selectedWork } = this.data
    if (!selectedId) {
      return
    }
    if (rating < 1) {
      wx.showToast({ title: '请先打分', icon: 'none' })
      return
    }
    this.setData({ saving: true })
    try {
      await saveReview({ workId: selectedId, rating, comment: comment.trim() })
      const reviews = await listReviews(selectedId)
      const works = this.data.works.map((work) => (
        work._id === selectedId ? { ...work, rating } : work
      ))
      this.setData({
        reviews: reviews.map((review) => ({
          ...review,
          createdText: formatDateTime(review.createdAt),
        })),
        works,
        selectedWork: selectedWork ? { ...selectedWork, rating } : null,
      })
      wx.showToast({ title: '已保存', icon: 'success' })
    } catch (err) {
      showError(err)
    } finally {
      this.setData({ saving: false })
    }
  },
  async onToggleFeatured() {
    const { selectedWork, featuring } = this.data
    if (!selectedWork || featuring) {
      return
    }
    const nextFeatured = !selectedWork.featured
    this.setData({ featuring: true })
    try {
      await setFeatured(selectedWork._id, nextFeatured)
      const works = this.data.works.map((work) => (
        work._id === selectedWork._id ? { ...work, featured: nextFeatured } : work
      ))
      this.setData({
        works,
        selectedWork: { ...selectedWork, featured: nextFeatured },
      })
      wx.showToast({ title: nextFeatured ? '已标记精选' : '已取消精选', icon: 'success' })
    } catch (err) {
      showError(err)
    } finally {
      this.setData({ featuring: false })
    }
  },
  onOpenPhoto() {
    const { selectedId } = this.data
    if (!selectedId) {
      return
    }
    wx.navigateTo({ url: withQuery(ROUTES.photo, { workId: selectedId }) })
  },
})
