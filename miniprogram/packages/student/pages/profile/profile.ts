import { CONSENT_TEXT, ROLE_LABEL, ROUTES, STUDENT_TABS } from '../../../../constants/index'
import { ensureRole, getSession, logout } from '../../../../services/auth'
import { showError } from '../../../../utils/feedback'

Page({
  data: {
    tabs: STUDENT_TABS,
    name: '',
    initial: '',
    roleLabel: '',
    consentText: CONSENT_TEXT,
    loading: true,
  },
  async onShow() {
    const session = await ensureRole(['student'])
    if (!session) {
      return
    }
    try {
      const current = await getSession()
      this.setData({
        name: current.name,
        initial: current.name.slice(0, 1),
        roleLabel: current.role ? ROLE_LABEL[current.role] : '',
      })
    } catch (err) {
      showError(err)
    } finally {
      this.setData({ loading: false })
    }
  },
  async onLogout() {
    const { confirm } = await wx.showModal({
      title: '退出登录',
      content: '退出后需要重新扫码或验证身份才能进入。',
    })
    if (!confirm) {
      return
    }
    try {
      await logout()
      wx.reLaunch({ url: ROUTES.entry })
    } catch (err) {
      showError(err)
    }
  },
})
