import { ROLE_HOME, ROUTES, USE_MOCK } from '../../constants/index'
import { loginStaff, sendStaffCode } from '../../services/auth'
import { showError } from '../../utils/feedback'
import { withQuery } from '../../utils/format'

const COUNTDOWN_SECONDS = 60
const PHONE_PATTERN = /^1\d{10}$/

let timer = 0

Page({
  data: {
    phone: '',
    code: '',
    countdown: 0,
    submitting: false,
    showInvite: false,
    inviteCode: '',
    mockMode: USE_MOCK,
  },
  onUnload() {
    clearInterval(timer)
  },
  onPhoneInput(e: WechatMiniprogram.Input) {
    this.setData({ phone: e.detail.value })
  },
  onCodeInput(e: WechatMiniprogram.Input) {
    this.setData({ code: e.detail.value })
  },
  onToggleInvite() {
    this.setData({ showInvite: !this.data.showInvite })
  },
  onInviteInput(e: WechatMiniprogram.Input) {
    this.setData({ inviteCode: e.detail.value })
  },
  onJoinByCode() {
    const token = this.data.inviteCode.trim()
    if (!token) {
      wx.showToast({ title: '请输入邀请码', icon: 'none' })
      return
    }
    wx.navigateTo({ url: withQuery(ROUTES.register, { token }) })
  },
  async onSendCode() {
    const { phone, countdown } = this.data
    if (countdown > 0) {
      return
    }
    if (!PHONE_PATTERN.test(phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    try {
      await sendStaffCode(phone)
      this.setData({ countdown: COUNTDOWN_SECONDS })
      clearInterval(timer)
      timer = setInterval(() => {
        const next = this.data.countdown - 1
        this.setData({ countdown: Math.max(next, 0) })
        if (next <= 0) {
          clearInterval(timer)
        }
      }, 1000)
    } catch (err) {
      showError(err)
    }
  },
  async onLogin() {
    const { phone, code } = this.data
    if (!PHONE_PATTERN.test(phone) || !code) {
      wx.showToast({ title: '请填写手机号和验证码', icon: 'none' })
      return
    }
    this.setData({ submitting: true })
    try {
      const role = await loginStaff(phone, code)
      wx.reLaunch({ url: ROLE_HOME[role] })
    } catch (err) {
      showError(err)
    } finally {
      this.setData({ submitting: false })
    }
  },
})
