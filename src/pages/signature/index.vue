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

// 来源页面信息
const fromPage = options.fromPage ? decodeURIComponent(options.fromPage) : ''

// 画布相关
const state = reactive({
  canvasContext: null,
  isDrawing: false,
  lastPoint: null,
  hasSignature: false,
  canvasWidth: 0,
  canvasHeight: 0,
  canvasRect: null, // 添加画布位置信息缓存
  showTools: false, // 工具栏显示状态
  points: [] // 存储点，用于平滑处理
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
      
      state.canvasContext = uni.createCanvasContext('signatureCanvas')
      
      if (state.canvasContext) {
        // 设置画笔属性
        state.canvasContext.setLineCap('round')
        state.canvasContext.setLineJoin('round')
        state.canvasContext.setLineWidth(config.penWidth)
        state.canvasContext.setStrokeStyle(config.penColor)
        state.canvasContext.setFillStyle(config.penColor)
        
        // 设置画布背景
        state.canvasContext.setFillStyle(config.backgroundColor)
        state.canvasContext.fillRect(0, 0, state.canvasWidth, state.canvasHeight)
        state.canvasContext.draw()
        
        // 重新设置画笔颜色
        state.canvasContext.setFillStyle(config.penColor)
        state.canvasContext.setStrokeStyle(config.penColor)
        
        console.log('画布初始化:', state.canvasWidth, 'x', state.canvasHeight)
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
    state.canvasContext.setFillStyle(color)
  }
}

// 触摸开始
const handleTouchStart = (e) => {
  if (!state.canvasContext) return
  
  const touch = e.touches[0] || e.changedTouches[0]
  if (!touch) return
  
  let rect = state.canvasRect
  
  // 如果没有缓存的位置信息，重新获取
  if (!rect) {
    // #ifdef H5
    const canvas = document.querySelector('.signature_canvas')
    if (canvas) {
      rect = canvas.getBoundingClientRect()
    } else {
      return
    }
    // #endif
    
    // #ifndef H5
    // 非 H5 端使用缓存的位置信息
    if (!state.canvasRect) return
    rect = state.canvasRect
    // #endif
  }
  
  startDrawing(touch, rect)
}

// 获取触摸点坐标
const getTouchPoint = (touch, rect) => {
  // H5 端使用 clientX/clientY
  if (touch.clientX !== undefined && touch.clientY !== undefined) {
    return {
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top
    }
  }
  
  // App 端和小程序端使用 x/y
  if (touch.x !== undefined && touch.y !== undefined) {
    return {
      x: touch.x - rect.left,
      y: touch.y - rect.top
    }
  }
  
  // 兜底
  return {
    x: (touch.pageX || touch.clientX || 0) - rect.left,
    y: (touch.pageY || touch.clientY || 0) - rect.top
  }
}

// 开始
const startDrawing = (touch, rect) => {
  state.isDrawing = true
  state.hasSignature = true
  
  const point = getTouchPoint(touch, rect)
  state.lastPoint = point
  state.points = [point] // 重置点数组
  
  // 起始点
  state.canvasContext.beginPath()
  state.canvasContext.arc(point.x, point.y, config.penWidth / 2, 0, 2 * Math.PI)
  state.canvasContext.fill()
  state.canvasContext.draw(true)
}

// 平滑
const drawSmoothLine = (points) => {
  if (points.length < 2) return
  
  state.canvasContext.beginPath()
  state.canvasContext.moveTo(points[0].x, points[0].y)
  
  for (let i = 1; i < points.length - 2; i++) {
    const xc = (points[i].x + points[i + 1].x) / 2
    const yc = (points[i].y + points[i + 1].y) / 2
    state.canvasContext.quadraticCurveTo(points[i].x, points[i].y, xc, yc)
  }
  
  // 绘制最后一段
  if (points.length >= 2) {
    const lastPoint = points[points.length - 1]
    const secondLastPoint = points[points.length - 2]
    state.canvasContext.quadraticCurveTo(
      secondLastPoint.x, 
      secondLastPoint.y, 
      lastPoint.x, 
      lastPoint.y
    )
  }
  
  state.canvasContext.stroke()
  state.canvasContext.draw(true)
}

// 触摸移动
const handleTouchMove = (e) => {
  if (!state.canvasContext || !state.isDrawing) return
  
  e.preventDefault()
  
  const touch = e.touches[0] || e.changedTouches[0]
  if (!touch) return
  
  let rect = state.canvasRect
  
  // 获取实时位置
  // #ifdef H5
  const canvas = document.querySelector('.signature_canvas')
  if (canvas) {
    rect = canvas.getBoundingClientRect()
  } else {
    return
  }
  // #endif
  
  // 其他端使用缓存的位置
  // #ifndef H5
  if (!rect) return
  // #endif
  
  const currentPoint = getTouchPoint(touch, rect)
  
  // 添加点到数组
  state.points.push(currentPoint)
  
  // 移除最早的点
  if (state.points.length > 10) {
    state.points.shift()
  }
  
  // 直线
  if (state.lastPoint) {
    state.canvasContext.beginPath()
    state.canvasContext.moveTo(state.lastPoint.x, state.lastPoint.y)
    state.canvasContext.lineTo(currentPoint.x, currentPoint.y)
    state.canvasContext.stroke()
    state.canvasContext.draw(true)
  }
  
  state.lastPoint = currentPoint
}

// 触摸结束
const handleTouchEnd = () => {
  if (state.isDrawing && state.points.length > 1) {
    // 平滑结束线条
    drawSmoothLine(state.points.slice(-3)) // 只平滑最后几个点
  }
  
  state.isDrawing = false
  state.lastPoint = null
  state.points = []
}

// 鼠标处理
const handleMouseDown = (e) => {
  // #ifdef H5
  if (!state.canvasContext) return
  
  const canvas = document.querySelector('.signature_canvas')
  if (!canvas) return
  
  const rect = canvas.getBoundingClientRect()
  
  state.isDrawing = true
  state.hasSignature = true
  
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  
  state.lastPoint = { x, y }
  
  state.canvasContext.beginPath()
  state.canvasContext.moveTo(x, y)
  
  // 绘制一个小圆点
  state.canvasContext.arc(x, y, config.penWidth / 2, 0, 2 * Math.PI)
  state.canvasContext.fill()
  state.canvasContext.draw(true)
  // #endif
}

const handleMouseMove = (e) => {
  // #ifdef H5
  if (!state.canvasContext || !state.isDrawing) return
  
  e.preventDefault()
  
  const canvas = document.querySelector('.signature_canvas')
  if (!canvas) return
  
  const rect = canvas.getBoundingClientRect()
  
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  const currentPoint = { x, y }
  
  // 添加点到数组
  state.points.push(currentPoint)
  
  // 直线
  if (state.lastPoint) {
    state.canvasContext.beginPath()
    state.canvasContext.moveTo(state.lastPoint.x, state.lastPoint.y)
    state.canvasContext.lineTo(currentPoint.x, currentPoint.y)
    state.canvasContext.stroke()
    state.canvasContext.draw(true)
  }
  
  state.lastPoint = currentPoint
  // #endif
}

const handleMouseUp = () => {
  // #ifdef H5
  if (state.isDrawing && state.points.length > 1) {
    drawSmoothLine(state.points.slice(-3))
  }
  
  state.isDrawing = false
  state.lastPoint = null
  state.points = []
  // #endif
}

// 清除签名
const handleClear = () => {
  console.log('清除签名')
  if (!state.canvasContext) {
    console.log('画布上下文不存在')
    return
  }
  
  // 清除画布并重新设置背景
  state.canvasContext.clearRect(0, 0, state.canvasWidth, state.canvasHeight)
  state.canvasContext.setFillStyle(config.backgroundColor)
  state.canvasContext.fillRect(0, 0, state.canvasWidth, state.canvasHeight)
  state.canvasContext.draw()
  
  // 重新设置画笔属性
  state.canvasContext.setFillStyle(config.penColor)
  state.canvasContext.setStrokeStyle(config.penColor)
  state.canvasContext.setLineWidth(config.penWidth)
  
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
  
  const canvasOptions = {
    canvasId: 'signatureCanvas',
    success: (res) => {
      console.log('签名图片生成成功:', res.tempFilePath)
      
      // 传递签名结果
      const eventChannel = currentPage.getOpenerEventChannel && currentPage.getOpenerEventChannel()
      if (eventChannel) {
        eventChannel.emit('signatureComplete', {
          signature: res.tempFilePath
        })
      }
      
      // 使用相同的返回逻辑
      if (fromPage) {
        // 检查页面栈中是否存在来源页面
        const pages = getCurrentPages()
        const hasFromPage = pages.some(page => page.route === fromPage)
        
        if (hasFromPage) {
          // 如果来源页面在页面栈中，直接返回
          uni.navigateBack()
        } else {
          // 如果来源页面不在页面栈中（可能被清理了），重新跳转到来源页面
          uni.redirectTo({
            url: `/${fromPage}`,
            fail: () => {
              // 如果跳转失败，返回首页
              uni.switchTab({
                url: '/pages/home/index',
                fail: () => {
                  // 如果首页也跳转失败，使用默认返回
                  uni.navigateBack({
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
    },
    fail: (err) => {
      console.error('生成签名图片失败:', err)
      uni.showToast({
        title: '生成签名失败',
        icon: 'none'
      })
    }
  }
  
  // H5 canvas DOM
  // #ifdef H5
  const canvas = document.querySelector('#signatureCanvas')
  if (canvas) {
    canvasOptions.canvas = canvas
  }
  // #endif
  
  // 小程序端可能需要指定组件实例
  // #ifdef MP
  canvasOptions.canvasId = 'signatureCanvas'
  // #endif
  
  // 将画布内容转为图片
  uni.canvasToTempFilePath(canvasOptions)
}

// 取消签名
const handleCancel = () => {
  const exitSignature = () => {
    // 如果有来源页面信息，尝试返回到指定页面
    if (fromPage) {
      // 检查页面栈中是否存在来源页面
      const pages = getCurrentPages()
      const hasFromPage = pages.some(page => page.route === fromPage)
      
      if (hasFromPage) {
        // 如果来源页面在页面栈中，直接返回
        uni.navigateBack()
      } else {
        // 如果来源页面不在页面栈中（可能被清理了），重新跳转到来源页面
        uni.redirectTo({
          url: `/${fromPage}`,
          fail: () => {
            // 如果跳转失败，返回首页
            uni.switchTab({
              url: '/pages/home/index',
              fail: () => {
                // 如果首页也跳转失败，使用默认返回
                uni.navigateBack({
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
  
  if (state.hasSignature) {
    uni.showModal({
      title: '提示',
      content: '确定要放弃当前签名吗？',
      success: (res) => {
        if (res.confirm) {
          exitSignature()
        }
      }
    })
  } else {
    exitSignature()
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
  // 防止出现选择
  user-select: none;
  -webkit-user-select: none;
  // 防止出现菜单
  -webkit-touch-callout: none;
  // 防止拖拽
  -webkit-user-drag: none;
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