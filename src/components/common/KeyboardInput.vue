<!--
 * @Description: 公用键盘输入组件（支持密码、身份证、数字等）
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-15
 * 
 * 示例:
 * <KeyboardInput v-model="code" type="number" :max-length="6" title="请输入验证码" />
 * <KeyboardInput v-model="password" type="password" :max-length="6" :is-password="true" />
 * <KeyboardInput v-model="idcard" type="idcard" :max-length="18" />
 * <KeyboardInput v-model="text" type="uppercase" :max-length="10" title="请输入大写内容" />
 * 
 * 自定义输入显示区域:
 * <KeyboardInput v-model="code" type="number">
 *   <template #display="{ value, focus }">
 *     <view @click="focus">{{ value || '请输入' }}</view>
 *   </template>
 * </KeyboardInput>
-->
<template>
  <view class="keyboard_input">
    <!-- 输入框显示区域 -->
    <view class="input_display" @click="handleFocus">
      <!-- 自定义插槽 -->
      <slot 
        name="display" 
        :value="state.valueArray.join('')"
        :valueArray="state.valueArray"
        :focus="handleFocus"
        :clear="clear"
      >
        <!-- 默认显示：单字符输入框（数字、密码、身份证） -->
        <template v-if="type !== 'uppercase'">
          <view 
            v-for="(item, index) in maxLength" 
            :key="index"
            class="input_box"
            :class="{ 
              'active': state.focusIndex === index,
              'filled': state.valueArray[index]
            }"
          >
            <text v-if="state.valueArray[index] && !isPassword" class="input_text">
              {{ state.valueArray[index] }}
            </text>
            <view v-else-if="state.valueArray[index] && isPassword" class="password_dot"></view>
            <view v-if="state.focusIndex === index && state.showCursor" class="cursor"></view>
          </view>
        </template>
        
        <!-- 默认显示：文本输入框（大写字母） -->
        <view v-else class="input_text_box">
          <text v-if="state.valueArray.length > 0" class="input_text_content">
            {{ state.valueArray.join('') }}
          </text>
          <text v-else class="input_placeholder">{{ title }}</text>
          <view v-if="state.showCursor" class="text_cursor"></view>
        </view>
      </slot>
    </view>
    
    <!-- 自定义键盘 -->
    <u-popup 
      v-model:show="state.showKeyboard" 
      mode="bottom"
      :round="10"
      :closeable="true"
      @close="handleClose"
    >
      <view class="keyboard_wrapper">
        <!-- 键盘标题 -->
        <view class="keyboard_header">
          <text class="keyboard_title">{{ title }}</text>
          <view class="keyboard_close" @click="handleClose">
            <text>完成</text>
          </view>
        </view>
        
        <!-- 键盘按键区域 -->
        <view class="keyboard_body">
          <!-- 普通键盘（数字、密码、身份证） -->
          <view 
            v-if="type !== 'uppercase'"
            class="keyboard_keys"
          >
            <view 
              v-for="key in keyboardKeys" 
              :key="key.value"
              class="key_item"
              :class="{ 
                'key_large': key.large,
                'key_delete': key.type === 'delete',
                'key_disabled': key.disabled
              }"
              @click="handleKeyPress(key)"
            >
              <text v-if="key.type !== 'delete'" class="key_text">{{ key.label }}</text>
              <u-icon v-else name="backspace" size="48" color="#303133"></u-icon>
            </view>
          </view>
          
          <!-- 大写字母键盘 -->
          <view v-else class="keyboard_keys keyboard_keys_uppercase">
            <!-- 数字行 -->
            <view class="number_row">
              <view 
                v-for="key in numberKeys" 
                :key="key.value"
                class="key_item key_item_small"
                @click="handleKeyPress(key)"
              >
                <text class="key_text">{{ key.label }}</text>
              </view>
            </view>
            
            <!-- 字母行 -->
            <view class="letter_rows">
              <view 
                v-for="key in letterKeys" 
                :key="key.value"
                class="key_item key_item_small"
                :class="{ 'key_delete': key.type === 'delete' }"
                @click="handleKeyPress(key)"
              >
                <text v-if="key.type !== 'delete'" class="key_text">{{ key.label }}</text>
                <u-icon v-else name="backspace" size="40" color="#303133"></u-icon>
              </view>
            </view>
          </view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script setup>
