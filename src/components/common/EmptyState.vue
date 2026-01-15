<!--
 * @Description: 空状态组件
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-15
 * 
 * 示例:
 * <EmptyState mode="data" text="暂无数据" />
 * <EmptyState mode="search" text="未找到相关内容" />
 * <EmptyState mode="network" :show-button="true" button-text="重新加载" @click="reload" />
-->
<template>
  <view class="empty_state">
    <u-empty 
      :mode="mode"
      :icon="icon"
      :text="text"
      :textColor="textColor"
      :textSize="textSize"
      :iconSize="iconSize"
    >
      <template #bottom v-if="showButton">
        <u-button 
          :type="buttonType"
          :text="buttonText"
          @click="handleClick"
        />
      </template>
    </u-empty>
  </view>
</template>

<script setup>
// 定义 props
const props = defineProps({
  // 模式：data-数据为空 search-搜索为空 network-网络错误 permission-无权限 error-错误
  mode: {
    type: String,
    default: 'data'
  },
  // 自定义图标
  icon: {
    type: String,
    default: ''
  },
  // 提示文字
  text: {
    type: String,
    default: '暂无数据'
  },
  // 文字颜色
  textColor: {
    type: String,
    default: '#909399'
  },
  // 文字大小
  textSize: {
    type: [String, Number],
    default: 28
  },
  // 图标大小
  iconSize: {
    type: [String, Number],
    default: 200
  },
  // 是否显示按钮
  showButton: {
    type: Boolean,
    default: false
  },
  // 按钮文字
  buttonText: {
    type: String,
    default: '重新加载'
  },
  // 按钮类型
  buttonType: {
    type: String,
    default: 'primary'
  }
})

// 定义 emits
const emit = defineEmits(['click'])

// 按钮点击事件
const handleClick = () => {
  emit('click')
}
</script>

<style lang="scss" scoped>
.empty_state {
  padding: 100rpx 0;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
