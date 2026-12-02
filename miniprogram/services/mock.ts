import type { Member, Review, Role, Session, Term, Theme, Work } from '../types/index'

type Payload = Record<string, unknown>

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR
const now = Date.now()

const sampleImages = [
  '/assets/mock/sample-1.jpg',
  '/assets/mock/sample-2.jpg',
  '/assets/mock/sample-3.jpg',
  '/assets/mock/sample-4.jpg',
  '/assets/mock/sample-5.jpg',
  '/assets/mock/sample-6.jpg',
  '/assets/mock/sample-7.jpg',
  '/assets/mock/sample-8.jpg',
]

const inviteQrImage = '/assets/mock/invite-qr.jpg'

const text = (payload: Payload, key: string): string => String(payload[key] ?? '')
const numberValue = (payload: Payload, key: string): number => Number(payload[key] ?? 0)
const booleanValue = (payload: Payload, key: string): boolean => Boolean(payload[key])
const uid = (prefix: string): string => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

let session: Session = { role: null, name: '', userId: '' }

const terms: Term[] = [
  {
    _id: 'term-demo',
    name: '2026年12月面授班',
    inviteToken: 'demo',
    memberCount: 6,
    createdAt: now - 10 * DAY,
  },
]

const themes: Theme[] = [
  {
    _id: 'theme-light',
    termId: 'term-demo',
    title: '光影人像',
    deadline: now + 5 * DAY,
    order: 1,
  },
  {
    _id: 'theme-city',
    termId: 'term-demo',
    title: '城市线条',
    deadline: now - 2 * DAY,
    order: 2,
  },
]

const members: Member[] = [
  { termId: 'term-demo', userId: 'mock-student', name: '林小满', joinedAt: now - 9 * DAY },
  { termId: 'term-demo', userId: 'mock-s2', name: '陈一鸣', joinedAt: now - 9 * DAY },
  { termId: 'term-demo', userId: 'mock-s3', name: '周可', joinedAt: now - 8 * DAY },
  { termId: 'term-demo', userId: 'mock-s4', name: '许知夏', joinedAt: now - 8 * DAY },
  { termId: 'term-demo', userId: 'mock-s5', name: '赵一', joinedAt: now - 7 * DAY },
  { termId: 'term-demo', userId: 'mock-s6', name: '宋晚', joinedAt: now - 6 * DAY },
]

const makeWork = (
  id: string,
  themeId: string,
  userId: string,
  userName: string,
  imageIndex: number,
  hoursAgo: number,
  featured = false,
  description = '',
): Work => ({
  _id: id,
  termId: 'term-demo',
  themeId,
  userId,
  userName,
  createdAt: now - hoursAgo * HOUR,
  updatedAt: now - hoursAgo * HOUR,
  originalFileId: sampleImages[imageIndex % sampleImages.length],
  thumbFileId: sampleImages[imageIndex % sampleImages.length],
  description,
  featured,
  featuredBy: featured ? 'mock-teacher' : undefined,
  featuredAt: featured ? now - HOUR : undefined,
})

const works: Work[] = [
  makeWork('work-1', 'theme-light', 'mock-student', '林小满', 0, 30, true, '午后窗边的自然光，想突出人物眼神。'),
  makeWork('work-2', 'theme-light', 'mock-student', '林小满', 1, 28, false, '尝试用侧逆光勾勒轮廓。'),
  makeWork('work-3', 'theme-light', 'mock-student', '林小满', 2, 26, false, '低机位拍摄，背景做了虚化。'),
  makeWork('work-4', 'theme-light', 'mock-s2', '陈一鸣', 3, 24, true, '棚拍单灯，想练习光比控制。'),
  makeWork('work-5', 'theme-light', 'mock-s2', '陈一鸣', 4, 22, false, '自然光加反光板补脸。'),
  makeWork('work-6', 'theme-light', 'mock-s3', '周可', 5, 20, false, '窗光人像，色调偏暖。'),
  makeWork('work-7', 'theme-light', 'mock-s4', '许知夏', 6, 18, true, '利用百叶窗制造条纹光。'),
  makeWork('work-8', 'theme-light', 'mock-s4', '许知夏', 7, 16, false, '夜景人像，环境光为主。'),
  makeWork('work-9', 'theme-city', 'mock-student', '林小满', 1, 80, false, '雨后的街道反光。'),
  makeWork('work-10', 'theme-city', 'mock-student', '林小满', 3, 78, true, '仰拍建筑线条。'),
  makeWork('work-11', 'theme-city', 'mock-s2', '陈一鸣', 5, 76, false, '地铁站的重复结构。'),
  makeWork('work-12', 'theme-city', 'mock-s3', '周可', 2, 74, false, '高架桥下的引导线。'),
  makeWork('work-13', 'theme-city', 'mock-s3', '周可', 4, 72, true, '老城区的窗格。'),
  makeWork('work-14', 'theme-city', 'mock-s4', '许知夏', 6, 70, false, '玻璃幕墙的反射。'),
]

