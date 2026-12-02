import type { TabItem } from '../../types/index'

Component({
  properties: {
    tabs: {
      type: Array,
      value: [] as TabItem[],
    },
    current: {
      type: String,
      value: '',
    },
  },
  methods: {
    onTap(e: WechatMiniprogram.BaseEvent) {
      const { key, url } = e.currentTarget.dataset as { key: string; url: string }
      if (key === this.data.current) {
        return
      }
      wx.reLaunch({ url })
    },
  },
})
