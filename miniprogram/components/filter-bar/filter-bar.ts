Component({
  properties: {
    items: {
      type: Array,
      value: [],
    },
    value: {
      type: String,
      value: '',
    },
  },
  methods: {
    onTap(e: WechatMiniprogram.BaseEvent) {
      const { id } = e.currentTarget.dataset as { id: string }
      if (id === this.data.value) {
        return
      }
      this.setData({ value: id })
      this.triggerEvent('change', { value: id })
    },
  },
})
