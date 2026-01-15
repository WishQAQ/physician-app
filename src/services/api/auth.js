/**
 * @Description: 认证相关接口
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-14
 */
import request from '@/utils/request'

export class AuthService {
  /**
   * 用户登录
   * @param {string} username - 用户名
   * @param {string} password - 密码
   * @returns {Promise} 返回登录凭证和用户信息
   */
  static async login(username, password) {
    return request.post('/auth/login', {
      username,
      password
    })
  }

  /**
   * 刷新凭证
   * @param {string} refreshToken - 刷新凭证
   * @returns {Promise} 返回新的登录凭证
   */
  static async refreshToken(refreshToken) {
    return request.post('/auth/refresh', {
      refreshToken
    })
  }


  // 退出登录
  static async logout() {
    return request.post('/auth/logout')
  }

  // 获取当前用户信息
  static async getCurrentUser() {
    return request.get('/auth/user')
  }
}