const reviews: Review[] = [
  { _id: 'review-1', workId: 'work-1', reviewerId: 'mock-teacher', rating: 5, comment: '光影层次很好，眼神光很干净，继续保持。', createdAt: now - 20 * HOUR },
  { _id: 'review-2', workId: 'work-2', reviewerId: 'mock-teacher', rating: 4, comment: '轮廓光不错，面部稍微欠曝，可以补一点反光。', createdAt: now - 19 * HOUR },
  { _id: 'review-3', workId: 'work-3', reviewerId: 'mock-teacher', rating: 3, comment: '低机位有想法，但背景元素有点抢主体。', createdAt: now - 18 * HOUR },
  { _id: 'review-4', workId: 'work-4', reviewerId: 'mock-teacher', rating: 5, comment: '光比控制得很稳，质感高级。', createdAt: now - 17 * HOUR },
  { _id: 'review-5', workId: 'work-5', reviewerId: 'mock-teacher', rating: 4, comment: '肤色自然，注意下颌线的阴影。', createdAt: now - 16 * HOUR },
  { _id: 'review-6', workId: 'work-6', reviewerId: 'mock-teacher', rating: 3, comment: '色调舒服，构图可以再紧一点。', createdAt: now - 15 * HOUR },
  { _id: 'review-7', workId: 'work-7', reviewerId: 'mock-teacher', rating: 5, comment: '条纹光用得很巧妙，情绪到位。', createdAt: now - 14 * HOUR },
  { _id: 'review-8', workId: 'work-8', reviewerId: 'mock-teacher', rating: 4, comment: '夜景噪点控制不错，高光略抢。', createdAt: now - 13 * HOUR },
  { _id: 'review-9', workId: 'work-9', reviewerId: 'mock-teacher', rating: 4, comment: '反光利用得好，画面有点灰，可以加对比。', createdAt: now - 60 * HOUR },
  { _id: 'review-10', workId: 'work-10', reviewerId: 'mock-teacher', rating: 5, comment: '线条很有力量，透视关系准确。', createdAt: now - 59 * HOUR },
  { _id: 'review-11', workId: 'work-11', reviewerId: 'mock-teacher', rating: 4, comment: '重复结构有趣，注意画面边缘。', createdAt: now - 58 * HOUR },
  { _id: 'review-12', workId: 'work-12', reviewerId: 'mock-teacher', rating: 3, comment: '引导线明确，主体可以更突出。', createdAt: now - 57 * HOUR },
  { _id: 'review-13', workId: 'work-13', reviewerId: 'mock-teacher', rating: 5, comment: '窗格节奏感很好，细节耐看。', createdAt: now - 56 * HOUR },
]

const currentUser = (): { userId: string; name: string } => ({
  userId: session.userId || 'mock-student',
  name: session.name || '示例学员',
})

const joinTerm = (term: Term, userId: string, name: string): void => {
  if (!members.some((member) => member.termId === term._id && member.userId === userId)) {
    members.push({ termId: term._id, userId, name, joinedAt: Date.now() })
  } else {
    const member = members.find((item) => item.termId === term._id && item.userId === userId)
    if (member) {
      member.name = name
    }
  }
  term.memberCount = members.filter((member) => member.termId === term._id).length
}

const findTheme = (themeId: string): Theme => {
  const theme = themes.find((item) => item._id === themeId)
  if (!theme) {
    throw new Error('主题不存在')
  }
  return theme
}

const findWork = (workId: string): Work => {
  const work = works.find((item) => item._id === workId)
  if (!work) {
    throw new Error('作品不存在')
  }
  return work
}

const listByTheme = (themeId: string): Work[] => works.filter((work) => work.themeId === themeId)
const listByTerm = (termId: string): Work[] => works.filter((work) => work.termId === termId)
const workIdsOfTerm = (termId: string): string[] => listByTerm(termId).map((work) => work._id)

const sortedWorks = (list: Work[]): Work[] => list.slice().sort((a, b) => b.createdAt - a.createdAt)
const sortedReviews = (list: Review[]): Review[] => list.slice().sort((a, b) => b.createdAt - a.createdAt)

const terminateWork = (workId: string): void => {
  const index = works.findIndex((work) => work._id === workId)
  if (index >= 0) {
    works.splice(index, 1)
  }
  for (let i = reviews.length - 1; i >= 0; i -= 1) {
    if (reviews[i].workId === workId) {
      reviews.splice(i, 1)
    }
  }
}

export async function mockCall<T>(service: string, action: string, payload: Payload): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, 80))
  const result = handleCall(service, action, payload)
  return result as T
}

