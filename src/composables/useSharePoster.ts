import { ref } from 'vue'
import type { Room } from '@/types'

const CANVAS_WIDTH = 750
const CANVAS_HEIGHT = 1334
const DPR = 2

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.arcTo(x + w, y, x + w, y + r, r)
  ctx.lineTo(x + w, y + h - r)
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r)
  ctx.lineTo(x + r, y + h)
  ctx.arcTo(x, y + h, x, y + h - r, r)
  ctx.lineTo(x, y + r)
  ctx.arcTo(x, y, x + r, y, r)
  ctx.closePath()
}

function drawCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number
) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.closePath()
}

export function useSharePoster() {
  const posterDataUrl = ref<string | null>(null)
  const generating = ref(false)

  const generate = async (room: Room): Promise<string> => {
    generating.value = true
    try {
      const canvas = document.createElement('canvas')
      canvas.width = CANVAS_WIDTH * DPR
      canvas.height = CANVAS_HEIGHT * DPR
      const ctx = canvas.getContext('2d')!
      ctx.scale(DPR, DPR)

      drawBackground(ctx)
      drawTopDecoration(ctx)
      drawTitle(ctx)
      drawRoomCard(ctx, room)
      drawInviteSection(ctx, room)
      drawTopicsSection(ctx, room)
      drawBottomSection(ctx)

      const dataUrl = canvas.toDataURL('image/png')
      posterDataUrl.value = dataUrl
      return dataUrl
    } finally {
      generating.value = false
    }
  }

  const download = (filename?: string) => {
    if (!posterDataUrl.value) return
    const link = document.createElement('a')
    link.download = filename || 'party-invite.png'
    link.href = posterDataUrl.value
    link.click()
  }

  return {
    posterDataUrl,
    generating,
    generate,
    download,
  }
}

function drawBackground(ctx: CanvasRenderingContext2D) {
  const gradient = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
  gradient.addColorStop(0, '#7C3AED')
  gradient.addColorStop(0.3, '#A855F7')
  gradient.addColorStop(0.6, '#EC4899')
  gradient.addColorStop(1, '#F97316')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

  ctx.globalAlpha = 0.08
  const decoEmojis = ['🎉', '🎊', '✨', '🌟', '💫', '🎈', '🎁', '🍻', '🥳', '🎒']
  ctx.font = '48px serif'
  for (let i = 0; i < 20; i++) {
    const x = Math.random() * CANVAS_WIDTH
    const y = Math.random() * CANVAS_HEIGHT
    const emoji = decoEmojis[Math.floor(Math.random() * decoEmojis.length)]
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate((Math.random() - 0.5) * 0.8)
    ctx.fillText(emoji, 0, 0)
    ctx.restore()
  }
  ctx.globalAlpha = 1
}

function drawTopDecoration(ctx: CanvasRenderingContext2D) {
  ctx.font = '80px serif'
  ctx.textAlign = 'center'
  ctx.fillText('🎒', CANVAS_WIDTH / 2 - 60, 130)
  ctx.fillText('🎉', CANVAS_WIDTH / 2 + 60, 130)
  ctx.font = '120px serif'
  ctx.fillText('🥳', CANVAS_WIDTH / 2, 200)
}

function drawTitle(ctx: CanvasRenderingContext2D) {
  ctx.textAlign = 'center'
  ctx.fillStyle = '#FFFFFF'
  ctx.font = 'bold 52px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.fillText('聚会话题袋', CANVAS_WIDTH / 2, 290)

  ctx.font = '30px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.85)'
  ctx.fillText('快来加入对话，一起翻牌聊天吧！', CANVAS_WIDTH / 2, 340)
}

