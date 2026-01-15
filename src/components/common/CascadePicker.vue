<!--
 * @Description: 公用级联选择器组件（支持日期、省市区等）
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-15
 * 
 * 示例:
 * <CascadePicker v-model="birthday" type="date" :date-config="{ mode: 'ymd' }" />
 * <CascadePicker v-model="region" type="region" :region-level="3" />
 * <CascadePicker v-model="custom" type="custom" :custom-data="customData" />
-->
<template>
  <view class="cascade_picker">
    <!-- 触发器 -->
    <view class="picker_trigger" @click="handleOpen">
      <slot name="trigger" :value="displayValue">
        <view class="trigger_content">
          <text class="trigger_text" :class="{ 'placeholder': !displayValue }">
            {{ displayValue || placeholder }}
          </text>
          <u-icon name="arrow-right" size="28" color="#909399"></u-icon>
        </view>
      </slot>
    </view>
    
    <!-- 选择器弹窗 -->
    <u-popup 
      v-model:show="state.visible" 
      mode="bottom"
      :round="10"
      :closeable="false"
    >
      <view class="picker_wrapper">
        <!-- 头部 -->
        <view class="picker_header">
          <view class="header_btn" @click="handleCancel">
            <text class="cancel_text">取消</text>
          </view>
          <text class="header_title">{{ title }}</text>
          <view class="header_btn" @click="handleConfirm">
            <text class="confirm_text">确定</text>
          </view>
        </view>
        
        <!-- 选择器主体 -->
        <view class="picker_body">
          <picker-view 
            :value="state.pickerValue" 
            @change="handlePickerChange"
            class="picker_view"
            :indicator-style="indicatorStyle"
          >
            <picker-view-column v-for="(column, columnIndex) in state.columns" :key="columnIndex">
              <view 
                v-for="(item, itemIndex) in column" 
                :key="itemIndex"
                class="picker_item"
              >
                <text>{{ item.label }}</text>
              </view>
            </picker-view-column>
          </picker-view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script setup>
import { reactive, computed, watch } from 'vue'
import { regionData } from './cascadeData'

const props = defineProps({
  // 选中值（v-model）
  modelValue: {
    type: Array,
    default: () => []
  },
  // 类型：date-日期 region-省市区 custom-自定义
  type: {
    type: String,
    default: 'date'
  },
  // 标题
  title: {
    type: String,
    default: '请选择'
  },
  // 占位符
  placeholder: {
    type: String,
    default: '请选择'
  },
  // 自定义数据（type为custom时使用）
  customData: {
    type: Array,
    default: () => []
  },
  // 日期类型配置
  dateConfig: {
    type: Object,
    default: () => ({
      mode: 'ymd', // y-年 ym-年月 ymd-年月日
      startYear: 1950,
      endYear: new Date().getFullYear() + 10
    })
  },
  // 省市区层级：2-省市 3-省市区
  regionLevel: {
    type: Number,
    default: 3
  },
  // 分隔符
  separator: {
    type: String,
    default: '-'
  }
})

const emit = defineEmits(['update:modelValue', 'change', 'confirm'])

const state = reactive({
  visible: false,
  columns: [],
  pickerValue: [0, 0, 0],
  selectedValues: [],
  selectedLabels: []
})

// 指示器样式
const indicatorStyle = 'height: 100rpx;'

// 显示值
const displayValue = computed(() => {
  if (state.selectedLabels.length === 0) return ''
  return state.selectedLabels.join(props.separator)
})

// 初始化列数据
const initColumns = () => {
  if (props.type === 'date') {
    initDateColumns()
  } else if (props.type === 'region') {
    initRegionColumns()
  } else if (props.type === 'custom') {
    initCustomColumns()
  }
}

// 初始化日期列
const initDateColumns = () => {
  const { mode, startYear, endYear } = props.dateConfig
  const columns = []
  
  // 年
  const years = []
  for (let i = startYear; i <= endYear; i++) {
    years.push({ label: `${i}年`, value: i })
  }
  columns.push(years)
  
  if (mode === 'ym' || mode === 'ymd') {
    // 月
    const months = []
    for (let i = 1; i <= 12; i++) {
      months.push({ label: `${i}月`, value: i })
    }
    columns.push(months)
  }
  
  if (mode === 'ymd') {
    // 日
    const days = []
    const daysInMonth = getDaysInMonth(
      years[state.pickerValue[0]]?.value || new Date().getFullYear(),
      state.pickerValue[1] + 1
    )
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ label: `${i}日`, value: i })
    }
    columns.push(days)
  }
  
  state.columns = columns
}

// 获取月份天数
const getDaysInMonth = (year, month) => {
  return new Date(year, month, 0).getDate()
}

