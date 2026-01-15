/**
 * @Description: 用户认证状态管理
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-14
 */
import { defineStore } from 'pinia'
import { AuthService } from '@/services/api/auth'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: null,              // 登录凭证
    refreshToken: null,       // 刷新凭证
    tokenExpiry: null,        // 凭证过期时间
    isLoggedIn: false         // 是否已登录
  }),
  
  getters: {
    // 检查凭证是否还有效
    isTokenValid: (state) => {
      if (!state.token || !state.tokenExpiry) return false
      return Date.now() < state.tokenExpiry
    }
  },
  
  actions: {
    /**
     * 用户登录
     * @param {string} username - 用户名
     * @param {string} password - 密码
     */
    async login(username, password) {
      try {
        const res = await AuthService.login(username, password)
        this.setTokens(res.token, res.refreshToken, res.expiry)
        this.isLoggedIn = true
        
        // 登录成功后初始化 IM
        const chatStore = useChatStore()
        if (chatStore && res.user) {
          chatStore.initIM(res.user.imUsername, res.user.imPassword)
        }
        
        return res
      } catch (error) {
        console.error('登录失败', error)
        throw error
      }
    },
    
    // 刷新登录凭证
    async refreshAccessToken() {
      try {
        const res = await AuthService.refreshToken(this.refreshToken)
        this.setTokens(res.token, this.refreshToken, res.expiry)
      } catch (error) {
        console.error('刷新凭证失败', error)
        // 刷新失败，清空登录状态
        this.logout()
        throw error
      }
    },
    
    // 退出登录
    async logout() {
      try {
        await AuthService.logout()
      } catch (error) {
        console.error('退出登录失败', error)
      } finally {
        // 无论接口是否成功，都清空本地状态
        this.token = null
        this.refreshToken = null
        this.tokenExpiry = null
        this.isLoggedIn = false
        
        // 断开 IM 连接
        const chatStore = useChatStore()
        if (chatStore) {
          chatStore.disconnectIM()
        }
        
        // 跳转到登录页
        uni.reLaunch({
          url: '/pages/login/index'
        })
      }
    },
    
    // 设置凭证信息
    setTokens(token, refreshToken, expiry) {
      this.token = token
      this.refreshToken = refreshToken
      this.tokenExpiry = expiry
    }
  },
  
  // 持久化配置
  persist: {
    enabled: true,
    strategies: [
      {
        key: 'auth',
        storage: localStorage,
        paths: ['token', 'refreshToken', 'tokenExpiry', 'isLoggedIn']
      }
    ]
  }
})

// 避免循环依赖，延迟导入
function useChatStore() {
  try {
    const { useChatStore: chatStore } = require('./chat')
    return chatStore()
  } catch (e) {
    return null
  }
}
