<!--
 * @Description: 自定义导航栏组件
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-14
 * 
 * 示例:
 * <NavBar title="页面标题" />
 * <NavBar title="页面标题" :show-back="false" />
 * <NavBar title="页面标题" bg-color="#5677fc" title-color="#fff" icon-color="#fff" />
-->
<template>
  <view class="nav_bar" :style="navBarStyle">
    <!-- 状态栏占位 -->
    <view class="status_bar" :style="{ height: statusBarHeight + 'px' }"></view>
    
    <!-- 导航栏内容 -->
    <view class="nav_content" :style="{ height: navContentHeight + 'px' }">
      <!-- 左侧 -->
      <view class="nav_left" @click="handleBack">
        <u-icon 
          v-if="showBack" 
          name="arrow-left" 
          :size="iconSize"
          :color="iconColor"
        />
        <slot name="left"></slot>
      </view>
      
      <!-- 中间标题 -->
      <view class="nav_center">
        <text class="nav_title" :style="{ color: titleColor }">{{ title }}</text>
        <slot name="center"></slot>
      </view>
      
      <!-- 右侧 -->
      <view class="nav_right">
        <slot name="right"></slot>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { getStatusBarHeight, getNavBarHeight } from '@/utils/platform'

const props = defineProps({
  // 标题
  title: {
    type: String,
    default: ''
  },
  // 是否显示返回按钮
  showBack: {
    type: Boolean,
    default: true
  },
  // 背景颜色
  bgColor: {
    type: String,
    default: '#ffffff'
  },
  // 标题颜色
  titleColor: {
    type: String,
    default: '#303133'
  },
  // 图标颜色
  iconColor: {
    type: String,
    default: '#303133'
  },
  // 图标大小
  iconSize: {
    type: [String, Number],
    default: 44
  },
  // 是否固定在顶部
  fixed: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['back'])

// 状态栏高度
const statusBarHeight = getStatusBarHeight()

// 导航栏内容高度
const navContentHeight = 44

// 导航栏样式
const navBarStyle = computed(() => {
  return {
    backgroundColor: props.bgColor,
    position: props.fixed ? 'fixed' : 'relative',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 999
  }
})

// 返回按钮点击
const handleBack = () => {
  if (props.showBack) {
    emit('back')
    
    // 如果没有监听 back 事件，默认执行返回
    const pages = getCurrentPages()
    if (pages.length > 1) {
      uni.navigateBack()
    } else {
      uni.switchTab({
        url: '/pages/home/index'
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.nav_bar {
  width: 100%;
}

.status_bar {
  width: 100%;
}

.nav_content {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24rpx;
  box-sizing: border-box;
}

.nav_left {
  display: flex;
  align-items: center;
  min-width: 100rpx;
}

.nav_center {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  
  .nav_title {
    font-size: 32rpx;
    font-weight: 500;
  }
}

.nav_right {
  display: flex;
  align-items: center;
  min-width: 100rpx;
  justify-content: flex-end;
}
</style>
