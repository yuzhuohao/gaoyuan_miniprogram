import { ensureRole } from '../../services/auth'
import { downloadToTemp, getWorkImageUrl } from '../../services/media'
import { listReviews } from '../../services/review'
import { getWork, setFeatured } from '../../services/work'
import type { Review, Work } from '../../types/index'
import { showError } from '../../utils/feedback'
import { formatDateTime } from '../../utils/format'
import { saveImageLocally } from '../../utils/platform'

interface ReviewRow extends Review {
  createdText: string
}

Page({
  data: {
    workId: '',
    work: null as Work | null,
    createdText: '',
    url: '',
    featured: false,
    canFeature: false,
    showComments: false,
    reviews: [] as ReviewRow[],
    saving: false,
    featuring: false,
    loading: true,
  },
  async onLoad(options: Record<string, string | undefined>) {
    const session = await ensureRole(['student', 'teacher', 'assistant'])
    if (!session) {
      return
    }
    const workId = options.workId ?? ''
    if (!workId) {
      wx.showToast({ title: '缺少作品信息', icon: 'none' })
      wx.navigateBack()
      return
    }
    this.setData({ workId })
    try {
      const work = await getWork(workId)
      const canFeature = session.role === 'teacher' || session.role === 'assistant'
      const showComments = canFeature || work.userId === session.userId
      const [url, reviews] = await Promise.all([
        getWorkImageUrl(workId, 'original'),
        listReviews(workId),
      ])
      this.setData({
        work,
        createdText: formatDateTime(work.createdAt),
        url,
        featured: work.featured ?? false,
        canFeature,
        showComments,
        reviews: reviews.map((review) => ({
          ...review,
          createdText: formatDateTime(review.createdAt),
        })),
      })
    } catch (err) {
      showError(err)
    } finally {
      this.setData({ loading: false })
    }
  },
  async onSaveOriginal() {
    this.setData({ saving: true })
    try {
      const url = await getWorkImageUrl(this.data.workId, 'original')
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
    const { workId, featured, featuring } = this.data
    if (!workId || featuring) {
      return
    }
    const nextFeatured = !featured
    this.setData({ featuring: true })
    try {
      await setFeatured(workId, nextFeatured)
      this.setData({ featured: nextFeatured })
      wx.showToast({ title: nextFeatured ? '已标记精选' : '已取消精选', icon: 'success' })
    } catch (err) {
      showError(err)
    } finally {
      this.setData({ featuring: false })
    }
  },
})
