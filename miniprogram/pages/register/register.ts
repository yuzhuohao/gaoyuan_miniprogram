import { CONSENT_TEXT, CONSENT_VERSION, ROUTES } from '../../constants/index'
import { registerStudent } from '../../services/auth'
import { showError } from '../../utils/feedback'

const PHONE_PATTERN = /^1\d{10}$/

Page({
  data: {
    token: '',
    name: '',
    phone: '',
    consented: false,
    submitting: false,
    consentText: CONSENT_TEXT,
    consentOpen: false,
  },
  onLoad(options: Record<string, string | undefined>) {
    const token = options.token ?? ''
    if (!token) {
      wx.reLaunch({ url: ROUTES.welcome })
      return
    }
    this.setData({ token })
  },
  onNameInput(e: WechatMiniprogram.Input) {
    this.setData({ name: e.detail.value })
  },
  onPhoneInput(e: WechatMiniprogram.Input) {
    this.setData({ phone: e.detail.value })
  },
  onConsentChange(e: WechatMiniprogram.CheckboxGroupChange) {
    this.setData({ consented: e.detail.value.length > 0 })
  },
  onToggleConsent() {
    this.setData({ consentOpen: !this.data.consentOpen })
  },
  async onSubmit() {
    const { token, name, phone, consented } = this.data
    if (!name.trim()) {
      wx.showToast({ title: '请填写姓名', icon: 'none' })
      return
    }
    if (!PHONE_PATTERN.test(phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    if (!consented) {
      wx.showToast({ title: '请先阅读并同意授权说明', icon: 'none' })
      return
    }
    this.setData({ submitting: true })
    try {
      await registerStudent({
        name: name.trim(),
        phone,
        consentVersion: CONSENT_VERSION,
        inviteToken: token,
      })
      wx.reLaunch({ url: ROUTES.studentHome })
    } catch (err) {
      showError(err)
    } finally {
      this.setData({ submitting: false })
    }
  },
})