import { reactive, computed, watch, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  // 输入值（v-model）
  modelValue: {
    type: String,
    default: ''
  },
  // 输入类型：number-数字 idcard-身份证 password-密码 uppercase-大写字母 custom-自定义
  type: {
    type: String,
    default: 'number'
  },
  // 最大长度
  maxLength: {
    type: Number,
    default: 6
  },
  // 是否密码显示
  isPassword: {
    type: Boolean,
    default: false
  },
  // 标题
  title: {
    type: String,
    default: '请输入'
  },
  // 自定义键盘按键（type为custom时使用）
  customKeys: {
    type: Array,
    default: () => []
  },
  // 是否自动弹出键盘
  autoFocus: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'change', 'complete'])

const state = reactive({
  showKeyboard: false,
  valueArray: [],
  focusIndex: 0,
  showCursor: true,
  cursorTimer: null
})

// 键盘按键配置
const keyboardKeys = computed(() => {
  if (props.type === 'custom' && props.customKeys.length > 0) {
    return props.customKeys
  }
  
  const baseKeys = []
  
  if (props.type === 'number') {
    // 数字键盘
    for (let i = 1; i <= 9; i++) {
      baseKeys.push({ label: String(i), value: String(i) })
    }
    baseKeys.push({ label: '', value: '', disabled: true })
    baseKeys.push({ label: '0', value: '0' })
    baseKeys.push({ label: '删除', value: 'delete', type: 'delete' })
  } else if (props.type === 'idcard') {
    // 身份证键盘（数字 + X）
    for (let i = 1; i <= 9; i++) {
      baseKeys.push({ label: String(i), value: String(i) })
    }
    baseKeys.push({ label: 'X', value: 'X' })
    baseKeys.push({ label: '0', value: '0' })
    baseKeys.push({ label: '删除', value: 'delete', type: 'delete' })
  } else if (props.type === 'password') {
    // 密码键盘（数字）
    for (let i = 1; i <= 9; i++) {
      baseKeys.push({ label: String(i), value: String(i) })
    }
    baseKeys.push({ label: '', value: '', disabled: true })
    baseKeys.push({ label: '0', value: '0' })
    baseKeys.push({ label: '删除', value: 'delete', type: 'delete' })
  }
  
  return baseKeys
})

// 大写键盘 - 数字行
const numberKeys = computed(() => {
  if (props.type !== 'uppercase') return []
  
  const keys = []
  for (let i = 0; i <= 9; i++) {
    keys.push({ label: String(i), value: String(i) })
  }
  return keys
})

// 大写键盘 - 字母行
const letterKeys = computed(() => {
  if (props.type !== 'uppercase') return []
  
  const keys = []
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
  letters.forEach(letter => {
    keys.push({ label: letter, value: letter })
  })
  // 删除键
  keys.push({ label: '删除', value: 'delete', type: 'delete' })
  return keys
})

// 监听外部值变化
watch(() => props.modelValue, (newVal) => {
  state.valueArray = newVal ? newVal.split('') : []
  state.focusIndex = state.valueArray.length
}, { immediate: true })

// 光标闪烁
const startCursorBlink = () => {
  state.cursorTimer = setInterval(() => {
    state.showCursor = !state.showCursor
  }, 500)
}

const stopCursorBlink = () => {
  if (state.cursorTimer) {
    clearInterval(state.cursorTimer)
    state.cursorTimer = null
  }
  state.showCursor = true
}

// 聚焦输入框
const handleFocus = () => {
  state.showKeyboard = true
  startCursorBlink()
}

// 关闭键盘
const handleClose = () => {
  state.showKeyboard = false
  stopCursorBlink()
}

// 按键点击
const handleKeyPress = (key) => {
  if (key.disabled) return
  
  if (key.type === 'delete') {
    // 删除
    if (state.valueArray.length > 0) {
      state.valueArray.pop()
      state.focusIndex = state.valueArray.length
      updateValue()
    }
  } else {
    // 输入
    if (state.valueArray.length < props.maxLength) {
      state.valueArray.push(key.value)
      state.focusIndex = state.valueArray.length
      updateValue()
      
      // 输入完成
      if (state.valueArray.length === props.maxLength) {
        emit('complete', state.valueArray.join(''))
        // 延迟关闭键盘
        setTimeout(() => {
          handleClose()
        }, 300)
      }
    }
  }
}