// 初始化省市区列
const initRegionColumns = () => {
  const columns = []
  
  // 省份
  const provinces = regionData.map(item => ({
    label: item.label,
    value: item.value,
    children: item.children
  }))
  columns.push(provinces)
  
  // 城市
  const provinceIndex = state.pickerValue[0] || 0
  const cities = provinces[provinceIndex]?.children || []
  columns.push(cities.map(item => ({
    label: item.label,
    value: item.value,
    children: item.children
  })))
  
  // 区县
  if (props.regionLevel === 3) {
    const cityIndex = state.pickerValue[1] || 0
    const districts = cities[cityIndex]?.children || []
    columns.push(districts.map(item => ({
      label: item.label,
      value: item.value
    })))
  }
  
  state.columns = columns
}

// 初始化自定义列
const initCustomColumns = () => {
  if (props.customData.length === 0) return
  
  const columns = []
  let currentData = props.customData
  
  for (let i = 0; i < 3; i++) {
    if (!currentData || currentData.length === 0) break
    
    columns.push(currentData.map(item => ({
      label: item.label,
      value: item.value,
      children: item.children
    })))
    
    const selectedIndex = state.pickerValue[i] || 0
    currentData = currentData[selectedIndex]?.children
  }
  
  state.columns = columns
}

// 打开选择器
const handleOpen = () => {
  state.visible = true
  initColumns()
  
  // 设置初始值
  if (props.modelValue.length > 0) {
    setInitialValue()
  }
}

// 设置初始值
const setInitialValue = () => {
  const values = props.modelValue
  const pickerValue = []
  
  for (let i = 0; i < state.columns.length; i++) {
    const column = state.columns[i]
    const index = column.findIndex(item => item.value === values[i])
    pickerValue.push(index >= 0 ? index : 0)
  }
  
  state.pickerValue = pickerValue
}

// 选择器变化
const handlePickerChange = (e) => {
  const value = e.detail.value
  const oldValue = [...state.pickerValue]
  state.pickerValue = value
  
  // 检查哪一列发生了变化
  for (let i = 0; i < value.length; i++) {
    if (value[i] !== oldValue[i]) {
      // 如果前面的列变化了，需要重新初始化后面的列
      if (props.type === 'date' && i === 1) {
        // 月份变化，更新日期列
        initDateColumns()
      } else if (props.type === 'region' || props.type === 'custom') {
        // 省市区或自定义数据，重新初始化后续列
        initColumns()
        // 重置后续列的选中索引
        for (let j = i + 1; j < value.length; j++) {
          state.pickerValue[j] = 0
        }
      }
      break
    }
  }
}

// 取消
const handleCancel = () => {
  state.visible = false
}

// 确认
const handleConfirm = () => {
  const values = []
  const labels = []
  
  state.columns.forEach((column, index) => {
    const item = column[state.pickerValue[index]]
    if (item) {
      values.push(item.value)
      labels.push(item.label)
    }
  })
  
  state.selectedValues = values
  state.selectedLabels = labels
  state.visible = false
  
  emit('update:modelValue', values)
  emit('change', values, labels)
  emit('confirm', values, labels)
}

// 监听类型变化
watch(() => props.type, () => {
  initColumns()
})

// 监听外部值变化
watch(() => props.modelValue, (newVal) => {
  if (newVal && newVal.length > 0) {
    state.selectedValues = [...newVal]
    // 根据值获取标签
    if (state.columns.length > 0) {
      const labels = []
      state.columns.forEach((column, index) => {
        const item = column.find(c => c.value === newVal[index])
        if (item) {
          labels.push(item.label)
        }
      })
      state.selectedLabels = labels
    }
  }
}, { immediate: true })
</script>

<style lang="scss" scoped>
.cascade_picker {
  width: 100%;
}

.picker_trigger {
  width: 100%;
}

.trigger_content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 32rpx;
  background: #ffffff;
  border-radius: 8rpx;
  
  .trigger_text {
    flex: 1;
    font-size: 28rpx;
    color: #303133;
    
    &.placeholder {
      color: #909399;
    }
  }
}

.picker_wrapper {
  background: #ffffff;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}

.picker_header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 32rpx;
  border-bottom: 1rpx solid #ebedf0;
  
  .header_btn {
    min-width: 120rpx;
    
    .cancel_text {
      font-size: 28rpx;
      color: #909399;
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

.picker_body {
  height: 500rpx;
}

.picker_view {
  width: 100%;
  height: 100%;
}

.picker_item {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100rpx;
  
  text {
    font-size: 28rpx;
    color: #303133;
  }
}
</style>
