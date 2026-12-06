import { BaseChannel, SocketResponseError } from '@rlanz/socket'
import { onMessage } from '@rlanz/socket/decorators'
import type { AuthenticatedSocket, MiddlewareContext } from '@rlanz/socket/types'
import Channel from '#models/channel'
import type User from '#models/user'
import { pushTyping } from '#services/push'
import { typingValidator } from '#validators/channel'

// only the user can listen to their own channel
async function ownChannelOnly(ctx: MiddlewareContext<User>, next: () => Promise<void>) {
  if (ctx.params.id !== String(ctx.socket.getUserOrFail().id)) {
    throw new SocketResponseError('This is not your channel')
  }
  await next()
}

export default class UserChannel extends BaseChannel<User> {
  static pattern = 'users/:id'
  static middlewares = [ownChannelOnly]

  // the unsent text from the command line goes to the other members of the channel (use case 11), an empty draft means the user stopped typing
  @onMessage('typing')
  async typing(socket: AuthenticatedSocket<User>, data: unknown) {
    const [error, typing] = await typingValidator.tryValidate(data)
    if (error) return

    const channel = await Channel.findBy('name', typing.channel)
    if (!channel) return
    const members = await channel.related('users').query().wherePivot('status', 'member')

    // the nickName comes from the token, not from the client, and only a member
    // who is not offline is seen typing
    const user = socket.getUserOrFail()
    const me = members.find((member) => member.id === user.id)
    if (!me || me.status === 'offline') return

    for (const member of members) {
      if (member.id !== me.id && member.status !== 'offline') {
        pushTyping(member, { channel: channel.name, nickName: me.nickName, draft: typing.draft })
      }
    }
  }
}
