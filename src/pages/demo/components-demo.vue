<!--
 * @Description: 公用组件使用示例
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-15
-->
<template>
  <view class="demo_page">
    <NavBar title="组件示例" bg-color="#5677fc" title-color="#fff" icon-color="#fff" />
    
    <scroll-view class="demo_content" scroll-y>
      <!-- 导航栏组件示例 -->
      <view class="demo_section">
        <view class="section_title">
          <text class="title_text">导航栏组件 NavBar</text>
          <text class="title_desc">自定义导航栏，支持自定义颜色和插槽</text>
        </view>
        
        <view class="demo_item">
          <text class="item_label">默认导航栏（见顶部）</text>
          <view class="code_block">
            <text class="code_text">&lt;NavBar title="组件示例" /&gt;</text>
          </view>
        </view>
        
        <view class="demo_item">
          <text class="item_label">自定义颜色（见顶部）</text>
          <view class="code_block">
            <text class="code_text">&lt;NavBar title="组件示例" bg-color="#5677fc" title-color="#fff" /&gt;</text>
          </view>
        </view>
      </view>
      
      <!-- 键盘输入组件示例 -->
      <view class="demo_section">
        <view class="section_title">
          <text class="title_text">键盘输入组件 KeyboardInput</text>
          <text class="title_desc">支持数字、密码、身份证等输入场景</text>
        </view>
        
        <!-- 数字键盘 -->
        <view class="demo_item">
          <text class="item_label">数字键盘（验证码）</text>
          <KeyboardInput 
            v-model="form.code"
            type="number"
            :max-length="6"
            title="请输入验证码"
            @complete="handleCodeComplete"
          />
          <text class="item_value">当前值：{{ form.code || '未输入' }}</text>
        </view>
        
        <!-- 密码键盘 -->
        <view class="demo_item">
          <text class="item_label">密码键盘（支付密码）</text>
          <KeyboardInput 
            v-model="form.password"
            type="password"
            :max-length="6"
            :is-password="true"
            title="请输入支付密码"
            @complete="handlePasswordComplete"
          />
          <text class="item_value">当前值：{{ form.password || '未输入' }}</text>
        </view>
        
        <!-- 身份证键盘 -->
        <view class="demo_item">
          <text class="item_label">身份证键盘</text>
          <KeyboardInput 
            v-model="form.idcard"
            type="idcard"
            :max-length="18"
            title="请输入身份证号"
            @complete="handleIdcardComplete"
          />
          <text class="item_value">当前值：{{ form.idcard || '未输入' }}</text>
        </view>
      </view>
      
      <!-- 级联选择器示例 -->
      <view class="demo_section">
        <view class="section_title">
          <text class="title_text">级联选择器 CascadePicker</text>
          <text class="title_desc">支持日期、省市区、自定义数据选择</text>
        </view>
        
        <!-- 日期选择 - 年月日 -->
        <view class="demo_item">
          <text class="item_label">日期选择（年月日）</text>
          <CascadePicker 
            v-model="form.birthday"
            type="date"
            title="选择出生日期"
            placeholder="请选择出生日期"
            :date-config="{
              mode: 'ymd',
              startYear: 1950,
              endYear: 2025
            }"
            @confirm="handleDateConfirm"
          />
          <text class="item_value">当前值：{{ form.birthday.length ? form.birthday.join('-') : '未选择' }}</text>
        </view>
        
        <!-- 日期选择 - 年月 -->
        <view class="demo_item">
          <text class="item_label">日期选择（年月）</text>
          <CascadePicker 
            v-model="form.month"
            type="date"
            title="选择月份"
            placeholder="请选择月份"
            :date-config="{
              mode: 'ym',
              startYear: 2020,
              endYear: 2030
            }"
          />
          <text class="item_value">当前值：{{ form.month.length ? form.month.join('-') : '未选择' }}</text>
        </view>
        
        <!-- 省市区选择 -->
        <view class="demo_item">
          <text class="item_label">省市区选择</text>
          <CascadePicker 
            v-model="form.region"
            type="region"
            title="选择地区"
            placeholder="请选择省市区"
            :region-level="3"
            separator=" "
            @confirm="handleRegionConfirm"
          />
          <text class="item_value">当前值：{{ form.region.length ? form.region.join(' ') : '未选择' }}</text>
        </view>
        
        <!-- 省市选择 -->
        <view class="demo_item">
          <text class="item_label">省市选择</text>
          <CascadePicker 
            v-model="form.city"
            type="region"
            title="选择城市"
            placeholder="请选择省市"
            :region-level="2"
            separator=" "
          />
          <text class="item_value">当前值：{{ form.city.length ? form.city.join(' ') : '未选择' }}</text>
        </view>
        
        <!-- 自定义级联 -->
        <view class="demo_item">
          <text class="item_label">自定义级联（学历）</text>
          <CascadePicker 
            v-model="form.education"
            type="custom"
            title="选择学历"
            placeholder="请选择学历"
            :custom-data="educationData"
          />
          <text class="item_value">当前值：{{ form.education.length ? form.education.join('-') : '未选择' }}</text>
        </view>
      </view>
      
      <!-- 图片上传组件示例 -->
      <view class="demo_section">
        <view class="section_title">
          <text class="title_text">图片上传组件 ImageUploader</text>
          <text class="title_desc">支持多图上传、预览、删除</text>
        </view>
        
        <!-- 多图上传 -->
        <view class="demo_item">
          <text class="item_label">多图上传（最多9张）</text>
          <ImageUploader 
            v-model="form.photos"
            :max-count="9"
            tips="最多上传9张图片"
            @change="handlePhotosChange"
          />
          <text class="item_value">已上传：{{ form.photos.length }} 张</text>
        </view>
        
        <!-- 单图上传 - 圆形 -->
        <view class="demo_item">
          <text class="item_label">单图上传（圆形头像）</text>
          <ImageUploader 
            v-model="form.avatar"
            :max-count="1"
            shape="circle"
            tips="上传头像"
          />
          <text class="item_value">{{ form.avatar.length ? '已上传' : '未上传' }}</text>
        </view>
        
        <!-- 限制大小 -->
        <view class="demo_item">
          <text class="item_label">限制大小（最大5MB）</text>
          <ImageUploader 
            v-model="form.documents"
            :max-count="3"
            :max-size="5 * 1024 * 1024"
            tips="最多3张，每张不超过5MB"
          />
          <text class="item_value">已上传：{{ form.documents.length }} 张</text>
        </view>
      </view>
      
      <!-- 空状态组件示例 -->
      <view class="demo_section">
        <view class="section_title">
          <text class="title_text">空状态组件 EmptyState</text>
          <text class="title_desc">用于展示空数据、搜索无结果等状态</text>
        </view>
        
        <!-- 数据为空 -->
        <view class="demo_item">
          <text class="item_label">数据为空</text>
          <view class="empty_container">
            <EmptyState mode="data" text="暂无数据" />
          </view>
        </view>
        
        <!-- 搜索为空 -->
        <view class="demo_item">
          <text class="item_label">搜索无结果</text>
          <view class="empty_container">
            <EmptyState mode="search" text="未找到相关内容" />
          </view>
        </view>
        
        <!-- 网络错误 -->
        <view class="demo_item">
          <text class="item_label">网络错误（带按钮）</text>
          <view class="empty_container">
            <EmptyState 
              mode="network" 
              text="网络连接失败"
              :show-button="true"
              button-text="重新加载"
              @click="handleReload"
            />
          </view>
        </view>
      </view>
      
      <!-- 操作按钮 -->
      <view class="demo_section">
        <view class="button_group">
          <u-button 
            type="primary" 
            text="提交表单"
            @click="handleSubmit"
            :custom-style="{ width: '48%' }"
          />
          <u-button 
            type="error" 
            text="重置表单"
            @click="handleReset"
            :custom-style="{ width: '48%' }"
          />
        </view>
      </view>
      
      <!-- 底部安全区域 -->
      <view class="safe_area_bottom"></view>
    </scroll-view>
  </view>