function handleCall(service: string, action: string, payload: Payload): unknown {
  switch (`${service}.${action}`) {
    case 'auth.session':
      return { ...session }
    case 'auth.registerStudent': {
      const name = text(payload, 'name')
      const token = text(payload, 'inviteToken')
      const term = terms.find((item) => item.inviteToken === token) ?? terms[0]
      session = { role: 'student', name, userId: 'mock-student' }
      joinTerm(term, 'mock-student', name)
      works.forEach((work) => {
        if (work.userId === 'mock-student') {
          work.userName = name
        }
      })
      return undefined
    }
    case 'auth.sendStaffCode':
      return undefined
    case 'auth.loginStaff': {
      const role: Role = text(payload, 'code') === '888888' ? 'assistant' : 'teacher'
      session = {
        role,
        name: role === 'assistant' ? '助理小周' : '王老师',
        userId: role === 'assistant' ? 'mock-assistant' : 'mock-teacher',
      }
      return role
    }
    case 'auth.logout':
      session = { role: null, name: '', userId: '' }
      return undefined

    case 'term.list':
      return terms.slice().sort((a, b) => b.createdAt - a.createdAt)
    case 'term.create': {
      const term: Term = {
        _id: uid('term'),
        name: text(payload, 'name'),
        inviteToken: uid('invite'),
        memberCount: 0,
        createdAt: Date.now(),
      }
      terms.push(term)
      return term
    }
    case 'term.getTheme':
      return findTheme(text(payload, 'themeId'))
    case 'term.listThemes':
      return themes
        .filter((theme) => theme.termId === text(payload, 'termId'))
        .slice()
        .sort((a, b) => a.order - b.order)
    case 'term.saveTheme': {
      const themeId = text(payload, 'themeId')
      if (themeId) {
        const theme = findTheme(themeId)
        theme.title = text(payload, 'title')
        theme.deadline = numberValue(payload, 'deadline')
        return theme
      }
      const termId = text(payload, 'termId')
      const theme: Theme = {
        _id: uid('theme'),
        termId,
        title: text(payload, 'title'),
        deadline: numberValue(payload, 'deadline'),
        order: themes.filter((item) => item.termId === termId).length + 1,
      }
      themes.push(theme)
      return theme
    }
    case 'term.inviteQr':
      return { url: inviteQrImage }

    case 'member.join': {
      const token = text(payload, 'inviteToken')
      const term = terms.find((item) => item.inviteToken === token) ?? terms[0]
      const user = currentUser()
      joinTerm(term, user.userId, user.name)
      return undefined
    }
    case 'member.list':
      return members.filter((member) => member.termId === text(payload, 'termId'))

    case 'work.submit': {
      const theme = findTheme(text(payload, 'themeId'))
      const user = currentUser()
      const work: Work = {
        _id: uid('work'),
        termId: theme.termId,
        themeId: theme._id,
        userId: user.userId,
        userName: user.name,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        originalFileId: text(payload, 'originalFileId'),
        thumbFileId: text(payload, 'thumbFileId'),
        description: text(payload, 'description'),
        featured: false,
      }
      works.push(work)
      return work
    }
    case 'work.get':
      return findWork(text(payload, 'workId'))
    case 'work.listMine': {
      const user = currentUser()
      return sortedWorks(works.filter((work) => work.userId === user.userId && work.termId === text(payload, 'termId')))
    }
    case 'work.listByTheme':
      return sortedWorks(listByTheme(text(payload, 'themeId')))
    case 'work.listByTerm':
      return sortedWorks(listByTerm(text(payload, 'termId')))
    case 'work.setFeatured': {
      const work = findWork(text(payload, 'workId'))
      work.featured = booleanValue(payload, 'featured')
      work.featuredBy = work.featured ? currentUser().userId : undefined
      work.featuredAt = work.featured ? Date.now() : undefined
      return undefined
    }
    case 'work.delete':
      terminateWork(text(payload, 'workId'))
      return undefined

    case 'review.save': {
      if (session.role === 'assistant') {
        throw new Error('助理不能点评')
      }
      const workId = text(payload, 'workId')
      const reviewerId = currentUser().userId
      const rating = numberValue(payload, 'rating')
      const comment = text(payload, 'comment')
      const existing = reviews.find((review) => review.workId === workId && review.reviewerId === reviewerId)
      if (existing) {
        existing.rating = rating
        existing.comment = comment
        existing.createdAt = Date.now()
        return existing
      }
      const review: Review = {
        _id: uid('review'),
        workId,
        reviewerId,
        rating,
        comment,
        createdAt: Date.now(),
      }
      reviews.push(review)
      return review
    }
    case 'review.getMine': {
      const list = sortedReviews(reviews.filter((review) => review.workId === text(payload, 'workId')))
      return list[0] ?? null
    }
    case 'review.listByWork':
      return sortedReviews(reviews.filter((review) => review.workId === text(payload, 'workId')))
    case 'review.listByTerm': {
      const ids = workIdsOfTerm(text(payload, 'termId'))
      return sortedReviews(reviews.filter((review) => ids.includes(review.workId)))
    }
    case 'review.listWorks': {
      const termId = text(payload, 'termId')
      const themeId = text(payload, 'themeId')
      return sortedWorks(works.filter((work) => work.termId === termId && (!themeId || work.themeId === themeId)))
    }

    case 'media.workImageUrl': {
      const work = findWork(text(payload, 'workId'))
      const url = text(payload, 'kind') === 'original' ? work.originalFileId : work.thumbFileId
      return { url: url || sampleImages[0] }
    }

    default:
      throw new Error(`Mock 未实现：${service}.${action}`)
  }
}
