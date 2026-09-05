<script setup>
/**
 * 梅枝生成艺术背景 —— 移植自参照源 antfu.me 的 src/components/ArtPlum.vue。
 *
 * 从画布四边各生根一支，随机分叉向内生长，中心用径向遮罩挖空，
 * 只在页面边缘留下枝影。纯 Canvas 2D，不引入新依赖。
 *
 * 三个本地化改动：
 *  1. 颜色不写死，从主题包的 login.artColor 取 —— canvas 吃不到 CSS 变量
 *  2. 尊重 prefers-reduced-motion：该设置下不逐帧生长，直接画出终态
 *  3. resize 只在宽度变化超过阈值时重画，避免移动端键盘弹出触发重绘
 */
import {computed, onMounted, onUnmounted, reactive, ref, watch} from "vue";
import {useDebounceFn, useEventListener, useRafFn, useWindowSize} from "@vueuse/core";
import {useUiStore} from "@/store/ui.js";

const uiStore = useUiStore()
const color = computed(() => uiStore.themeMode.login.artColor)

const r180 = Math.PI
const r90 = Math.PI / 2
const r15 = Math.PI / 12
// 前 MIN_BRANCH 段分叉概率高，之后降一档，否则枝条会指数爆炸
const MIN_BRANCH = 30
const MAX_LEN = 6
const FPS = 40
// reduced-motion 下同步画完，用它兜住万一的失控增长
const DRAIN_LIMIT = 50000
// 宽度变化小于这个值不重画：移动端键盘只改高度，不该触发
const RESIZE_THRESHOLD = 120

const el = ref(null)
const size = reactive(useWindowSize())
const {random} = Math

let ctx = null
let builtWidth = 0
let steps = []
let prevSteps = []
let lastTime = 0

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function polar2cart(x, y, r, theta) {
  return [x + r * Math.cos(theta), y + r * Math.sin(theta)]
}

/** 按 dpr 放大画布，避免枝条在高分屏上发虚 */
function initCanvas(canvas, width, height) {
  const context = canvas.getContext('2d')
  const dpr = window.devicePixelRatio || 1
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`
  canvas.width = dpr * width
  canvas.height = dpr * height
  context.scale(dpr, dpr)
  return context
}

/** 画一段，然后按概率往左右各推一支到下一帧的队列 */
function step(x, y, rad, counter = {value: 0}) {
  const length = random() * MAX_LEN
  counter.value += 1

  const [nx, ny] = polar2cart(x, y, length, rad)

  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(nx, ny)
  ctx.stroke()

  // 出界即停，否则枝条会在画布外无限生长
  if (nx < -100 || nx > size.width + 100 || ny < -100 || ny > size.height + 100) return

  const rate = counter.value <= MIN_BRANCH ? 0.8 : 0.5
  if (random() < rate) steps.push(() => step(nx, ny, rad + random() * r15, counter))
  if (random() < rate) steps.push(() => step(nx, ny, rad - random() * r15, counter))
}

/** 四边各生一根，窄屏只留上下两根 */
function rootSteps() {
  // 生根位置取边长的 0.2 - 0.8，避免总从角上冒出来
  const middle = () => random() * 0.6 + 0.2
  const roots = [
    () => step(middle() * size.width, -5, r90),
    () => step(middle() * size.width, size.height + 5, -r90),
    () => step(-5, middle() * size.height, 0),
    () => step(size.width + 5, middle() * size.height, r180),
  ]
  return size.width < 500 ? roots.slice(0, 2) : roots
}

const controls = useRafFn(() => {
  if (performance.now() - lastTime < 1000 / FPS) return
  lastTime = performance.now()

  prevSteps = steps
  steps = []

  if (!prevSteps.length) {
    controls.pause()
    return
  }

  prevSteps.forEach((run) => {
    // 一半留到下一帧再执行，长出来的形状更自然
    if (random() < 0.5) steps.push(run)
    else run()
  })
}, {immediate: false})

function start() {
  if (!ctx) return
  controls.pause()
  ctx.clearRect(0, 0, size.width, size.height)
  ctx.lineWidth = 1
  ctx.strokeStyle = color.value
  prevSteps = []
  steps = rootSteps()

  if (reduceMotion) {
    // 不做动画：一次性抽干队列，直接得到终态。
    // guard 记的是累计执行的段数而不是轮数，才算真的兜住
    let drawn = 0
    while (steps.length && drawn < DRAIN_LIMIT) {
      const pending = steps
      steps = []
      for (const run of pending) {
        if (drawn++ >= DRAIN_LIMIT) break
        run()
      }
    }
    return
  }

  lastTime = 0
  controls.resume()
}

function build() {
  ctx = initCanvas(el.value, size.width, size.height)
  builtWidth = size.width
}

onMounted(() => {
  build()
  start()
})

// 主题包换了颜色就重画（明暗切换不触发：中性灰明暗同值）
watch(color, start)

useEventListener('resize', useDebounceFn(() => {
  if (!el.value || Math.abs(size.width - builtWidth) < RESIZE_THRESHOLD) return
  build()
  start()
}, 200))

onUnmounted(() => controls.pause())
</script>

<template>
  <div class="art-plum">
    <canvas ref="el"></canvas>
  </div>
</template>

<style lang="scss" scoped>
/* 中心挖空，只留边缘的枝影，不挡登录表单 */
.art-plum {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  $mask: radial-gradient(circle, transparent, black);
  mask-image: $mask;
  -webkit-mask-image: $mask;
}
</style>
