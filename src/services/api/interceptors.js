/**
 * @Description: 请求/响应拦截器
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-14
 */
import { useAuthStore } from '@/stores/auth'
import { ERROR_CODE_MAP } from '@/utils/constants'

// 请求拦截器 - 自动添加登录凭证
export const authRequestInterceptor = (config) => {
  const authStore = useAuthStore()
  
  // 如果有 token，自动添加到请求头
  if (authStore.token) {
    config.header = {
      ...config.header,
      'Authorization': `Bearer ${authStore.token}`
    }
  }
  
  // 添加通用请求头
  config.header = {
    ...config.header,
    'Content-Type': 'application/json'
  }
  
  return config
}

// 响应拦截器 - 处理错误和 401
export const authResponseInterceptor = async (response) => {
  const authStore = useAuthStore()
  
  // 401 表示凭证失效，尝试刷新
  if (response.statusCode === 401) {
    try {
      // 尝试刷新凭证
      await authStore.refreshAccessToken()
      
      // 刷新成功，重试原请求
      // 注意：这里需要重新发起请求，但为了避免循环，我们直接抛出错误让调用方重试
      throw new Error('TOKEN_EXPIRED')
    } catch (error) {
      // 刷新失败，跳转登录页
      authStore.logout()
      
      uni.showToast({
        title: '登录已过期，请重新登录',
        icon: 'none'
      })
      
      throw error
    }
  }
  
  // 其他错误码处理
  if (response.statusCode !== 200) {
    const errorMessage = ERROR_CODE_MAP[response.statusCode] || '请求失败'
    
    // 显示错误提示
    uni.showToast({
      title: errorMessage,
      icon: 'none'
    })
    
    // 返回标准化的错误对象
    const error = new Error(errorMessage)
    error.code = response.statusCode
    error.data = response.data
    throw error
  }
  
  return response
}

// 错误拦截器 - 处理网络错误
export const errorInterceptor = (error) => {
  console.error('请求错误', error)
  
  // 网络错误
  if (error.isNetworkError) {
    uni.showToast({
      title: '网络连接失败，请检查网络',
      icon: 'none'
    })
  }
  
  throw error
}