</template>

<script setup>
import { reactive } from 'vue'
import NavBar from '@/components/common/NavBar.vue'
import KeyboardInput from '@/components/common/KeyboardInput.vue'
import CascadePicker from '@/components/common/CascadePicker.vue'
import ImageUploader from '@/components/common/ImageUploader.vue'
import EmptyState from '@/components/common/EmptyState.vue'

// 表单数据
const form = reactive({
  code: '',
  password: '',
  idcard: '',
  birthday: [],
  month: [],
  region: [],
  city: [],
  education: [],
  photos: [],
  avatar: [],
  documents: []
})

// 自定义学历数据
const educationData = [
  {
    label: '本科',
    value: 'bachelor',
    children: [
      { label: '计算机科学', value: 'cs' },
      { label: '软件工程', value: 'se' },
      { label: '信息管理', value: 'im' },
      { label: '电子商务', value: 'ec' }
    ]
  },
  {
    label: '硕士',
    value: 'master',
    children: [
      { label: '计算机技术', value: 'ct' },
      { label: '软件工程', value: 'se' },
      { label: '人工智能', value: 'ai' },
      { label: '大数据', value: 'bd' }
    ]
  },
  {
    label: '博士',
    value: 'doctor',
    children: [
      { label: '计算机科学', value: 'cs' },
      { label: '人工智能', value: 'ai' },
      { label: '网络安全', value: 'ns' }
    ]
  }
]

// 验证码输入完成
const handleCodeComplete = (value) => {
  console.log('验证码输入完成:', value)
  uni.showToast({
    title: `验证码：${value}`,
    icon: 'none',
    duration: 1500
  })
}

// 密码输入完成
const handlePasswordComplete = (value) => {
  console.log('密码输入完成:', value)
  uni.showToast({
    title: '密码输入完成',
    icon: 'success',
    duration: 1500
  })
}

