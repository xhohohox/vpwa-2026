import socket from '@rlanz/socket/services/main'
import type User from '#models/user'

// channels, members or statuses changed, every client loads its lists again
export function pushRefresh() {
  socket.to('updates').emit('refresh', {})
}

// a new message for a member of its channel
export function pushMessage(user: User, message: unknown) {
  socket.to(`users/${user.id}`).emit('message', message)
}

// another member of a channel of the user is typing (use case 11)
export function pushTyping(
  user: User,
  typing: { channel: string; nickName: string; draft: string }
) {
  socket.to(`users/${user.id}`).emit('typing', typing)
}

// a user changed status, people who share a channel with them should see it live
export function pushStatus(user: User, status: { nickName: string; status: string }) {
  socket.to(`users/${user.id}`).emit('status', status)
}
