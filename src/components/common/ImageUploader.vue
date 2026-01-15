<!--
 * @Description: 图片上传组件
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-15
 * 
 * 示例:
 * <ImageUploader v-model="images" :max-count="9" />
 * <ImageUploader v-model="avatar" :max-count="1" shape="circle" />
 * <ImageUploader v-model="photos" :max-size="5*1024*1024" tips="最多上传9张，每张不超过5MB" />
-->
<template>
  <view class="image_uploader">
    <!-- 图片列表 -->
    <view class="image_list">
      <view 
        v-for="(item, index) in state.imageList" 
        :key="index"
        class="image_item"
        :class="{ 'circle': shape === 'circle' }"
      >
        <image 
          :src="item" 
          class="image" 
          mode="aspectFill"
          @click="handlePreview(index)"
        />
        <view class="delete_btn" @click="handleDelete(index)">
          <text>×</text>
        </view>
        
        <!-- 上传进度 -->
        <view v-if="state.uploadingIndex === index" class="progress_mask">
          <text class="progress_text">{{ state.progress }}%</text>
        </view>
      </view>
      
      <!-- 上传按钮 -->
      <view 
        v-if="state.imageList.length < maxCount"
        class="upload_btn"
        :class="{ 'circle': shape === 'circle' }"
        @click="handleChoose"
      >
        <slot name="upload-btn">
          <text class="upload_icon">+</text>
          <text class="upload_text">上传图片</text>
        </slot>
      </view>
    </view>
    
    <!-- 提示文字 -->
    <view v-if="tips" class="tips_text">
      <text>{{ tips }}</text>
    </view>
  </view>
</template>

<script setup>
import { reactive, watch } from 'vue'
import { uploadImage } from '@/utils/upload'

const props = defineProps({
  // 图片列表（v-model）
  modelValue: {
    type: Array,
    default: () => []
  },
  // 最大上传数量
  maxCount: {
    type: Number,
    default: 9
  },
  // 形状：square 方形 / circle 圆形
  shape: {
    type: String,
    default: 'square'
  },
  // 是否压缩
  compress: {
    type: Boolean,
    default: true
  },
  // 压缩质量 0-1
  quality: {
    type: Number,
    default: 0.8
  },
  // 最大文件大小（字节）
  maxSize: {
    type: Number,
    default: 2 * 1024 * 1024 // 2MB
  },
  // 提示文字
  tips: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue', 'change', 'delete'])

const state = reactive({
  imageList: [...props.modelValue],
  uploadingIndex: -1,
  progress: 0
})

// 监听外部变化
watch(() => props.modelValue, (newVal) => {
  state.imageList = [...newVal]
}, { deep: true })

// 选择图片
const handleChoose = () => {
  const count = props.maxCount - state.imageList.length
  
  uni.chooseImage({
    count,
    sizeType: props.compress ? ['compressed'] : ['original'],
    sourceType: ['album', 'camera'],
    success: async (res) => {
      const tempFilePaths = res.tempFilePaths
      
      for (let i = 0; i < tempFilePaths.length; i++) {
        await uploadSingleImage(tempFilePaths[i], state.imageList.length)
      }
    }
  })
}

// 上传单张图片
const uploadSingleImage = async (filePath, index) => {
  try {
    state.uploadingIndex = index
    state.progress = 0
    
    const url = await uploadImage({
      filePath,
      compress: props.compress,
      quality: props.quality,
      maxSize: props.maxSize,
      onProgress: (progress) => {
        state.progress = progress
      }
    })
    
    state.imageList.push(url)
    emit('update:modelValue', state.imageList)
    emit('change', state.imageList)
    
  } catch (error) {
    console.error('图片上传失败', error)
    uni.showToast({
      title: error.message || '上传失败',
      icon: 'none'
    })
  } finally {
    state.uploadingIndex = -1
    state.progress = 0
  }
}

// 预览图片
const handlePreview = (index) => {
  uni.previewImage({
    urls: state.imageList,
    current: index
  })
}

// 删除图片
const handleDelete = (index) => {
  uni.showModal({
    title: '提示',
    content: '确定要删除这张图片吗？',
    success: (res) => {
      if (res.confirm) {
        const deletedUrl = state.imageList[index]
        state.imageList.splice(index, 1)
        emit('update:modelValue', state.imageList)
        emit('change', state.imageList)
        emit('delete', deletedUrl, index)
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.image_uploader {
  width: 100%;
}

.image_list {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.image_item {
  position: relative;
  width: 200rpx;
  height: 200rpx;
  border-radius: 8rpx;
  overflow: hidden;
  
  &.circle {
    border-radius: 50%;
  }
  
  .image {
    width: 100%;
    height: 100%;
  }
  
  .delete_btn {
    position: absolute;
    top: 0;
    right: 0;
    width: 48rpx;
    height: 48rpx;
    background: rgba(0, 0, 0, 0.6);
    border-radius: 0 0 0 8rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    
    text {
      font-size: 36rpx;
      color: #ffffff;
      line-height: 1;
    }
  }
  
  .progress_mask {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    
    .progress_text {
      font-size: 28rpx;
      color: #ffffff;
    }
  }
}

.upload_btn {
  width: 200rpx;
  height: 200rpx;
  border: 2rpx dashed #dcdfe6;
  border-radius: 8rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #fafafa;
  
  &.circle {
    border-radius: 50%;
  }
  
  &:active {
    opacity: 0.8;
  }
  
  .upload_icon {
    font-size: 60rpx;
    color: #909399;
    line-height: 1;
    margin-bottom: 8rpx;
  }
  
  .upload_text {
    font-size: 24rpx;
    color: #909399;
  }
}

.tips_text {
  margin-top: 16rpx;
  
  text {
    font-size: 24rpx;
    color: #909399;
  }
}
</style>
