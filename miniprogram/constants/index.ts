import type { Role, TabItem } from '../types/index'

export const USE_MOCK = true

export const CONSENT_VERSION = 'v2'

export const CONSENT_TEXT =
  '我已阅读并同意《授权与隐私说明》：同意老师在班级内查看并点评我提交的作业；同意我的作品可能用于课程公开宣传（如朋友圈、作品展示页）。'

export const ROUTES = {
  entry: '/pages/entry/entry',
  welcome: '/pages/welcome/welcome',
  register: '/pages/register/register',
  material: '/pages/material/material',
  photo: '/pages/photo/photo',
  studentHome: '/packages/student/pages/home/home',
  studentUpload: '/packages/student/pages/upload/upload',
  studentWorks: '/packages/student/pages/works/works',
  themeWall: '/packages/student/pages/theme-wall/theme-wall',
  studentProfile: '/packages/student/pages/profile/profile',
  teacherClasses: '/packages/teacher/pages/classes/classes',
  classCreate: '/packages/teacher/pages/class-create/class-create',
  classQr: '/packages/teacher/pages/class-qr/class-qr',
  teacherTheme: '/packages/teacher/pages/theme/theme',
  teacherReview: '/packages/teacher/pages/review/review',
  archive: '/packages/teacher/pages/archive/archive',
  students: '/packages/teacher/pages/students/students',
} as const

export const STUDENT_TABS: TabItem[] = [
  { key: 'home', text: '首页', url: ROUTES.studentHome },
  { key: 'works', text: '我的作业', url: ROUTES.studentWorks },
  { key: 'profile', text: '我的', url: ROUTES.studentProfile },
]

export const TEACHER_TABS: TabItem[] = [
  { key: 'theme', text: '作业', url: ROUTES.teacherTheme },
  { key: 'material', text: '素材', url: ROUTES.material },
  { key: 'review', text: '回顾', url: ROUTES.teacherReview },
  { key: 'classes', text: '班级', url: ROUTES.teacherClasses },
]

export const ASSISTANT_TABS: TabItem[] = [
  { key: 'material', text: '素材', url: ROUTES.material },
]

export const ROLE_HOME: Record<Role, string> = {
  student: ROUTES.studentHome,
  teacher: ROUTES.teacherTheme,
  assistant: ROUTES.material,
}

export const ROLE_LABEL: Record<Role, string> = {
  student: '学员',
  teacher: '摄影师',
  assistant: '摄影助理',
}
