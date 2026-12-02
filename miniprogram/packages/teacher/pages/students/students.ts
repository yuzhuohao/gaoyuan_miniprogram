import { ensureRole } from '../../../../services/auth'
import { listStudents } from '../../../../services/member'
import { loadCurrentTerm } from '../../../../services/term'
import type { Member } from '../../../../types/index'
import { showError } from '../../../../utils/feedback'
import { formatDateTime } from '../../../../utils/format'

type MemberRow = Member & { joinedText: string }

Page({
  data: {
    members: [] as MemberRow[],
  },
  async onLoad() {
    const session = await ensureRole(['teacher'])
    if (!session) {
      return
    }
    try {
      const term = await loadCurrentTerm()
      if (!term) {
        return
      }
      const members = await listStudents(term._id)
      this.setData({
        members: members.map((m) => ({ ...m, joinedText: formatDateTime(m.joinedAt) })),
      })
    } catch (err) {
      showError(err)
    }
  },
})
