Component({
  properties: {
    value: {
      type: Number,
      value: 0,
    },
    readonly: {
      type: Boolean,
      value: false,
    },
  },
  data: {
    stars: [1, 2, 3, 4, 5],
  },
  methods: {
    onTap(e: WechatMiniprogram.BaseEvent) {
      if (this.data.readonly) {
        return
      }
      const { score } = e.currentTarget.dataset as { score: number }
      this.setData({ value: score })
      this.triggerEvent('change', { value: score })
    },
  },
})