// 更新值
const updateValue = () => {
  const value = state.valueArray.join('')
  emit('update:modelValue', value)
  emit('change', value)
}

// 清空输入
const clear = () => {
  state.valueArray = []
  state.focusIndex = 0
  updateValue()
}

// 暴露方法
defineExpose({
  focus: handleFocus,
  close: handleClose,
  clear
})

onMounted(() => {
  if (props.autoFocus) {
    handleFocus()
  }
})

onUnmounted(() => {
  stopCursorBlink()
})
</script>

<style lang="scss" scoped>
.keyboard_input {
  width: 100%;
}

.input_display {
  display: flex;
  justify-content: center;
  gap: 16rpx;
  padding: 40rpx 0;
}

.input_box {
  position: relative;
  width: 80rpx;
  height: 80rpx;
  border: 2rpx solid #dcdfe6;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ffffff;
  transition: all 0.3s;
  
  &.active {
    border-color: #5677fc;
  }
  
  &.filled {
    border-color: #5677fc;
  }
  
  .input_text {
    font-size: 48rpx;
    font-weight: 500;
    color: #303133;
  }
  
  .password_dot {
    width: 16rpx;
    height: 16rpx;
    border-radius: 50%;
    background: #303133;
  }
  
  .cursor {
    position: absolute;
    width: 2rpx;
    height: 48rpx;
    background: #5677fc;
    animation: blink 1s infinite;
  }
}

// 文本输入框（大写字母键盘）
.input_text_box {
  position: relative;
  width: 100%;
  min-height: 80rpx;
  padding: 20rpx 32rpx;
  border: 2rpx solid #dcdfe6;
  border-radius: 8rpx;
  background: #ffffff;
  display: flex;
  align-items: center;
  transition: all 0.3s;
  
  &:active {
    border-color: #5677fc;
  }
  
  .input_text_content {
    font-size: 32rpx;
    color: #303133;
    word-break: break-all;
    line-height: 1.5;
  }
  
  .input_placeholder {
    font-size: 32rpx;
    color: #909399;
  }
  
  .text_cursor {
    width: 2rpx;
    height: 40rpx;
    background: #5677fc;
    margin-left: 4rpx;
    animation: blink 1s infinite;
  }
}

@keyframes blink {
  0%, 50% {
    opacity: 1;
  }
  51%, 100% {
    opacity: 0;
  }
}

.keyboard_wrapper {
  background: #f7f8fa;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}

.keyboard_header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 32rpx;
  background: #ffffff;
  border-bottom: 1rpx solid #ebedf0;
  
  .keyboard_title {
    font-size: 32rpx;
    font-weight: 500;
    color: #303133;
  }
  
  .keyboard_close {
    padding: 8rpx 24rpx;
    
    text {
      font-size: 28rpx;
      color: #5677fc;
    }
  }
}

.keyboard_body {
  padding: 16rpx;
}

.keyboard_keys {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
  
  &.keyboard_keys_uppercase {
    display: flex;
    flex-direction: column;
    gap: 24rpx;
  }
}

// 大写字母键盘布局
.keyboard_keys_uppercase {
  .number_row {
    display: grid;
    grid-template-columns: repeat(10, 1fr);
    gap: 12rpx;
  }
  
  .letter_rows {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 12rpx;
  }
}

.key_item {
  height: 96rpx;
  background: #ffffff;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.05);
  transition: all 0.2s;
  
  &:active:not(.key_disabled) {
    opacity: 0.7;
    transform: scale(0.95);
  }
  
  &.key_large {
    grid-column: span 2;
  }
  
  &.key_delete {
    background: #f7f8fa;
  }
  
  &.key_disabled {
    background: transparent;
    box-shadow: none;
  }
  
  .key_text {
    font-size: 48rpx;
    font-weight: 500;
    color: #303133;
  }
}

// 大写字母键盘特殊样式
.keyboard_keys_uppercase {
  .number_row {
    .key_item {
      height: 80rpx;
    }
  }
  
  .letter_rows {
    .key_item {
      height: 80rpx;
    }
  }
  
  .key_item_small {
    .key_text {
      font-size: 36rpx;
    }
  }
  
  .key_delete {
    grid-column: span 1;
    background: #f7f8fa;
  }
}
</style>
