/**
 * @Description: 屏幕方向控制工具
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-22
 */

/**
 * 锁定屏幕方向
 * @param {string} orientation - 屏幕方向 'landscape' | 'portrait'
 */
export function lockOrientation(orientation = 'landscape') {
  // #ifdef APP-PLUS
  try {
    if (orientation === 'landscape') {
      plus.screen.lockOrientation('landscape-primary')
    } else {
      plus.screen.lockOrientation('portrait-primary')
    }
  } catch (error) {
    console.error('App 端屏幕方向锁定失败:', error)
  }
  // #endif
  
  // #ifdef H5
  if (screen && screen.orientation && screen.orientation.lock) {
    try {
      const lockResult = screen.orientation.lock(orientation)
      if (lockResult && typeof lockResult.catch === 'function') {
        lockResult.catch(() => {
          console.log('H5 端屏幕方向锁定失败')
        })
      }
    } catch (error) {
      console.log('H5 端屏幕方向锁定异常:', error)
    }
  }
  // #endif
}

/**
 * 解锁屏幕方向
 */
export function unlockOrientation() {
  // #ifdef APP-PLUS
  try {
    plus.screen.unlockOrientation()
  } catch (error) {
    console.error('App 端屏幕方向解锁失败:', error)
  }
  // #endif
  
  // #ifdef H5
  if (screen && screen.orientation && screen.orientation.unlock) {
    try {
      const unlockResult = screen.orientation.unlock()
      if (unlockResult && typeof unlockResult.catch === 'function') {
        unlockResult.catch(() => {
          console.log('H5 端屏幕方向解锁失败')
        })
      }
    } catch (error) {
      console.log('H5 端屏幕方向解锁异常:', error)
    }
  }
  // #endif
}