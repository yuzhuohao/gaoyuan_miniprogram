import { USE_MOCK } from './constants/index'

App<IAppOption>({
  globalData: {},
  onLaunch() {
    if (USE_MOCK || !wx.cloud) {
      return
    }
    try {
      wx.cloud.init({
        env: 'DYNAMIC_CURRENT_ENV',
        traceUser: true,
      })
    } catch (err) {
      console.warn('cloud init failed', err)
    }
  },
})
