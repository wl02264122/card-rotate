const card = document.querySelector('.card')

// 使用 requestAnimationFrame 來優化動畫性能
let animationId = null
let isMouseInside = false
let debounceTimer = null

// 防抖函數，避免頻繁觸發
function debounce(func, delay) {
  return function(...args) {
    clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => func.apply(this, args), delay)
  }
}

// 獲取固定的卡片邊界（不受旋轉影響）
function getFixedCardBounds() {
  const rect = card.getBoundingClientRect()
  return {
    left: rect.left,
    top: rect.top,
    right: rect.right,
    bottom: rect.bottom,
    width: rect.width,
    height: rect.height
  }
}

// 檢查滑鼠是否在固定邊界內
function isMouseInFixedBounds(e, bounds) {
  return e.clientX >= bounds.left && 
         e.clientX <= bounds.right && 
         e.clientY >= bounds.top && 
         e.clientY <= bounds.bottom
}

card.addEventListener('mousemove', (e) => {
  // 取消之前的動畫幀
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  
  // 獲取固定邊界
  const bounds = getFixedCardBounds()
  
  // 檢查滑鼠是否在固定邊界內
  if (!isMouseInFixedBounds(e, bounds)) {
    return
  }
  
  isMouseInside = true
  
  // 計算滑鼠在圖片中的位置
  // 滑鼠在視口位置 - 圖片相對視口的距離 = 滑鼠在圖片中的位置
  const offsetX = e.clientX - bounds.left
  const offsetY = e.clientY - bounds.top
  // 計算滑鼠在圖片中的位置 - 0.5 是因為圖片中心是 0，圖片左上角是 -0.5，圖片右下角是 0.5
  const x = offsetX / bounds.width - 0.5
  const y = offsetY / bounds.height - 0.5
  
  // 計算旋轉角度 - 修復向下翻轉問題
  const rotateX = -y * 50 // 垂直移動控制 X 軸旋轉
  const rotateY = x * 50 // 水平移動控制 Y 軸旋轉

  // 使用 requestAnimationFrame 來平滑更新
  animationId = requestAnimationFrame(() => {
    // 使用 transform3d 啟用硬體加速，提升渲染質量
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(0)`
    // 強制重繪以確保高質量渲染
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(0)`
  })
})

// 使用防抖控制滑鼠離開事件，避免頻繁觸發導致抽搐
const debouncedMouseLeave = debounce(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  
  isMouseInside = false
  animationId = requestAnimationFrame(() => {
    card.style.transform = 'rotateX(0deg) rotateY(0deg) translateZ(0)'
  })
}, 50)

// 監聽滑鼠離開事件（在固定邊界上）
document.addEventListener('mouseleave', debouncedMouseLeave)
document.addEventListener('mousemove', (e) => {
  const bounds = getFixedCardBounds()
  if (isMouseInside && !isMouseInFixedBounds(e, bounds)) {
    debouncedMouseLeave()
  }
})
