Component({
  properties: {
    item: {
      type: Object,
      value: {},
    },
    showStats: {
      type: Boolean,
      value: false,
    },
    submittedCount: {
      type: Number,
      value: 0,
    },
    memberCount: {
      type: Number,
      value: 0,
    },
    notSubmittedNames: {
      type: String,
      value: '',
    },
    showActions: {
      type: Boolean,
      value: false,
    },
  },
  methods: {
    onSelect() {
      this.triggerEvent('select', { id: this.data.item._id })
    },
    onEdit() {
      this.triggerEvent('edit', { id: this.data.item._id })
    },
  },
})
