<!--
 * @Description: 签名页面
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-22
-->
<template>
  <view class="signature_page" :class="{ 'landscape': isLandscape }">
    <!-- 状态栏占位 -->
    <view class="status_bar" :style="{ height: statusBarHeight + 'px' }"></view>
    
    <!-- 顶部工具栏 -->
    <view class="toolbar">
      <view class="toolbar_left" @click="handleCancel">
        <u-icon name="arrow-left" size="44" color="#303133"></u-icon>
        <text class="toolbar_text">取消</text>
      </view>
      
      <text class="toolbar_title">请在下方签名</text>
      
      <view class="toolbar_right">
        <view v-if="!isLandscape" class="toolbar_btn" @click.stop="toggleTools">
          <u-icon name="setting" size="32" color="#606266"></u-icon>
        </view>
        <view class="toolbar_btn" @click.stop="handleComplete">
          <text class="toolbar_text complete_text">完成</text>
        </view>
      </view>
    </view>
    
    <!-- 签名画布 -->
    <view class="canvas_container">
      <canvas 
        id="signatureCanvas"
        canvas-id="signatureCanvas"
        class="signature_canvas"
        :style="canvasStyle"
        @touchstart="handleTouchStart"
        @touchmove="handleTouchMove"
        @touchend="handleTouchEnd"
        @touchcancel="handleTouchEnd"
        @mousedown="handleMouseDown"
        @mousemove="handleMouseMove"
        @mouseup="handleMouseUp"
        @mouseleave="handleMouseUp"
      ></canvas>
      
      <!-- 签名提示 -->
      <view v-if="!state.hasSignature" class="signature_hint">
        <text class="hint_text">请用手指在此区域签名</text>
        <!-- #ifndef APP-PLUS -->
        <text v-if="isLandscape" class="hint_sub_text">建议旋转屏幕到横屏模式以获得最佳体验</text>
        <!-- #endif -->
      </view>
      
      <!-- 横屏模式下的快捷操作 -->
      <view v-if="isLandscape" class="landscape_actions">
        <view class="landscape_btn" @click.stop="handleClear">
          <text class="landscape_btn_text">重置</text>
        </view>
        <view class="landscape_btn primary" @click.stop="handleComplete">
          <text class="landscape_btn_text">完成</text>
        </view>
      </view>
    </view>
    
    <!-- 底部工具栏 -->
    <view v-if="!isLandscape && state.showTools" class="bottom_toolbar">
      <view class="tool_group">
        <text class="tool_label">笔迹粗细</text>
        <view class="pen_width_selector">
          <view 
            v-for="width in penWidths" 
            :key="width"
            class="pen_width_item"
            :class="{ 'active': config.penWidth === width }"
            @click.stop="setPenWidth(width)"
          >
            <view 
              class="pen_width_dot"
              :style="{ 
                width: width * 2 + 'rpx', 
                height: width * 2 + 'rpx',
                backgroundColor: config.penColor
              }"
            ></view>
          </view>
        </view>
      </view>
      
      <view class="tool_group">
        <text class="tool_label">笔迹颜色</text>
        <view class="pen_color_selector">
          <view 
            v-for="color in penColors" 
            :key="color"
            class="pen_color_item"
            :class="{ 'active': config.penColor === color }"
            :style="{ backgroundColor: color }"
            @click.stop="setPenColor(color)"
          ></view>
        </view>
      </view>
      
      <view class="action_buttons">
        <u-button 
          type="default" 
          text="重新签名"
          size="normal"
          @click="handleClear"
        />
      </view>
    </view>
  </view>
</template>

<script setup>
import { reactive, computed, onMounted, onUnmounted } from 'vue'
import { getStatusBarHeight } from '@/utils/platform'

// 获取页面参数
const pages = getCurrentPages()
const currentPage = pages[pages.length - 1]
const options = currentPage.options || {}

// 状态栏高度
const statusBarHeight = getStatusBarHeight()

// 签名配置
const config = reactive({
  penColor: '#000000',
  penWidth: 3,
  backgroundColor: '#ffffff',
  orientation: 'landscape',
  ...JSON.parse(decodeURIComponent(options.config || '{}'))
})

