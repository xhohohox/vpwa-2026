// Helpers for the channel components, the rules of the commands are checked on the server 
import { currentUser, channels } from '@/data/mock.js'

// The assignment: when at least 3 members kick a user from a public channel,
// the user gets a permanent ban (use case 4)
export function kickVotesRequired() {
  return 3
}

// The address of a channel in the app. The name is encoded, so a character
// like # or ? in an older channel name cannot break the address.
export const channelRoute = name => `/channels/${encodeURIComponent(name)}`

// Where to go when the open channel disappeared (closed or left)
export function nextChannelPath() {
  const next = channels.find(channel =>
    channel.members.includes(currentUser.nickName)
  )
  return next ? channelRoute(next.name) : '/'
}