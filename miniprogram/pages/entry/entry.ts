import { ROLE_HOME, ROUTES } from '../../constants/index'
import { getSession } from '../../services/auth'
import { joinTerm } from '../../services/member'
import { showError } from '../../utils/feedback'
import { withQuery } from '../../utils/format'

Page({
  async onLoad(options: Record<string, string | undefined>) {
    const token = options.scene ? decodeURIComponent(options.scene) : ''
    try {
      const session = await getSession()
      if (!session.role) {
        wx.reLaunch({
          url: token ? withQuery(ROUTES.register, { token }) : ROUTES.welcome,
        })
        return
      }
      if (token && session.role === 'student') {
        await joinTerm(token)
      }
      wx.reLaunch({ url: ROLE_HOME[session.role] })
    } catch (err) {
      showError(err)
    }
  },
})
