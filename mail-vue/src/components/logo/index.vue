<script setup>
/**
 * 动态书法签名 Logo —— 基于零依赖代码书法引擎（packages/co1dsand-logo）。
 *
 * 相比旧版 <mask> 遮罩显影，改为在客户端实时生成可变宽贝塞尔笔带 + 消散型空中虚牵丝：
 * - 彻底消除交叉漏墨、折线锯齿与 settle 补丁跳变
 * - 默认渲染竖排 Logo 1（最贴合侧栏 26px / 登录页 44px / 首屏 70px 方形占位），
 *   也可通过 `version` prop 切换 1 / 2 / 3 / 4 四套签名
 * - 笔色默认吃 currentColor（侧栏吃 --aside-title-color、登录页吃 --el-text-color-primary），
 *   自动跟随明暗主题、prefers-reduced-motion、标签页切后台自动暂停与打印静态兜底
 *
 * 首屏 loading 的那份签名跑在 index.html、早于 Vue bundle 加载，
 * 由 scripts/gen-loading-logo.cjs 从本目录自动生成并同步。改了默认 version 后重跑：
 *   npm run gen:logo
 */
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { mountCo1dsandLogo } from './co1dsand-logo.js'

const props = defineProps({
  // viewBox 为 100x100 正方形（或 crop 模式下的紧凑比例）
  size: {
    type: [Number, String],
    default: 24,
  },
  // 内置 4 套签名版本：1 竖排（默认）/ 2 首页长下划线 / 3 导航栏横向连笔 / 4 锐角涂鸦
  version: {
    type: Number,
    default: 1,
  },
  // 收紧 viewBox 到墨迹范围并按自身宽高比排版（横向签名 version 2/3/4 推荐开启）
  crop: {
    type: Boolean,
    default: false,
  },
  scale: {
    type: Number,
    default: undefined,
  },
  speed: {
    type: Number,
    default: 1,
  },
  cycle: {
    type: Number,
    default: 13,
  },
  loop: {
    type: Boolean,
    default: true,
  },
  bridges: {
    type: Boolean,
    default: true,
  },
  replayOnClick: {
    type: Boolean,
    default: false,
  },
})

const px = computed(() => typeof props.size === 'number' ? `${props.size}px` : props.size)
const host = ref(null)
let controller = null

function currentOptions() {
  return {
    version: props.version,
    crop: props.crop,
    scale: props.scale,
    color: 'currentColor',
    speed: props.speed,
    cycle: props.cycle,
    loop: props.loop,
    bridges: props.bridges,
    replayOnClick: props.replayOnClick,
  }
}

onMounted(() => {
  if (!host.value)
    return
  controller = mountCo1dsandLogo(host.value, currentOptions())
})

watch(
  () => [
    props.version,
    props.crop,
    props.scale,
    props.speed,
    props.cycle,
    props.loop,
    props.bridges,
    props.replayOnClick,
  ],
  () => {
    controller?.update(currentOptions())
  },
)

onUnmounted(() => {
  controller?.destroy()
  controller = null
})

defineExpose({
  play: () => controller?.play(),
  pause: () => controller?.pause(),
  replay: () => controller?.replay(),
  seek: phase => controller?.seek(phase),
  toStaticSVG: options => controller?.toStaticSVG(options) ?? '',
})
</script>

<template>
  <span
    ref="host"
    class="logo"
    :class="{ 'logo-cropped': crop }"
    aria-hidden="true"
  />
</template>

<style scoped>
.logo {
  display: inline-block;
  width: v-bind(px);
  height: v-bind(px);
  line-height: 0;
  color: currentColor;
  /* 放在 flex 容器里时不参与压缩：站点名一长会把签名挤扁 */
  flex-shrink: 0;
}

.logo-cropped {
  width: auto;
}

@media print {
  .logo :deep(.co1dsand-ink-live) {
    display: none !important;
  }
  .logo :deep(.co1dsand-ink-print) {
    display: inline !important;
  }
}
</style>