// 画布相关
const state = reactive({
  canvasContext: null,
  isDrawing: false,
  lastPoint: null,
  hasSignature: false,
  canvasWidth: 0,
  canvasHeight: 0,
  canvasRect: null, // 添加画布位置信息缓存
  showTools: false // 工具栏显示状态
})

// 是否横屏模式
const isLandscape = computed(() => config.orientation === 'landscape')

// 笔迹粗细选项
const penWidths = [2, 3, 4, 6, 8]

// 笔迹颜色选项
const penColors = ['#000000', '#1890ff', '#52c41a', '#f5222d', '#722ed1']

// 画布样式
const canvasStyle = computed(() => ({
  width: '100%',
  height: '100%',
  backgroundColor: config.backgroundColor
}))

// 切换工具栏显示
const toggleTools = () => {
  console.log('切换工具栏显示状态:', !state.showTools)
  state.showTools = !state.showTools
}

// 初始化画布
const initCanvas = () => {
  const query = uni.createSelectorQuery()
  query.select('.signature_canvas').boundingClientRect((rect) => {
    if (rect) {
      state.canvasWidth = rect.width
      state.canvasHeight = rect.height
      state.canvasRect = rect // 缓存画布位置信息
      
      // #ifdef H5
      state.canvasContext = uni.createCanvasContext('signatureCanvas')
      // #endif
      
      // #ifndef H5
      state.canvasContext = uni.createCanvasContext('signatureCanvas')
      // #endif
      
      if (state.canvasContext) {
        state.canvasContext.setLineCap('round')
        state.canvasContext.setLineJoin('round')
        state.canvasContext.setLineWidth(config.penWidth)
        state.canvasContext.setStrokeStyle(config.penColor)
      }
    }
  }).exec()
}

// 设置笔迹粗细
const setPenWidth = (width) => {
  console.log('设置笔迹粗细:', width)
  config.penWidth = width
  if (state.canvasContext) {
    state.canvasContext.setLineWidth(width)
  }
}

// 设置笔迹颜色
const setPenColor = (color) => {
  console.log('设置笔迹颜色:', color)
  config.penColor = color
  if (state.canvasContext) {
    state.canvasContext.setStrokeStyle(color)
  }
}

// 触摸开始
const handleTouchStart = (e) => {
  if (!state.canvasContext) return
  
  const touch = e.touches[0] || e.changedTouches[0]
  let rect
  
  // H5 端和其他端的处理方式不同
  // #ifdef H5
  const canvas = document.querySelector('.signature_canvas')
  if (canvas) {
    rect = canvas.getBoundingClientRect()
  } else {
    return
  }
  // #endif
  
  // #ifndef H5
  // 非 H5 端使用 uni.createSelectorQuery
  if (!state.canvasRect) {
    const query = uni.createSelectorQuery()
    query.select('.signature_canvas').boundingClientRect((rectData) => {
      state.canvasRect = rectData
      startDrawing(touch, rectData)
    }).exec()
    return
  }
  rect = state.canvasRect
  // #endif
  
  startDrawing(touch, rect)
}

// 开始绘制
const startDrawing = (touch, rect) => {
  state.isDrawing = true
  state.hasSignature = true
  
  // H5 端使用 clientX/clientY，其他端使用 x/y
  const x = touch.clientX !== undefined ? touch.clientX - rect.left : touch.x - rect.left
  const y = touch.clientY !== undefined ? touch.clientY - rect.top : touch.y - rect.top
  
  state.lastPoint = { x, y }
  
  state.canvasContext.beginPath()
  state.canvasContext.moveTo(state.lastPoint.x, state.lastPoint.y)
}

// 触摸移动
const handleTouchMove = (e) => {
  if (!state.canvasContext || !state.isDrawing) return
  
  e.preventDefault()
  
  const touch = e.touches[0] || e.changedTouches[0]
  let rect
  
  // #ifdef H5
  const canvas = document.querySelector('.signature_canvas')
  if (canvas) {
    rect = canvas.getBoundingClientRect()
  } else {
    return
  }
  // #endif
  
  // #ifndef H5
  rect = state.canvasRect
  if (!rect) return
  // #endif
  
  // H5 端使用 clientX/clientY，其他端使用 x/y
  const x = touch.clientX !== undefined ? touch.clientX - rect.left : touch.x - rect.left
  const y = touch.clientY !== undefined ? touch.clientY - rect.top : touch.y - rect.top
  
  const currentPoint = { x, y }
  
  state.canvasContext.lineTo(currentPoint.x, currentPoint.y)
  state.canvasContext.stroke()
  state.canvasContext.draw(true)
  
  state.lastPoint = currentPoint
}

