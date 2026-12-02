import { ROUTES } from '../../../../constants/index'
import { ensureRole } from '../../../../services/auth'
import { downloadToTemp } from '../../../../services/media'
import { getInviteQr, setCurrentTermId } from '../../../../services/term'
import { showError } from '../../../../utils/feedback'
import { saveImageLocally } from '../../../../utils/platform'

Page({
  data: {
    termId: '',
    url: '',
    saving: false,
  },
  async onLoad(options: Record<string, string | undefined>) {
    const session = await ensureRole(['teacher'])
    if (!session) {
      return
    }
    const termId = options.termId ?? ''
    this.setData({ termId })
    try {
      const { url } = await getInviteQr(termId)
      this.setData({ url })
    } catch (err) {
      showError(err)
    }
  },
  async onSave() {
    this.setData({ saving: true })
    try {
      const filePath = await downloadToTemp(this.data.url)
      await saveImageLocally(filePath)
      wx.showToast({ title: '已保存', icon: 'success' })
    } catch (err) {
      showError(err)
    } finally {
      this.setData({ saving: false })
    }
  },
  onDone() {
    setCurrentTermId(this.data.termId)
    wx.reLaunch({ url: ROUTES.teacherClasses })
  },
})
