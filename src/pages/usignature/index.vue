<!--
 * @Description: uview-plus 签名页面
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-22
-->
<template>
  <view class="u_signature_page" :class="{ 'landscape': isLandscape }">
    <!-- 状态栏占位 -->
    <view class="status_bar" :style="{ height: statusBarHeight + 'px' }"></view>
    
    <!-- 头部导航 -->
    <view class="signature_header">
      <view class="header_btn" @click="handleCancel">
        <u-icon name="arrow-left" size="36" color="#303133"></u-icon>
        <text class="cancel_text">取消</text>
      </view>
      <text class="header_title">{{ config.title }}</text>
      <view class="header_btn" @click="handleConfirm">
        <text class="confirm_text">完成</text>
      </view>
    </view>
    
    <!-- 全屏签名区域 -->
    <view class="signature_content" @touchstart="handleTouchStart">
      <u-signature
        ref="signatureRef"
        :width="signatureSize.width"
        :height="signatureSize.height"
        :bg-color="config.backgroundColor"
        :color="config.penColor"
        :thickness="config.lineWidth"
        :show-toolbar="false"
        @confirm="handleSignConfirm"
        @error="handleSignError"
      ></u-signature>
    </view>
    
    <!-- 悬浮重置按钮 -->
    <view class="floating_actions">
      <view class="floating_btn" @click="handleReset">
        <u-icon name="reload" size="32" color="#ffffff"></u-icon>
        <text class="floating_btn_text">重置</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { reactive, computed, ref, onMounted, nextTick, onUnmounted } from 'vue'
import { lockOrientation, unlockOrientation } from '@/utils/orientation.js'

// 组件引用
const signatureRef = ref(null)

// 状态管理
const state = reactive({
  hasSignature: false,
  fromPage: '' // 来源页面路径
})

// 签名配置
const config = reactive({
  penColor: '#000000',
  lineWidth: 3,
  backgroundColor: '#ffffff',
  orientation: 'landscape',
  title: '请签名'
})

// 获取状态栏高度
const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0

// 是否横屏
const isLandscape = computed(() => config.orientation === 'landscape')

// 计算全屏签名区域尺寸
const signatureSize = computed(() => {
  const systemInfo = uni.getSystemInfoSync()
  const headerHeight = 88 // 头部导航高度
  const availableHeight = systemInfo.screenHeight - statusBarHeight - headerHeight
  
  return {
    width: systemInfo.screenWidth,
    height: availableHeight
  }
})

onMounted(() => {
  // 配置参数
  const pages = getCurrentPages()
  const options = pages[pages.length - 1].options
  
  if (options.config) {
    try {
      const pageConfig = JSON.parse(decodeURIComponent(options.config))
      Object.assign(config, pageConfig)
    } catch (error) {
      console.error('解析签名配置失败:', error)
    }
  }
  
  // 保存来源页面信息
  if (options.fromPage) {
    try {
      state.fromPage = decodeURIComponent(options.fromPage)
    } catch (error) {
      console.error('解析来源页面失败:', error)
    }
  }
  
  // 横屏模式自动旋转
  if (isLandscape.value) {
    lockOrientation('landscape')
  }
  
  // 初始化签名组件
  nextTick(() => {
    if (signatureRef.value) {
      signatureRef.value.clear()
    }
  })
})

// 触摸开始
const handleTouchStart = () => {
  state.hasSignature = true
}

// 签名确认事件
const handleSignConfirm = (tempFilePath) => {
  if (tempFilePath) {
    // 发送签名完成事件
    const eventChannel = getCurrentPages()[getCurrentPages().length - 1].getOpenerEventChannel()
    if (eventChannel) {
      eventChannel.emit('usignatureComplete', { signature: tempFilePath })
    }
    
    uni.showToast({ title: '签名完成', icon: 'success' })
    setTimeout(() => exitSignature(), 1000)
  }
}

// 签名错误
const handleSignError = (error) => {
  console.error('签名错误:', error)
  uni.showToast({ title: '签名失败，请重试', icon: 'none' })
}

