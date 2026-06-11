<script setup lang="ts">
import { watch } from 'vue'
import type { Room } from '@/types'
import { useSharePoster } from '@/composables/useSharePoster'

const props = defineProps<{
  visible: boolean
  room: Room
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const { posterDataUrl, generating, generate, download } = useSharePoster()

watch(() => props.visible, async (val) => {
  if (val && props.room) {
    await generate(props.room)
  }
})

const handleSave = () => {
  download(`聚会-${props.room.name}.png`)
}

const handleCopyInvite = async () => {
  const text = `🎒 聚会话题袋\n房间：${props.room.name}\n邀请码：${props.room.code}\n待聊话题：${props.room.topics.length} 个\n快来加入吧！`
  try {
    await navigator.clipboard.writeText(text)
    alert('邀请文案已复制到剪贴板！')
  } catch {
    alert('复制失败，请手动复制邀请码')
  }
}
</script>

<template>
  <div
    v-if="visible"
    class="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
    @click.self="emit('close')"
  >
    <div class="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-xl font-bold text-gray-800">
          🖼️ 分享邀请海报
        </h2>
        <button
          class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
          @click="emit('close')"
        >
          ✕
        </button>
      </div>

      <div
        v-if="generating"
        class="flex items-center justify-center py-20"
      >
        <div class="text-center">
          <div class="text-4xl mb-3 animate-bounce">🎨</div>
          <p class="text-gray-500">海报生成中...</p>
        </div>
      </div>

      <div
        v-else-if="posterDataUrl"
        class="mb-4"
      >
        <div class="rounded-2xl overflow-hidden shadow-lg border border-gray-100">
          <img
            :src="posterDataUrl"
            alt="聚会邀请海报"
            class="w-full h-auto"
          />
        </div>
      </div>

      <div class="space-y-3">
        <button
          class="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50"
          :disabled="!posterDataUrl"
          @click="handleSave"
        >
          <span>💾</span>
          <span>保存海报图片</span>
        </button>

        <button
          class="w-full px-6 py-3 bg-white border-2 border-purple-200 text-purple-600 rounded-xl font-medium hover:bg-purple-50 transition-colors flex items-center justify-center gap-2"
          @click="handleCopyInvite"
        >
          <span>📋</span>
          <span>复制邀请文案</span>
        </button>

        <button
          class="w-full px-6 py-3 bg-gray-100 text-gray-600 rounded-xl font-medium hover:bg-gray-200 transition-colors"
          @click="emit('close')"
        >
          关闭
        </button>
      </div>
    </div>
  </div>
</template>
