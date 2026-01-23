<!--
 * @Description: 基于uview-plus的签名组件
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-22
 * 
 * 示例:
 * <USignaturePad v-model="signature" placeholder="请签名" />
 * <USignaturePad v-model="signature" :width="600" :height="200" />
 * <USignaturePad v-model="signature" border-color="#5677fc" bg-color="#f7f8fa" />
-->
<template>
  <view class="u_signature_pad">
    <!-- 签名触发区域 -->
    <view class="signature_area" :style="areaStyle" @click="handleSign">
      <!-- 自定义插槽 -->
      <slot :signature="modelValue" :sign="handleSign" :clear="handleClear">
        <!-- 默认显示 -->
        <view v-if="!modelValue" class="signature_placeholder">
          <u-icon
            name="edit-pen"
            :size="iconSize"
            :color="placeholderColor"
          ></u-icon>
          <text class="placeholder_text" :style="{ color: placeholderColor }">
            {{ placeholder }}
          </text>
        </view>

        <!-- 签名预览 -->
        <view v-else class="signature_preview">
          <image :src="modelValue" class="signature_image" mode="aspectFit" />
          <view class="signature_actions">
            <view class="action_btn" @click.stop="handleSign">
              <u-icon name="edit-pen" size="32" color="#5677fc"></u-icon>
              <text class="action_text">重新签名</text>
            </view>
            <view class="action_btn" @click.stop="handleClear">
              <u-icon name="trash" size="32" color="#f56c6c"></u-icon>
              <text class="action_text">清除</text>
            </view>
          </view>
        </view>
      </slot>
    </view>
  </view>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  // 签名图片（v-model）
  modelValue: {
    type: String,
    default: "",
  },
  // 占位符文字
  placeholder: {
    type: String,
    default: "点击此处签名",
  },
  // 标题
  title: {
    type: String,
    default: "请签名",
  },
  // 签名区域宽度
  width: {
    type: [String, Number],
    default: "100%",
  },
  // 签名区域高度
  height: {
    type: [String, Number],
    default: 200,
  },
  // 边框颜色
  borderColor: {
    type: String,
    default: "#dcdfe6",
  },
  // 背景颜色
  bgColor: {
    type: String,
    default: "#ffffff",
  },
  // 边框样式
  borderStyle: {
    type: String,
    default: "dashed",
  },
  // 边框宽度
  borderWidth: {
    type: [String, Number],
    default: 2,
  },
  // 圆角
  borderRadius: {
    type: [String, Number],
    default: 8,
  },
  // 占位符颜色
  placeholderColor: {
    type: String,
    default: "#909399",
  },
  // 图标大小
  iconSize: {
    type: [String, Number],
    default: 48,
  },
  // 签名配置
  signConfig: {
    type: Object,
    default: () => ({
      penColor: "#000000",
      lineWidth: 3,
      backgroundColor: "#ffffff",
      orientation: "landscape",
    }),
  },
});

const emit = defineEmits(["update:modelValue", "change", "sign", "clear"]);

// 签名区域样式
const areaStyle = computed(() => {
  const width =
    typeof props.width === "number" ? `${props.width}rpx` : props.width;
  const height =
    typeof props.height === "number" ? `${props.height}rpx` : props.height;
  const borderWidth =
    typeof props.borderWidth === "number"
      ? `${props.borderWidth}rpx`
      : props.borderWidth;
  const borderRadius =
    typeof props.borderRadius === "number"
      ? `${props.borderRadius}rpx`
      : props.borderRadius;

  return {
    width,
    height,
    backgroundColor: props.bgColor,
    borderColor: props.borderColor,
    borderStyle: props.borderStyle,
    borderWidth,
    borderRadius,
  };
});

// 点击签名
const handleSign = () => {
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1];
  const fromPage = currentPage.route || "";

  const config = encodeURIComponent(
    JSON.stringify({
      ...props.signConfig,
      title: props.title,
    }),
  );

  uni.navigateTo({
    url: `/pages/usignature/index?config=${config}&fromPage=${encodeURIComponent(fromPage)}`,
    events: {
      usignatureComplete: (data) => {
        if (data.signature) {
          emit("update:modelValue", data.signature);
          emit("change", data.signature);
          emit("sign", data.signature);
        }
      },
    },
  });
};

// 清除签名
const handleClear = () => {
  uni.showModal({
    title: "提示",
    content: "确定要清除签名吗？",
    success: (res) => {
      if (res.confirm) {
        emit("update:modelValue", "");
        emit("change", "");
        emit("clear");
        uni.showToast({ title: "已清除签名", icon: "success" });
      }
    },
  });
};

defineExpose({
  sign: handleSign,
  clear: handleClear,
});
</script>

<style lang="scss" scoped>
.u_signature_pad {
  width: 100%;
}

.signature_area {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;

  &:active {
    opacity: 0.8;
    transform: scale(0.98);
  }
}

.signature_placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16rpx;

  .placeholder_text {
    font-size: 28rpx;
  }
}

.signature_preview {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;

  .signature_image {
    width: 100%;
    height: 100%;
  }

  .signature_actions {
    position: absolute;
    top: 16rpx;
    right: 16rpx;
    display: flex;
    gap: 16rpx;

    .action_btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8rpx;
      padding: 16rpx;
      background: rgba(255, 255, 255, 0.9);
      border-radius: 8rpx;
      box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);

      &:active {
        opacity: 0.7;
      }

      .action_text {
        font-size: 20rpx;
        color: #606266;
      }
    }
  }
}
</style>
