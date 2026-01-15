/**
 * @Description: 网络请求封装
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-14
 */
import { authRequestInterceptor, authResponseInterceptor, errorInterceptor } from '@/services/api/interceptors'

class Request {
  constructor(config) {
    this.baseURL = config.baseURL
    this.timeout = config.timeout || 30000
    this.requestInterceptors = []  // 请求拦截器
    this.responseInterceptors = [] // 响应拦截器
  }
  
  // 添加请求拦截器
  addRequestInterceptor(onSuccess, onError) {
    this.requestInterceptors.push({ onSuccess, onError })
  }
  
  // 添加响应拦截器
  addResponseInterceptor(onSuccess, onError) {
    this.responseInterceptors.push({ onSuccess, onError })
  }
  
  // 发起请求
  async request(config) {
    // 合并配置
    const finalConfig = {
      url: this.baseURL + config.url,
      method: config.method || 'GET',
      data: config.data,
      header: config.header || {},
      timeout: config.timeout || this.timeout
    }
    
    // 执行请求拦截器
    for (const interceptor of this.requestInterceptors) {
      try {
        if (interceptor.onSuccess) {
          Object.assign(finalConfig, interceptor.onSuccess(finalConfig))
        }
      } catch (error) {
        if (interceptor.onError) {
          interceptor.onError(error)
        }
        throw error
      }
    }
    
    // 发起请求
    return new Promise((resolve, reject) => {
      uni.request({
        ...finalConfig,
        success: async (res) => {
          // 执行响应拦截器
          let response = res
          for (const interceptor of this.responseInterceptors) {
            try {
              if (interceptor.onSuccess) {
                response = await interceptor.onSuccess(response)
              }
            } catch (error) {
              if (interceptor.onError) {
                interceptor.onError(error)
              }
              reject(error)
              return
            }
          }
          resolve(response.data)
        },
        fail: (error) => {
          // 网络错误
          const err = new Error('网络连接失败')
          err.isNetworkError = true
          reject(err)
        }
      })
    })
  }
  
  // GET 请求
  get(url, params, config = {}) {
    return this.request({
      url,
      method: 'GET',
      data: params,
      ...config
    })
  }
  
  // POST 请求
  post(url, data, config = {}) {
    return this.request({
      url,
      method: 'POST',
      data,
      ...config
    })
  }
  
  // PUT 请求
  put(url, data, config = {}) {
    return this.request({
      url,
      method: 'PUT',
      data,
      ...config
    })
  }
  
  // DELETE 请求
  delete(url, params, config = {}) {
    return this.request({
      url,
      method: 'DELETE',
      data: params,
      ...config
    })
  }
}

// 创建请求实例
const request = new Request({
  baseURL: process.env.VUE_APP_API_BASE_URL || 'https://api.example.com',
  timeout: 30000
})

// 添加请求拦截器 - 自动添加登录凭证
request.addRequestInterceptor(authRequestInterceptor, errorInterceptor)

// 添加响应拦截器 - 处理 401 未授权
request.addResponseInterceptor(authResponseInterceptor, errorInterceptor)

export default request