// 身份证输入完成
const handleIdcardComplete = (value) => {
  console.log('身份证输入完成:', value)
  uni.showToast({
    title: '身份证输入完成',
    icon: 'success',
    duration: 1500
  })
}

// 日期选择确认
const handleDateConfirm = (values, labels) => {
  console.log('选择的日期:', values, labels)
  uni.showToast({
    title: labels.join(''),
    icon: 'none',
    duration: 1500
  })
}

// 地区选择确认
const handleRegionConfirm = (values, labels) => {
  console.log('选择的地区:', values, labels)
  uni.showToast({
    title: labels.join(' '),
    icon: 'none',
    duration: 1500
  })
}

// 图片上传变化
const handlePhotosChange = (images) => {
  console.log('图片列表变化:', images)
}

// 重新加载
const handleReload = () => {
  uni.showToast({
    title: '重新加载中...',
    icon: 'loading',
    duration: 1500
  })
  console.log('重新加载')
}

// 提交表单
const handleSubmit = () => {
  console.log('表单数据:', form)
  
  // 简单验证
  if (!form.code) {
    uni.showToast({
      title: '请输入验证码',
      icon: 'none'
    })
    return
  }
  
  if (!form.password) {
    uni.showToast({
      title: '请输入支付密码',
      icon: 'none'
    })
    return
  }
  
  // 显示表单数据
  const formData = {
    验证码: form.code,
    支付密码: form.password,
    身份证: form.idcard || '未填写',
    出生日期: form.birthday.join('-') || '未选择',
    月份: form.month.join('-') || '未选择',
    省市区: form.region.join(' ') || '未选择',
    省市: form.city.join(' ') || '未选择',
    学历: form.education.join('-') || '未选择',
    图片数量: form.photos.length,
    头像: form.avatar.length ? '已上传' : '未上传',
    文档数量: form.documents.length
  }
  
  let content = ''
  for (const key in formData) {
    content += `${key}: ${formData[key]}\n`
  }
  
  uni.showModal({
    title: '表单数据',
    content: content,
    showCancel: false,
    confirmText: '知道了'
  })
}

// 重置表单
const handleReset = () => {
  uni.showModal({
    title: '提示',
    content: '确定要重置表单吗？',
    success: (res) => {
      if (res.confirm) {
        form.code = ''
        form.password = ''
        form.idcard = ''
        form.birthday = []
        form.month = []
        form.region = []
        form.city = []
        form.education = []
        form.photos = []
        form.avatar = []
        form.documents = []
        
        uni.showToast({
          title: '已重置',
          icon: 'success'
        })
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.demo_page {
  min-height: 100vh;
  background: #f7f8fa;
}

.demo_content {
  height: calc(100vh - 88rpx);
  padding: 20rpx;
  box-sizing: border-box;
}

.demo_section {
  margin-bottom: 32rpx;
  background: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
  
  &:last-child {
    margin-bottom: 0;
  }
  
  .section_title {
    margin-bottom: 32rpx;
    padding-bottom: 24rpx;
    border-bottom: 1rpx solid #ebedf0;
    
    .title_text {
      display: block;
      font-size: 32rpx;
      font-weight: 600;
      color: #303133;
      margin-bottom: 8rpx;
    }
    
    .title_desc {
      display: block;
      font-size: 24rpx;
      color: #909399;
      line-height: 1.6;
    }
  }
}

.demo_item {
  margin-bottom: 40rpx;
  
  &:last-child {
    margin-bottom: 0;
  }
  
  .item_label {
    display: block;
    font-size: 28rpx;
    font-weight: 500;
    color: #606266;
    margin-bottom: 20rpx;
    
    &::before {
      content: '';
      display: inline-block;
      width: 6rpx;
      height: 28rpx;
      background: #5677fc;
      border-radius: 3rpx;
      margin-right: 12rpx;
      vertical-align: middle;
    }
  }
  
  .item_value {
    display: block;
    font-size: 24rpx;
    color: #909399;
    margin-top: 20rpx;
    padding: 20rpx;
    background: #f7f8fa;
    border-radius: 8rpx;
    border-left: 4rpx solid #5677fc;
  }
  
  .code_block {
    padding: 20rpx;
    background: #f5f7fa;
    border-radius: 8rpx;
    border: 1rpx solid #e4e7ed;
    
    .code_text {
      font-size: 24rpx;
      color: #5677fc;
      font-family: 'Courier New', monospace;
      word-break: break-all;
    }
  }
}

.empty_container {
  min-height: 400rpx;
  background: #fafafa;
  border-radius: 8rpx;
  border: 1rpx dashed #dcdfe6;
}

.button_group {
  display: flex;
  justify-content: space-between;
  gap: 24rpx;
}

.safe_area_bottom {
  height: constant(safe-area-inset-bottom);
  height: env(safe-area-inset-bottom);
  padding-bottom: 40rpx;
}
</style>