function drawRoomCard(ctx: CanvasRenderingContext2D, room: Room) {
  const cardX = 60
  const cardY = 380
  const cardW = CANVAS_WIDTH - 120
  const cardH = 280

  drawRoundRect(ctx, cardX, cardY, cardW, cardH, 28)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)'
  ctx.fill()

  drawRoundRect(ctx, cardX, cardY, cardW, cardH, 28)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.textAlign = 'left'
  ctx.fillStyle = 'rgba(255,255,255,0.7)'
  ctx.font = '26px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.fillText('🎒 房间名称', cardX + 40, cardY + 55)

  ctx.fillStyle = '#FFFFFF'
  ctx.font = 'bold 48px -apple-system, BlinkMacSystemFont, sans-serif'
  const displayName = room.name.length > 12 ? room.name.slice(0, 12) + '…' : room.name
  ctx.fillText(displayName, cardX + 40, cardY + 115)

  ctx.fillStyle = 'rgba(255,255,255,0.7)'
  ctx.font = '26px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.fillText('👥 成员', cardX + 40, cardY + 185)
  ctx.fillStyle = '#FFFFFF'
  ctx.font = 'bold 40px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.fillText(`${room.members.length} 人`, cardX + 40, cardY + 240)

  ctx.fillStyle = 'rgba(255,255,255,0.7)'
  ctx.font = '26px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.fillText('💬 待聊话题', cardX + 320, cardY + 185)
  ctx.fillStyle = '#FFFFFF'
  ctx.font = 'bold 40px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.fillText(`${room.topics.length} 个`, cardX + 320, cardY + 240)
}

function drawInviteSection(ctx: CanvasRenderingContext2D, room: Room) {
  const sectionY = 710

  drawRoundRect(ctx, 60, sectionY, CANVAS_WIDTH - 120, 200, 28)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
  ctx.fill()

  ctx.textAlign = 'center'
  ctx.fillStyle = '#7C3AED'
  ctx.font = '28px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.fillText('🎫 邀请码', CANVAS_WIDTH / 2, sectionY + 55)

  ctx.fillStyle = '#1F2937'
  ctx.font = 'bold 64px monospace'
  ctx.letterSpacing = '12px'

  const code = room.code
  const codeHalf = code.length / 2
  const left = code.slice(0, codeHalf)
  const right = code.slice(codeHalf)
  ctx.fillText(`${left}  ${right}`, CANVAS_WIDTH / 2, sectionY + 135)

  ctx.fillStyle = '#9CA3AF'
  ctx.font = '22px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.fillText('输入邀请码即可加入房间', CANVAS_WIDTH / 2, sectionY + 175)
}

function drawTopicsSection(ctx: CanvasRenderingContext2D, room: Room) {
  const sectionY = 960
  const topicCount = Math.min(room.topics.length, 4)

  ctx.textAlign = 'left'
  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.font = 'bold 30px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.fillText('🔥 话题预告', 80, sectionY + 20)

  ctx.fillStyle = 'rgba(255,255,255,0.65)'
  ctx.font = '24px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.textAlign = 'right'
  if (room.topics.length > 4) {
    ctx.fillText(`还有 ${room.topics.length - 4} 个话题等你来翻`, CANVAS_WIDTH - 80, sectionY + 20)
  }
  ctx.textAlign = 'left'

  const topicEmojis: Record<string, string> = {
    trouble: '😤', music: '🎵', gossip: '☕',
    recommend: '💡', deep: '🤔', silly: '🤪'
  }

  for (let i = 0; i < topicCount; i++) {
    const topic = room.topics[i]
    const ty = sectionY + 60 + i * 65

    drawRoundRect(ctx, 80, ty, CANVAS_WIDTH - 160, 55, 14)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)'
    ctx.fill()

    ctx.fillStyle = '#FFFFFF'
    ctx.font = '28px -apple-system, BlinkMacSystemFont, sans-serif'
    const emoji = topicEmojis[topic.type] || '💬'
    const text = topic.content.length > 20
      ? topic.content.slice(0, 20) + '…'
      : topic.content
    ctx.fillText(`${emoji} ${text}`, 105, ty + 37)
  }

  if (topicCount === 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.6)'
    ctx.font = '26px -apple-system, BlinkMacSystemFont, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('还没有话题，快来添加吧！', CANVAS_WIDTH / 2, sectionY + 80)
    ctx.textAlign = 'left'
  }
}

function drawBottomSection(ctx: CanvasRenderingContext2D) {
  const bottomY = CANVAS_HEIGHT - 130

  ctx.textAlign = 'center'
  ctx.fillStyle = 'rgba(255,255,255,0.6)'
  ctx.font = '24px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.fillText('长按保存图片 · 分享给朋友一起玩', CANVAS_WIDTH / 2, bottomY)

  ctx.font = '20px -apple-system, BlinkMacSystemFont, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.4)'
  ctx.fillText('🎒 聚会话题袋', CANVAS_WIDTH / 2, bottomY + 40)
}