// 触摸结束
const handleTouchEnd = () => {
  state.isDrawing = false
  state.lastPoint = null
}

// 鼠标事件处理（H5 端）
const handleMouseDown = (e) => {
  // #ifdef H5
  if (!state.canvasContext) return
  
  const canvas = document.querySelector('.signature_canvas')
  if (!canvas) return
  
  const rect = canvas.getBoundingClientRect()
  
  state.isDrawing = true
  state.hasSignature = true
  
  state.lastPoint = {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  }
  
  state.canvasContext.beginPath()
  state.canvasContext.moveTo(state.lastPoint.x, state.lastPoint.y)
  // #endif
}

const handleMouseMove = (e) => {
  // #ifdef H5
  if (!state.canvasContext || !state.isDrawing) return
  
  e.preventDefault()
  
  const canvas = document.querySelector('.signature_canvas')
  if (!canvas) return
  
  const rect = canvas.getBoundingClientRect()
  
  const currentPoint = {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  }
  
  state.canvasContext.lineTo(currentPoint.x, currentPoint.y)
  state.canvasContext.stroke()
  state.canvasContext.draw(true)
  
  state.lastPoint = currentPoint
  // #endif
}

const handleMouseUp = () => {
  // #ifdef H5
  state.isDrawing = false
  state.lastPoint = null
  // #endif
}

// 清除签名
const handleClear = () => {
  console.log('清除签名')
  if (!state.canvasContext) {
    console.log('画布上下文不存在')
    return
  }
  
  state.canvasContext.clearRect(0, 0, state.canvasWidth, state.canvasHeight)
  state.canvasContext.draw()
  state.hasSignature = false
  
  uni.showToast({
    title: '已清除签名',
    icon: 'success',
    duration: 1000
  })
}

// 完成签名
const handleComplete = () => {
  console.log('完成签名，hasSignature:', state.hasSignature)
  
  if (!state.hasSignature) {
    uni.showToast({
      title: '请先签名',
      icon: 'none'
    })
    return
  }
  
  console.log('开始生成签名图片')
  
  // 将画布内容转为图片
  uni.canvasToTempFilePath({
    canvasId: 'signatureCanvas',
    // #ifdef H5
    canvas: document.querySelector('#signatureCanvas'),
    // #endif
    success: (res) => {
      console.log('签名图片生成成功:', res.tempFilePath)
      
      // 通过事件传递签名结果
      const eventChannel = currentPage.getOpenerEventChannel && currentPage.getOpenerEventChannel()
      if (eventChannel) {
        eventChannel.emit('signatureComplete', {
          signature: res.tempFilePath
        })
      }
      
      uni.navigateBack()
    },
    fail: (err) => {
      console.error('生成签名图片失败:', err)
      uni.showToast({
        title: '生成签名失败',
        icon: 'none'
      })
    }
  })
}

// 取消签名
const handleCancel = () => {
  if (state.hasSignature) {
    uni.showModal({
      title: '提示',
      content: '确定要放弃当前签名吗？',
      success: (res) => {
        if (res.confirm) {
          uni.navigateBack()
        }
      }
    })
  } else {
    uni.navigateBack()
  }
}

onMounted(() => {
  // 设置屏幕方向（仅 App 端支持）
  if (isLandscape.value) {
    // #ifdef APP-PLUS
    try {
      plus.screen.lockOrientation('landscape-primary')
      console.log('App 端已切换到横屏模式')
    } catch (error) {
      console.log('App 端屏幕方向设置失败:', error)
    }
    // #endif
    
    // #ifdef H5
    console.log('H5 端请手动旋转屏幕到横屏模式以获得最佳体验')
    // #endif
    
    // #ifdef MP
    console.log('小程序端请手动旋转屏幕到横屏模式以获得最佳体验')
    // #endif
  }
  
  // 延迟初始化画布，确保DOM渲染完成
  setTimeout(() => {
    initCanvas()
  }, 100)
})

