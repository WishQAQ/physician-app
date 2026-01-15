/**
 * @Description: 本地存储工具
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-15
 */

// 简单加密解密
const SECRET_KEY = 'physician-app-secret'

/**
 * 简单加密 可更换AES加密
 * @param {string} data - 要加密的数据
 * @returns {string} 加密后的数据
 */
function encrypt(data) {
  try {
    const str = JSON.stringify(data)
    return btoa(unescape(encodeURIComponent(str)))
  } catch (e) {
    console.error('加密失败', e)
    return data
  }
}

/**
 * 简单解密
 * @param {string} data - 要解密的数据
 * @returns {any} 解密后的数据
 */
function decrypt(data) {
  try {
    const str = decodeURIComponent(escape(atob(data)))
    return JSON.parse(str)
  } catch (e) {
    console.error('解密失败', e)
    return data
  }
}

/**
 * 存储数据
 * @param {string} key - 键名
 * @param {any} value - 值
 * @param {boolean} encrypt - 是否加密，默认 false
 */
export function setStorage(key, value, needEncrypt = false) {
  try {
    const data = needEncrypt ? encrypt(value) : value
    uni.setStorageSync(key, data)
  } catch (e) {
    console.error('存储数据失败', e)
  }
}

/**
 * 获取数据
 * @param {string} key - 键名
 * @param {boolean} decrypt - 是否解密，默认 false
 * @returns {any} 返回数据
 */
export function getStorage(key, needDecrypt = false) {
  try {
    const data = uni.getStorageSync(key)
    if (!data) return null
    return needDecrypt ? decrypt(data) : data
  } catch (e) {
    console.error('获取数据失败', e)
    return null
  }
}

/**
 * 删除数据
 * @param {string} key - 键名
 */
export function removeStorage(key) {
  try {
    uni.removeStorageSync(key)
  } catch (e) {
    console.error('删除数据失败', e)
  }
}

// 清空所有数据
export function clearStorage() {
  try {
    uni.clearStorageSync()
  } catch (e) {
    console.error('清空数据失败', e)
  }
}

/**
 * 获取所有键名
 * @returns {string[]} 键名数组
 */
export function getStorageKeys() {
  try {
    const info = uni.getStorageInfoSync()
    return info.keys || []
  } catch (e) {
    console.error('获取键名失败', e)
    return []
  }
}

/**
 * 获取存储信息
 * @returns {Object} 存储信息
 */
export function getStorageInfo() {
  try {
    return uni.getStorageInfoSync()
  } catch (e) {
    console.error('获取存储信息失败', e)
    return {
      keys: [],
      currentSize: 0,
      limitSize: 0
    }
  }
}
