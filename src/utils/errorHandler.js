// 全局错误处理
// @Author: Wish.WUJUNLONG
// @Date: 2025-01-14

import { showError } from './toast'

/**
 * 错误日志记录
 * @param {Error} error 错误对象
 * @param {String} context 错误上下文
 */
export const logError = (error, context = '') => {
  const errorInfo = {
    message: error.message || '未知错误',
    stack: error.stack || '',
    context,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent || '',
    url: window.location.href || ''
  }
  
  console.error('[错误日志]', errorInfo)
  
  // 这里可以上报到服务器
  // reportErrorToServer(errorInfo)
}

/**
 * 处理 API 错误
 * @param {Error} error 错误对象
 * @param {Boolean} showToast 是否显示提示
 */
export const handleApiError = (error, showToast = true) => {
  let message = '请求失败，请稍后重试'
  
  if (error.response) {
    // 服务器返回错误
    const { status, data } = error.response
    
    switch (status) {
      case 400:
        message = data.message || '请求参数错误'
        break
      case 401:
        message = '登录已过期，请重新登录'
        // 跳转到登录页
        setTimeout(() => {
          uni.reLaunch({
            url: '/pages/login/index'
          })
        }, 1500)
        break
      case 403:
        message = '没有权限访问'
        break
      case 404:
        message = '请求的资源不存在'
        break
      case 500:
        message = '服务器错误'
        break
      default:
        message = data.message || '请求失败'
    }
  } else if (error.request) {
    // 请求已发出但没有收到响应
    message = '网络连接失败，请检查网络'
  }
  
  if (showToast) {
    showError(message)
  }
  
  // 记录错误日志
  logError(error, 'API请求')
  
  return message
}

/**
 * 处理业务错误
 * @param {Error} error 错误对象
 * @param {String} context 错误上下文
 */
export const handleBusinessError = (error, context = '') => {
  const message = error.message || '操作失败'
  showError(message)
  logError(error, context)
}

/**
 * 全局 Promise 错误捕获
 */
export const setupGlobalErrorHandler = () => {
  // 捕获未处理的 Promise 错误
  window.addEventListener('unhandledrejection', (event) => {
    console.error('未处理的 Promise 错误:', event.reason)
    logError(event.reason, 'Promise未捕获')
    event.preventDefault()
  })
  
  // 捕获全局错误
  window.addEventListener('error', (event) => {
    console.error('全局错误:', event.error)
    logError(event.error, '全局错误')
    event.preventDefault()
  })
}
