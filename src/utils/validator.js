/**
 * @Description: 数据验证工具
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-15
 */

/**
 * 验证手机号
 * @param {string} phone - 手机号
 * @returns {boolean} 是否有效
 */
export function validatePhone(phone) {
  const reg = /^1[3-9]\d{9}$/
  return reg.test(phone)
}

/**
 * 验证密码强度
 * @param {string} password - 密码
 * @returns {Object} { valid: boolean, message: string, strength: string }
 */
export function validatePassword(password) {
  if (!password) {
    return { valid: false, message: '密码不能为空', strength: 'weak' }
  }
  
  if (password.length < 6) {
    return { valid: false, message: '密码长度不能少于6位', strength: 'weak' }
  }
  
  if (password.length > 20) {
    return { valid: false, message: '密码长度不能超过20位', strength: 'weak' }
  }
  
  // 计算密码强度
  let strength = 'weak'
  let score = 0
  
  // 包含数字
  if (/\d/.test(password)) score++
  // 包含小写字母
  if (/[a-z]/.test(password)) score++
  // 包含大写字母
  if (/[A-Z]/.test(password)) score++
  // 包含特殊字符
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++
  
  if (score >= 3) {
    strength = 'strong'
  } else if (score >= 2) {
    strength = 'medium'
  }
  
  return {
    valid: true,
    message: '密码格式正确',
    strength
  }
}

/**
 * 验证邮箱
 * @param {string} email - 邮箱
 * @returns {boolean} 是否有效
 */
export function validateEmail(email) {
  const reg = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/
  return reg.test(email)
}

/**
 * 验证身份证号
 * @param {string} idCard - 身份证号
 * @returns {boolean} 是否有效
 */
export function validateIdCard(idCard) {
  const reg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/
  return reg.test(idCard)
}

/**
 * 验证是否为空
 * @param {any} value - 值
 * @returns {boolean} 是否为空
 */
export function isEmpty(value) {
  if (value === null || value === undefined) return true
  if (typeof value === 'string' && value.trim() === '') return true
  if (Array.isArray(value) && value.length === 0) return true
  if (typeof value === 'object' && Object.keys(value).length === 0) return true
  return false
}

/**
 * 验证是否为数字
 * @param {any} value - 值
 * @returns {boolean} 是否为数字
 */
export function isNumber(value) {
  return !isNaN(parseFloat(value)) && isFinite(value)
}

/**
 * 验证是否为整数
 * @param {any} value - 值
 * @returns {boolean} 是否为整数
 */
export function isInteger(value) {
  return Number.isInteger(Number(value))
}

/**
 * 验证范围
 * @param {number} value - 值
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {boolean} 是否在范围内
 */
export function isInRange(value, min, max) {
  const num = Number(value)
  return num >= min && num <= max
}