// 重置签名
const handleReset = () => {
  if (signatureRef.value) {
    signatureRef.value.clear()
    state.hasSignature = false
  }
  uni.showToast({ title: '已清除签名', icon: 'success', duration: 1000 })
}

// 取消签名
const handleCancel = () => {
  if (state.hasSignature) {
    uni.showModal({
      title: '提示',
      content: '确定要放弃当前签名吗？',
      success: (res) => {
        if (res.confirm) exitSignature()
      }
    })
  } else {
    exitSignature()
  }
}

// 确认签名
const handleConfirm = () => {
  if (!state.hasSignature) {
    uni.showToast({ title: '请先签名', icon: 'none' })
    return
  }
  
  if (!signatureRef.value) {
    uni.showToast({ title: '签名组件未初始化', icon: 'none' })
    return
  }
  
  // 导出签名
  try {
    signatureRef.value.exportSignature()
  } catch (error) {
    console.error('导出签名失败:', error)
    uni.showToast({ title: '请先进行签名', icon: 'none' })
  }
}

// 退出签名页面
const exitSignature = () => {
  if (isLandscape.value) {
    unlockOrientation()
  }
  
  // 如果有来源页面信息，尝试返回到指定页面
  if (state.fromPage) {
    // 检查页面栈中是否存在来源页面
    const pages = getCurrentPages()
    const hasFromPage = pages.some(page => page.route === state.fromPage)
    
    if (hasFromPage) {
      // 如果来源页面在页面栈中，直接返回
      uni.navigateBack()
    } else {
      // 如果来源页面不在被清理，重新跳转到来源页面
      uni.redirectTo({
        url: `/${state.fromPage}`,
        fail: () => {
          // 如果跳转失败，返回首页
          uni.switchTab({
            url: '/pages/home/index',
            fail: () => {
              // 如果首页也跳转失败，使用默认返回
              uni.navigateBack({
                fail: () => {
                  // 兜底
                  uni.reLaunch({
                    url: '/pages/home/index'
                  })
                }
              })
            }
          })
        }
      })
    }
  } else {
    // 没有来源页面信息，使用默认返回
    uni.navigateBack({
      fail: () => {
        // 如果返回失败，跳转到首页
        uni.switchTab({
          url: '/pages/home/index',
          fail: () => {
            // 最后的兜底方案
            uni.reLaunch({
              url: '/pages/home/index'
            })
          }
        })
      }
    })
  }
}

// 恢复屏幕方向
onUnmounted(() => {
  if (isLandscape.value) {
    unlockOrientation()
  }
})
</script>

<style lang="scss" scoped>
.u_signature_page {
  width: 100vw;
  height: 100vh;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.status_bar {
  background: #ffffff;
}

.signature_header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 32rpx;
  border-bottom: 1rpx solid #ebedf0;
  background: #ffffff;
  
  .header_btn {
    display: flex;
    align-items: center;
    gap: 8rpx;
    min-width: 120rpx;
    
    .cancel_text {
      font-size: 28rpx;
      color: #303133;
    }
    
    .confirm_text {
      font-size: 28rpx;
      color: #5677fc;
      font-weight: 500;
    }
  }
  
  .header_title {
    font-size: 32rpx;
    font-weight: 500;
    color: #303133;
  }
}

.signature_content {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #f7f8fa;
  padding: 0;
}

// 悬浮操作按钮
.floating_actions {
  position: fixed;
  bottom: 32rpx;
  right: 32rpx;
  z-index: 100;
  
  .floating_btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8rpx;
    padding: 20rpx;
    background: rgba(0, 0, 0, 0.7);
    border-radius: 24rpx;
    min-width: 120rpx;
    
    &:active {
      opacity: 0.8;
      transform: scale(0.95);
    }
    
    .floating_btn_text {
      font-size: 20rpx;
      color: #ffffff;
      font-weight: 500;
    }
  }
}

// 横屏模式调整
.landscape {
  .signature_content {
    padding: 0;
  }
  
  .floating_actions {
    bottom: 40rpx;
    right: 40rpx;
  }
}
</style>