// One websocket connection to the server. The server pushes news over it
// (backend/app/services/push.ts) and I send what I am typing, all other
// requests go over HTTP (services/api.js).
// https://github.com/RomainLanz/socket
import { reactive } from 'vue'
import { Socket } from '@rlanz/socket/client'
import { SERVER_URL, getToken } from '@/services/api.js'
import { loadChannels, receiveStatus } from '@/services/channels.js'
import { receiveMessage } from '@/services/messages.js'
import { receiveTyping } from '@/services/typing.js'
import { currentUser } from '@/data/mock.js'

let socket = null
// my own channel users/<id>, only I can listen to it
let mine = null

export const connection = reactive({ count: 0 })

function refresh() {
  if (currentUser.status !== 'offline') loadChannels().catch(() => {})
}

export async function connectSocket() {
  disconnectSocket()

  const token = encodeURIComponent(getToken())
  socket = new Socket({ url: `${SERVER_URL}?token=${token}` })

  socket.onStateChange(state => {
    if (state !== 'connected') return
    connection.count++
    if (connection.count > 1) refresh()
  })

  mine = socket.channel(`users/${currentUser.id}`)
  mine.listen('message', receiveMessage)
  mine.listen('typing', receiveTyping)
  mine.listen('status', receiveStatus)

  const updates = socket.channel('updates')
  updates.listen('refresh', refresh)

  await socket.connect()
  await Promise.all([mine.subscribe(), updates.subscribe()])
}

// The server passes my unsent text to the other members of the channel
// (use case 11), an empty draft means I stopped typing
export function sendTyping(channel, draft) {
  if (mine?.active) mine.send('typing', { channel, draft })
}

export function disconnectSocket() {
  socket?.disconnect()
  socket = null
  mine = null
}
