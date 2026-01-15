// 统一的提示工具
// @Author: Wish.WUJUNLONG
// @Date: 2025-01-15

/**
 * 成功提示
 * @param {String} title 提示文字
 * @param {Number} duration 持续时间（毫秒）
 */
export const showSuccess = (title, duration = 2000) => {
  uni.showToast({
    title,
    icon: 'success',
    duration
  })
}

/**
 * 错误提示
 * @param {String} title 提示文字
 * @param {Number} duration 持续时间（毫秒）
 */
export const showError = (title, duration = 2000) => {
  uni.showToast({
    title,
    icon: 'error',
    duration
  })
}

/**
 * 普通提示
 * @param {String} title 提示文字
 * @param {Number} duration 持续时间（毫秒）
 */
export const showToast = (title, duration = 2000) => {
  uni.showToast({
    title,
    icon: 'none',
    duration
  })
}

/**
 * 显示加载提示
 * @param {String} title 提示文字
 * @param {Boolean} mask 是否显示透明蒙层
 */
export const showLoading = (title = '加载中...', mask = true) => {
  uni.showLoading({
    title,
    mask
  })
}

/**
 * 隐藏加载提示
 */
export const hideLoading = () => {
  uni.hideLoading()
}

/**
 * 确认对话框
 * @param {Object} options 配置项
 * @returns {Promise}
 */
export const showModal = (options = {}) => {
  return new Promise((resolve, reject) => {
    uni.showModal({
      title: options.title || '提示',
      content: options.content || '',
      showCancel: options.showCancel !== false,
      cancelText: options.cancelText || '取消',
      confirmText: options.confirmText || '确定',
      success: (res) => {
        if (res.confirm) {
          resolve(true)
        } else if (res.cancel) {
          resolve(false)
        }
      },
      fail: reject
    })
  })
}

/**
 * 操作菜单
 * @param {Array} itemList 菜单项列表
 * @returns {Promise}
 */
export const showActionSheet = (itemList = []) => {
  return new Promise((resolve, reject) => {
    uni.showActionSheet({
      itemList,
      success: (res) => {
        resolve(res.tapIndex)
      },
      fail: reject
    })
  })
}
