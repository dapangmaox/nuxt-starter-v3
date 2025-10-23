<template>
  <div class="type-filter">
    <div class="filter-wrapper">
      <!-- 标签区域 -->
      <div ref="containerRef" class="tags-container" :class="{ expanded: isExpanded }">
        <button
          v-for="(genre, index) in displayGenres"
          :key="genre"
          :ref="el => setTagRef(el, index)"
          @click="toggleGenre(genre)"
          :class="['tag', { active: isSelected(genre) }]"
        >
          {{ genre }}
        </button>
      </div>
      
      <!-- 查看更多/收起按钮 - 固定在右侧 -->
      <div class="action-area">
        <button
          v-if="showMoreButton"
          @click="toggleExpand"
          class="more-btn"
        >
          {{ isExpanded ? '收起' : `展开 (${hiddenCount})` }}
          <span class="arrow" :class="{ expanded: isExpanded }">▼</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'

interface Props {
  genres: string[]
  selected: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:selected': [value: string]
}>()

// Refs
const containerRef = ref<HTMLElement | null>(null)
const tagRefs = ref<(HTMLElement | null)[]>([])
const isExpanded = ref(false)
const visibleCount = ref<number>(props.genres.length)
const containerWidth = ref(0)

// 设置标签ref
const setTagRef = (el: any, index: number) => {
  if (el) {
    tagRefs.value[index] = el
  }
}

// 计算一行能显示多少个标签
const calculateVisibleCount = () => {
  if (!containerRef.value || tagRefs.value.length === 0) return

  const container = containerRef.value
  const containerRect = container.getBoundingClientRect()
  containerWidth.value = containerRect.width

  // 容器的可用宽度就是标签容器本身的宽度
  const availableWidth = containerRect.width
  
  let totalWidth = 0
  let count = 0
  const gap = 8 // CSS中定义的gap值

  // 临时展开以获取所有标签的真实宽度
  const wasExpanded = isExpanded.value
  isExpanded.value = true

  nextTick(() => {
    for (let i = 0; i < tagRefs.value.length; i++) {
      const tag = tagRefs.value[i]
      if (!tag) continue

      const tagWidth = tag.offsetWidth
      const widthWithGap = totalWidth === 0 ? tagWidth : totalWidth + gap + tagWidth

      if (widthWithGap <= availableWidth) {
        totalWidth = widthWithGap
        count++
      } else {
        break
      }
    }

    // 恢复展开状态
    isExpanded.value = wasExpanded

    // 至少显示3个标签
    if (count < 3 && props.genres.length > 3) {
      count = 3
    }

    // 如果能显示所有标签，就不需要"查看更多"按钮
    if (count >= props.genres.length) {
      visibleCount.value = props.genres.length
    } else {
      visibleCount.value = count
    }
  })
}

// 显示的类型列表
const displayGenres = computed(() => {
  if (isExpanded.value) {
    return props.genres
  }
  return props.genres.slice(0, visibleCount.value)
})

// 是否显示"查看更多"按钮
const showMoreButton = computed(() => {
  return props.genres.length > visibleCount.value
})

// 隐藏的数量
const hiddenCount = computed(() => {
  return props.genres.length - visibleCount.value
})

// 判断是否选中
const isSelected = (genre: string) => {
  return props.selected === genre
}

// 切换类型选择（单选）
const toggleGenre = (genre: string) => {
  // 如果点击已选中的，则取消选择
  const newSelected = isSelected(genre) ? '' : genre
  emit('update:selected', newSelected)
}

// 切换展开/收起
const toggleExpand = () => {
  isExpanded.value = !isExpanded.value
}

// ResizeObserver监听容器大小变化
let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  // 初始计算
  nextTick(() => {
    calculateVisibleCount()
  })

  // 监听容器大小变化
  if (containerRef.value) {
    resizeObserver = new ResizeObserver(() => {
      calculateVisibleCount()
    })
    resizeObserver.observe(containerRef.value)
  }

  // 监听窗口大小变化（作为后备方案）
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  if (resizeObserver && containerRef.value) {
    resizeObserver.unobserve(containerRef.value)
    resizeObserver.disconnect()
  }
  window.removeEventListener('resize', handleResize)
})

const handleResize = () => {
  calculateVisibleCount()
}

// 当genres变化时重新计算
watch(() => props.genres, () => {
  nextTick(() => {
    calculateVisibleCount()
  })
}, { deep: true })
</script>

<style scoped>
/* 核心布局：左右分布 */
.filter-wrapper {
  display: flex;
  gap: 12px;
}

/* 标签容器：占据剩余空间，单行不换行，展开时换行 */
.tags-container {
  flex: 1;
  display: flex;
  flex-wrap: nowrap;
  gap: 8px;
  overflow: hidden;
}

.tags-container.expanded {
  flex-wrap: wrap;
  overflow: visible;
}

/* 右侧操作区：固定不缩放 */
.action-area {
  flex-shrink: 0;
}

/* 标签：不换行、不缩放 */
.tag {
  padding: 8px 16px;
  border: 1px solid #d9d9d9;
  background: #fff;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
}

.tag.active {
  background: #1890ff;
  border-color: #1890ff;
  color: #fff;
}

/* 更多按钮：不换行 */
.more-btn {
  padding: 8px 16px;
  border: 1px solid #1890ff;
  background: #fff;
  color: #1890ff;
  cursor: pointer;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 6px;
}

/* 箭头旋转 */
.arrow {
  display: inline-block;
  transition: transform 0.3s;
}

.arrow.expanded {
  transform: rotate(180deg);
}
</style>

