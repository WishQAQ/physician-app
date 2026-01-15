// 平台判断和适配工具
// @Author: Wish.WUJUNLONG
// @Date: 2025-01-14

/**
 * 获取当前平台
 * @returns {String} 平台标识
 */
export const getPlatform = () => {
  // #ifdef APP-PLUS
  return 'app'
  // #endif
  
  // #ifdef MP-WEIXIN
  return 'mp-weixin'
  // #endif
  
  // #ifdef H5
  return 'h5'
  // #endif
  
  return 'unknown'
}

/**
 * 是否为 App 端
 * @returns {Boolean}
 */
export const isApp = () => {
  // #ifdef APP-PLUS
  return true
  // #endif
  return false
}

/**
 * 是否为小程序端
 * @returns {Boolean}
 */
export const isMiniProgram = () => {
  // #ifdef MP-WEIXIN
  return true
  // #endif
  return false
}

/**
 * 是否为 H5 端
 * @returns {Boolean}
 */
export const isH5 = () => {
  // #ifdef H5
  return true
  // #endif
  return false
}

/**
 * 获取系统信息
 * @returns {Object}
 */
export const getSystemInfo = () => {
  try {
    return uni.getSystemInfoSync()
  } catch (e) {
    console.error('获取系统信息失败', e)
    return {}
  }
}

/**
 * 获取状态栏高度
 * @returns {Number}
 */
export const getStatusBarHeight = () => {
  const systemInfo = getSystemInfo()
  return systemInfo.statusBarHeight || 0
}

/**
 * 获取导航栏高度（状态栏 + 标题栏）
 * @returns {Number}
 */
export const getNavBarHeight = () => {
  const statusBarHeight = getStatusBarHeight()
  
  // #ifdef APP-PLUS
  // App 端导航栏高度 = 状态栏高度 + 44
  return statusBarHeight + 44
  // #endif
  
  // #ifdef MP-WEIXIN
  // 小程序端需要获取胶囊按钮信息
  const menuButtonInfo = uni.getMenuButtonBoundingClientRect()
  return menuButtonInfo.bottom + menuButtonInfo.top - statusBarHeight
  // #endif
  
  // #ifdef H5
  return statusBarHeight + 44
  // #endif
  
  return 44
}

/**
 * 获取底部安全区域高度
 * @returns {Number}
 */
export const getSafeAreaBottom = () => {
  const systemInfo = getSystemInfo()
  const safeArea = systemInfo.safeArea || {}
  const screenHeight = systemInfo.screenHeight || 0
  return screenHeight - (safeArea.bottom || screenHeight)
}

/**
 * 请求权限
 * @param {String} scope 权限范围
 * @returns {Promise}
 */
export const requestPermission = (scope) => {
  return new Promise((resolve, reject) => {
    uni.authorize({
      scope,
      success: () => resolve(true),
      fail: () => {
        // 权限被拒绝，引导用户打开设置
        uni.showModal({
          title: '权限申请',
          content: '需要您授权才能使用该功能',
          confirmText: '去设置',
          success: (res) => {
            if (res.confirm) {
              uni.openSetting({
                success: (settingRes) => {
                  if (settingRes.authSetting[scope]) {
                    resolve(true)
                  } else {
                    reject(new Error('用户拒绝授权'))
                  }
                }
              })
            } else {
              reject(new Error('用户拒绝授权'))
            }
          }
        })
      }
    })
  })
}

/**
 * 检查权限
 * @param {String} scope 权限范围
 * @returns {Promise}
 */
export const checkPermission = (scope) => {
  return new Promise((resolve) => {
    uni.getSetting({
      success: (res) => {
        if (res.authSetting[scope]) {
          resolve(true)
        } else {
          resolve(false)
        }
      },
      fail: () => resolve(false)
    })
  })
}

/**
 * 设置分享信息（小程序专用）
 * @param {Object} options 分享配置
 */
export const setShareInfo = (options = {}) => {
  // #ifdef MP-WEIXIN
  return {
    title: options.title || '医生端APP',
    path: options.path || '/pages/home/index',
    imageUrl: options.imageUrl || ''
  }
  // #endif
  
  return null
}

/**
 * 监听应用前后台切换（App 专用）
 * @param {Function} onShow 前台回调
 * @param {Function} onHide 后台回调
 */
export const watchAppState = (onShow, onHide) => {
  // #ifdef APP-PLUS
  plus.globalEvent.addEventListener('resume', () => {
    console.log('应用进入前台')
    onShow && onShow()
  })
  
  plus.globalEvent.addEventListener('pause', () => {
    console.log('应用进入后台')
    onHide && onHide()
  })
  // #endif
}

/**
 * 振动反馈
 * @param {String} type 振动类型：short-短振动 long-长振动
 */
export const vibrate = (type = 'short') => {
  if (type === 'short') {
    uni.vibrateShort()
  } else {
    uni.vibrateLong()
  }
}

/**
 * 复制到剪贴板
 * @param {String} data 要复制的内容
 * @returns {Promise}
 */
export const copyToClipboard = (data) => {
  return new Promise((resolve, reject) => {
    uni.setClipboardData({
      data,
      success: () => {
        uni.showToast({
          title: '复制成功',
          icon: 'success'
        })
        resolve()
      },
      fail: reject
    })
  })
}

/**
 * 拨打电话
 * @param {String} phoneNumber 电话号码
 */
export const makePhoneCall = (phoneNumber) => {
  uni.makePhoneCall({
    phoneNumber
  })
}

/**
 * 预览图片
 * @param {Array} urls 图片地址数组
 * @param {Number} current 当前显示图片的索引
 */
export const previewImage = (urls, current = 0) => {
  uni.previewImage({
    urls,
    current
  })
}

/**
 * 保存图片到相册
 * @param {String} filePath 图片路径
 * @returns {Promise}
 */
export const saveImageToPhotosAlbum = async (filePath) => {
  // 检查权限
  const hasPermission = await checkPermission('scope.writePhotosAlbum')
  
  if (!hasPermission) {
    await requestPermission('scope.writePhotosAlbum')
  }
  
  return new Promise((resolve, reject) => {
    uni.saveImageToPhotosAlbum({
      filePath,
      success: () => {
        uni.showToast({
          title: '保存成功',
          icon: 'success'
        })
        resolve()
      },
      fail: reject
    })
  })
}
