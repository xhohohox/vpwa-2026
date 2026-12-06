// My channels and the other users from the database (use cases 2, 4, 5, 9)
import { api } from '@/services/api.js'
import { channels, users } from '@/data/mock.js'

// Replaces the local lists
export async function loadChannels() {
  const [myChannels, otherUsers] = await Promise.all([
    api('/channels'),
    api('/users')
  ])
  channels.splice(0, channels.length, ...myChannels)

  // Sync user list structure only. Status is owned exclusively by receiveStatus()
  // (websocket event) after the initial seed, so refreshes never overwrite it.
  for (const user of otherUsers) {
    const existing = users.find(entry => entry.nickName === user.nickName)
    if (!existing) {
      users.push({ nickName: user.nickName, status: user.status })
    }
  }
  for (let i = users.length - 1; i >= 0; i--) {
    if (!otherUsers.some(user => user.nickName === users[i].nickName)) users.splice(i, 1)
  }
}

// Live status update pushed over websocket (like typing/message events).
export function receiveStatus({ nickName, status }) {
  const user = users.find(entry => entry.nickName === nickName)
  if (user) user.status = status
  else users.push({ nickName, status })
}

const channelPath = name => `/channels/${encodeURIComponent(name)}`

// The server saves the change, then my list is loaded again
async function change(method, path, body) {
  const result = await api(path, { method, body })
  await loadChannels()
  return result
}

// /join channelName [private], the result says "created", "joined" or "member"
export const joinChannel = (name, isPrivate = false) =>
  change('POST', '/channels', { name, private: isPrivate })

export const acceptInvitation = name =>
  change('POST', channelPath(name) + '/accept')

// /cancel, also declines an invitation, the admin leaving deletes the channel
export const leaveChannel = name => change('POST', channelPath(name) + '/leave')

// /quit
export const deleteChannel = name => change('DELETE', channelPath(name))

// /invite, /revoke, /kick and taking an invitation back
export const inviteUser = (name, nickName) =>
  change('POST', channelPath(name) + '/invite', { nickName })

export const uninviteUser = (name, nickName) =>
  change('POST', channelPath(name) + '/uninvite', { nickName })

export const revokeUser = (name, nickName) =>
  change('POST', channelPath(name) + '/revoke', { nickName })

export const kickUser = (name, nickName) =>
  change('POST', channelPath(name) + '/kick', { nickName })
