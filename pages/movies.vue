<template>
  <div class="container">
    <h1 class="title">电影列表</h1>
    
    <!-- 类型筛选 -->
    <div class="filter-section">
      <h3 class="filter-title">类型筛选</h3>
      <TypeFilter 
        :genres="movieGenres"
        v-model:selected="selectedGenre"
      />
    </div>

    <!-- 选中的类型显示 -->
    <div v-if="selectedGenre" class="selected-info">
      <span>已选择: {{ selectedGenre }}</span>
      <button @click="selectedGenre = ''" class="clear-btn">清除</button>
    </div>

    <!-- 电影列表 -->
    <div class="movie-list">
      <div v-for="movie in filteredMovies" :key="movie.id" class="movie-card">
        <div class="movie-title">{{ movie.title }}</div>
        <div class="movie-genres">{{ movie.genres.join(', ') }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

// 电影类型列表（模拟数据）
const movieGenres = [
  '动作', '喜剧', '爱情', '科幻', '恐怖', '悬疑', '惊悚', '犯罪',
  '冒险', '动画', '奇幻', '战争', '历史', '传记', '纪录片', '音乐',
  '歌舞', '家庭', '儿童', '运动', '西部', '黑色电影', '灾难', '武侠',
  '古装', '青春', '励志', '文艺', '都市', '农村', '校园', '职场'
]

// 选中的类型（单选）
const selectedGenre = ref<string>('')

// 模拟电影数据
const movies = [
  { id: 1, title: '肖申克的救赎', genres: ['剧情', '犯罪'] },
  { id: 2, title: '阿甘正传', genres: ['剧情', '爱情', '励志'] },
  { id: 3, title: '盗梦空间', genres: ['科幻', '悬疑', '冒险'] },
  { id: 4, title: '泰坦尼克号', genres: ['爱情', '灾难'] },
  { id: 5, title: '蜘蛛侠', genres: ['动作', '科幻', '冒险'] },
  { id: 6, title: '功夫熊猫', genres: ['动画', '喜剧', '冒险', '武侠'] },
  { id: 7, title: '复仇者联盟', genres: ['动作', '科幻', '奇幻'] },
  { id: 8, title: '寻梦环游记', genres: ['动画', '音乐', '家庭'] },
]

// 筛选后的电影
const filteredMovies = computed(() => {
  if (!selectedGenre.value) {
    return movies
  }
  return movies.filter(movie => 
    movie.genres.includes(selectedGenre.value)
  )
})
</script>

<style scoped>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.title {
  font-size: 32px;
  font-weight: bold;
  margin-bottom: 30px;
  color: #333;
}

.filter-section {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.filter-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 15px;
  color: #333;
}

.selected-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f0f7ff;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  font-size: 14px;
  color: #1890ff;
}

.clear-btn {
  background: #1890ff;
  color: white;
  border: none;
  padding: 6px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.3s;
}

.clear-btn:hover {
  background: #40a9ff;
}

.movie-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.movie-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;
}

.movie-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.movie-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
  color: #333;
}

.movie-genres {
  font-size: 14px;
  color: #666;
}
</style>

