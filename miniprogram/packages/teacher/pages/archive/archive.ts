import { ROUTES } from '../../../../constants/index'
import { ensureRole } from '../../../../services/auth'
import { getCurrentTermId, listTerms, setCurrentTermId } from '../../../../services/term'
import type { Term } from '../../../../types/index'
import { showError } from '../../../../utils/feedback'
import { formatDateTime } from '../../../../utils/format'

type TermRow = Term & { createdText: string; isCurrent: boolean }

Page({
  data: {
    rows: [] as TermRow[],
  },
  async onLoad() {
    const session = await ensureRole(['teacher'])
    if (!session) {
      return
    }
    try {
      const currentId = getCurrentTermId()
      const terms = await listTerms()
      this.setData({
        rows: terms.map((t) => ({
          ...t,
          createdText: formatDateTime(t.createdAt),
          isCurrent: t._id === currentId,
        })),
      })
    } catch (err) {
      showError(err)
    }
  },
  onSwitch(e: WechatMiniprogram.BaseEvent) {
    const { id } = e.currentTarget.dataset as { id: string }
    setCurrentTermId(id)
    wx.reLaunch({ url: ROUTES.teacherClasses })
  },
})
