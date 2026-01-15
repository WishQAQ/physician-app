/**
 * @Description: 常量配置
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-15
 */

// API 基础地址
export const API_BASE_URL = process.env.VUE_APP_API_BASE_URL || 'https://api.example.com'

// 环信配置
export const EASEMOB_CONFIG = {
  appKey: process.env.VUE_APP_EASEMOB_APP_KEY || '',
  url: process.env.VUE_APP_EASEMOB_URL || 'wss://im-api.easemob.com/ws',
  isMultiLoginSessions: false,
  https: true
}

// 请求超时时间（毫秒）
export const REQUEST_TIMEOUT = 30000

// 图片上传配置
export const UPLOAD_CONFIG = {
  maxSize: 10, // 最大文件大小（MB）
  maxCount: 9, // 最多上传数量
  quality: 0.8, // 压缩质量
  accept: ['jpg', 'jpeg', 'png', 'gif'] // 允许的文件类型
}

// 处方状态
export const PRESCRIPTION_STATUS = {
  DRAFT: 'draft',       // 草稿
  SUBMITTED: 'submitted', // 已提交
  COMPLETED: 'completed'  // 已完成
}

// 处方状态文本映射
export const PRESCRIPTION_STATUS_TEXT = {
  [PRESCRIPTION_STATUS.DRAFT]: '草稿',
  [PRESCRIPTION_STATUS.SUBMITTED]: '已提交',
  [PRESCRIPTION_STATUS.COMPLETED]: '已完成'
}

// 消息类型
export const MESSAGE_TYPE = {
  TEXT: 'text',   // 文本
  IMAGE: 'image', // 图片
  VOICE: 'voice'  // 语音
}

// 消息状态
export const MESSAGE_STATUS = {
  SENDING: 'sending',     // 发送中
  SENT: 'sent',          // 已发送
  DELIVERED: 'delivered', // 已送达
  READ: 'read',          // 已读
  FAILED: 'failed'       // 失败
}

// 错误码映射
export const ERROR_CODE_MAP = {
  400: '请求参数错误',
  401: '未授权，请重新登录',
  403: '无权限访问',
  404: '请求的资源不存在',
  500: '服务器错误，请稍后重试',
  502: '网关错误',
  503: '服务暂时不可用',
  504: '网关超时'
}

// 本地存储键名
export const STORAGE_KEYS = {
  AUTH: 'auth',                    // 认证信息
  USER: 'user',                    // 用户信息
  CHAT: 'chat',                    // 聊天信息
  PRESCRIPTION: 'prescription',     // 处方信息
  REDIRECT_URL: 'redirectUrl'      // 重定向地址
}

// 分页配置
export const PAGINATION = {
  PAGE_SIZE: 20,      // 每页数量
  MAX_PAGE_SIZE: 100  // 最大每页数量
}

// IM 配置
export const IM_CONFIG = {
  MAX_RECONNECT_ATTEMPTS: 5,  // 最大重连次数
  RECONNECT_DELAY: 1000,      // 重连延迟（毫秒）
  MAX_MESSAGES_PER_CONVERSATION: 100 // 每个会话最多保存的消息数
}

// 正则表达式
export const REGEX = {
  PHONE: /^1[3-9]\d{9}$/,
  EMAIL: /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/,
  ID_CARD: /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/
}

// 日期格式
export const DATE_FORMAT = {
  FULL: 'YYYY-MM-DD HH:mm:ss',
  DATE: 'YYYY-MM-DD',
  TIME: 'HH:mm:ss',
  DATETIME: 'YYYY-MM-DD HH:mm'
}
