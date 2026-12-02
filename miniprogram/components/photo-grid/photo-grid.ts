import { getWorkImageUrl } from '../../services/media'
import type { WorkView } from '../../types/index'

interface GridItem extends WorkView {
  url: string
  rating: number
  featured: boolean
}

Component({
  properties: {
    works: {
      type: Array,
      value: [] as WorkView[],
      observer: 'loadThumbs',
    },
  },
  data: {
    items: [] as GridItem[],
  },
  methods: {
    async loadThumbs(works: WorkView[]) {
      const list = works ?? []
      const items = await Promise.all(
        list.map(async (work) => ({
          ...work,
          url: work.thumbUrl || (await getWorkImageUrl(work._id, 'thumb').catch(() => '')),
          rating: work.rating ?? 0,
          featured: work.featured ?? false,
        })),
      )
      this.setData({ items })
    },
    onTap(e: WechatMiniprogram.BaseEvent) {
      const { id } = e.currentTarget.dataset as { id: string }
      this.triggerEvent('select', { workId: id })
    },
  },
})
