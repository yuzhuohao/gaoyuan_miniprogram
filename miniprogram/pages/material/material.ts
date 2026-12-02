import { ASSISTANT_TABS, ROUTES, TEACHER_TABS } from '../../constants/index'
import { ensureRole } from '../../services/auth'
import { downloadToTemp, getWorkImageUrl } from '../../services/media'
import { listReviews, listReviewsByTerm } from '../../services/review'
import { getCurrentTermId, listTerms, listThemes } from '../../services/term'
import { listWorksByTerm, setFeatured } from '../../services/work'
import type { Review, Role, TabItem, WorkView } from '../../types/index'
import { showError } from '../../utils/feedback'
import { formatDateTime, withQuery } from '../../utils/format'
import { saveImageLocally } from '../../utils/platform'
import { attachThumbUrls, latestRatingByWork } from '../../utils/work'

interface ReviewRow extends Review {
  createdText: string
}

Page({
  data: {
    tabs: [] as TabItem[],
    role: '' as Role | '',
    termItems: [] as Array<{ id: string; label: string }>,
    termId: '',
    themeItems: [] as Array<{ id: string; label: string }>,
    themeId: '',
    themeTitles: {} as Record<string, string>,
    ratingItems: [
      { id: '', label: '全部星级' },
      { id: '5', label: '5 星' },
      { id: '4', label: '4 星及以上' },
      { id: '3', label: '3 星及以上' },
    ],
    rating: '',
    keyword: '',
    featuredOnly: false,
    allWorks: [] as WorkView[],
    works: [] as WorkView[],
    selectedId: '',
    selected: null as WorkView | null,
    selectedThemeTitle: '',
    selectedCreatedText: '',
    imageUrl: '',
    reviews: [] as ReviewRow[],
    loading: true,
    loaded: false,
    saving: false,
    featuring: false,
  },
  async onShow() {
    const session = await ensureRole(['teacher', 'assistant'])
    if (!session) {
      return
    }
    const role: Role = session.role === 'assistant' ? 'assistant' : 'teacher'
    this.setData({
      role,
      tabs: role === 'assistant' ? ASSISTANT_TABS : TEACHER_TABS,
    })
    if (!this.data.loaded) {
      await this.loadTerms()
      this.setData({ loaded: true })
    } else {
      await this.loadWorks()
    }
  },
  async loadTerms() {
    try {
      const terms = await listTerms()
      if (!terms.length) {
        this.setData({
          termItems: [],
          termId: '',
          themeItems: [],
          themeId: '',
          allWorks: [],
          works: [],
        })
        return
      }
      const saved = getCurrentTermId()
      const termId = terms.some((term) => term._id === saved) ? saved : terms[0]._id
      this.setData({
        termItems: terms.map((term) => ({ id: term._id, label: term.name })),
        termId,
      })
      await this.loadThemes()
    } catch (err) {
      showError(err)
    }
  },
  async loadThemes() {
    const { termId } = this.data
    if (!termId) {
      return
    }
    try {
      const themes = await listThemes(termId)
      const themeTitles: Record<string, string> = {}
      themes.forEach((theme) => {
        themeTitles[theme._id] = theme.title
      })
      this.setData({
        themeItems: [{ id: '', label: '全部主题' }, ...themes.map((theme) => ({ id: theme._id, label: theme.title }))],
        themeId: '',
        themeTitles,
      })
      await this.loadWorks()
    } catch (err) {
      showError(err)
    }
  },
  async loadWorks() {
    const { termId } = this.data
    if (!termId) {
      return
    }
    this.setData({ loading: true })
    try {
      const [works, reviews] = await Promise.all([listWorksByTerm(termId), listReviewsByTerm(termId)])
      const ratings = latestRatingByWork(reviews)
      const counts: Record<string, number> = {}
      reviews.forEach((review) => {
        counts[review.workId] = (counts[review.workId] ?? 0) + 1
      })
      const views = await attachThumbUrls(works)
      this.setData({
        allWorks: views.map((work) => ({
          ...work,
          rating: ratings[work._id] ?? 0,
          reviewCount: counts[work._id] ?? 0,
        })),
      })
      this.applyFilters()
    } catch (err) {
      showError(err)
    } finally {
      this.setData({ loading: false })
    }
  },
  applyFilters() {
    const { allWorks, themeId, rating, featuredOnly, keyword } = this.data
    const text = keyword.trim()
    const minRating = rating ? Number(rating) : 0
    const works = allWorks.filter((work) => {
      if (themeId && work.themeId !== themeId) {
        return false
      }
      if (minRating && (work.rating ?? 0) < minRating) {
        return false
      }
      if (featuredOnly && !work.featured) {
        return false
      }
      if (text && !work.userName.includes(text)) {
        return false
      }
      return true
    })
    this.setData({ works })
  },
  async onTermChange(e: WechatMiniprogram.CustomEvent<{ value: string }>) {
    this.setData({
      termId: e.detail.value,
      selectedId: '',
      selected: null,
      selectedThemeTitle: '',
      selectedCreatedText: '',
      imageUrl: '',
      reviews: [],
    })
    await this.loadThemes()
  },
  onThemeChange(e: WechatMiniprogram.CustomEvent<{ value: string }>) {
    this.setData({ themeId: e.detail.value })
    this.applyFilters()
  },
  onRatingChange(e: WechatMiniprogram.CustomEvent<{ value: string }>) {
    this.setData({ rating: e.detail.value })
    this.applyFilters()
  },
  onFeaturedChange(e: WechatMiniprogram.SwitchChange) {
    this.setData({ featuredOnly: e.detail.value })
    this.applyFilters()
  },
  onKeywordInput(e: WechatMiniprogram.Input) {
    this.setData({ keyword: e.detail.value })
    this.applyFilters()
  },
  async onSelect(e: WechatMiniprogram.CustomEvent<{ workId: string }>) {
    const work = this.data.allWorks.find((item) => item._id === e.detail.workId)
    if (!work) {
      return
    }
    this.setData({
      selectedId: work._id,
      selected: work,
      selectedThemeTitle: this.data.themeTitles[work.themeId] ?? '',
      selectedCreatedText: formatDateTime(work.createdAt),
      imageUrl: '',
      reviews: [],
    })
    try {
      const [imageUrl, reviews] = await Promise.all([
        getWorkImageUrl(work._id, 'original'),
        listReviews(work._id),
      ])
      this.setData({
        imageUrl,
        reviews: reviews.map((review) => ({
          ...review,
          createdText: formatDateTime(review.createdAt),
        })),
      })
    } catch (err) {
      showError(err)
    }
  },
  async onSave() {
    const { selected } = this.data
    if (!selected) {
      return
    }
    this.setData({ saving: true })
    try {
      const url = await getWorkImageUrl(selected._id, 'original')
      const filePath = await downloadToTemp(url)
      await saveImageLocally(filePath)
      wx.showToast({ title: '已保存', icon: 'success' })
    } catch (err) {
      showError(err)
    } finally {
      this.setData({ saving: false })
    }
  },
  async onToggleFeatured() {
    const { selected, featuring } = this.data
    if (!selected || featuring) {
      return
    }
    const nextFeatured = !selected.featured
    this.setData({ featuring: true })
    try {
      await setFeatured(selected._id, nextFeatured)
      const allWorks = this.data.allWorks.map((work) => (
        work._id === selected._id ? { ...work, featured: nextFeatured } : work
      ))
      this.setData({
        allWorks,
        selected: { ...selected, featured: nextFeatured },
        selectedId: selected._id,
      }, () => this.applyFilters())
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