onUnmounted(() => {
  // 恢复屏幕方向（仅 App 端）
  if (isLandscape.value) {
    // #ifdef APP-PLUS
    try {
      plus.screen.unlockOrientation()
      console.log('App 端屏幕方向已恢复')
    } catch (error) {
      console.log('App 端屏幕方向恢复失败:', error)
    }
    // #endif
  }
  
  // 清理资源
  state.canvasContext = null
})
</script>

<style lang="scss" scoped>
.signature_page {
  width: 100vw;
  height: 100vh;
  background: #f7f8fa;
  display: flex;
  flex-direction: column;
  
  &.landscape {
    // 横屏模式样式
    .toolbar {
      padding: 16rpx 32rpx;
      
      .toolbar_title {
        font-size: 28rpx;
      }
    }
    
    .canvas_container {
      margin: 16rpx;
    }
  }
}

.status_bar {
  width: 100%;
  background: #ffffff;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 32rpx;
  background: #ffffff;
  border-bottom: 1rpx solid #ebedf0;
  
  .toolbar_left {
    display: flex;
    align-items: center;
    gap: 16rpx;
  }
  
  .toolbar_title {
    font-size: 32rpx;
    font-weight: 500;
    color: #303133;
  }
  
  .toolbar_right {
    display: flex;
    align-items: center;
    gap: 24rpx;
    min-width: 120rpx;
    justify-content: flex-end;
  }
  
  .toolbar_btn {
    padding: 16rpx;
    border-radius: 8rpx;
    cursor: pointer;
    user-select: none;
    
    &:active {
      opacity: 0.7;
      background: rgba(0, 0, 0, 0.05);
    }
  }
  
  .toolbar_text {
    font-size: 28rpx;
    color: #606266;
  }
  
  .complete_text {
    color: #5677fc;
    font-weight: 500;
  }
}

.canvas_container {
  position: relative;
  flex: 1;
  margin: 32rpx;
  background: #ffffff;
  border-radius: 16rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.signature_canvas {
  width: 100%;
  height: 100%;
}

.signature_hint {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  text-align: center;
  
  .hint_text {
    display: block;
    font-size: 28rpx;
    color: #c0c4cc;
    margin-bottom: 16rpx;
  }
  
  .hint_sub_text {
    display: block;
    font-size: 24rpx;
    color: #e6e8eb;
  }
}

// 横屏模式下的快捷操作按钮
.landscape_actions {
  position: absolute;
  bottom: 32rpx;
  right: 32rpx;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  z-index: 100;
  
  .landscape_btn {
    width: 120rpx;
    height: 80rpx;
    border-radius: 40rpx;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.3);
    cursor: pointer;
    user-select: none;
    
    &:active {
      opacity: 0.8;
      transform: scale(0.95);
    }
    
    &.primary {
      background: #5677fc;
    }
    
    .landscape_btn_text {
      font-size: 24rpx;
      color: #ffffff;
      font-weight: 500;
    }
  }
}

.bottom_toolbar {
  padding: 32rpx;
  background: #ffffff;
  border-top: 1rpx solid #ebedf0;
  
  .tool_group {
    margin-bottom: 32rpx;
    
    &:last-child {
      margin-bottom: 0;
    }
    
    .tool_label {
      display: block;
      font-size: 24rpx;
      color: #909399;
      margin-bottom: 16rpx;
    }
  }
}

.pen_width_selector {
  display: flex;
  gap: 24rpx;
  
  .pen_width_item {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 80rpx;
    height: 80rpx;
    border: 2rpx solid #dcdfe6;
    border-radius: 8rpx;
    cursor: pointer;
    user-select: none;
    
    &:active {
      opacity: 0.7;
      transform: scale(0.95);
    }
    
    &.active {
      border-color: #5677fc;
      background: #f0f3ff;
    }
    
    .pen_width_dot {
      border-radius: 50%;
    }
  }
}

.pen_color_selector {
  display: flex;
  gap: 24rpx;
  
  .pen_color_item {
    width: 80rpx;
    height: 80rpx;
    border: 2rpx solid #dcdfe6;
    border-radius: 8rpx;
    cursor: pointer;
    user-select: none;
    
    &:active {
      opacity: 0.8;
      transform: scale(0.95);
    }
    
    &.active {
      border-color: #5677fc;
      box-shadow: 0 0 0 4rpx rgba(86, 119, 252, 0.2);
    }
  }
}

.action_buttons {
  display: flex;
  justify-content: center;
}
</style>