import UserTransformer from '#transformers/user_transformer'
import { settingsValidator } from '#validators/user'
import { pushStatus } from '#services/push'
import type { HttpContext } from '@adonisjs/core/http'

export default class ProfileController {
  async show({ auth, serialize }: HttpContext) {
    return serialize(UserTransformer.transform(auth.getUserOrFail()))
  }

  async update({ auth, request, serialize }: HttpContext) {
    const user = auth.getUserOrFail()
    const settings = await request.validateUsing(settingsValidator)
    const statusChanged = settings.status !== undefined && settings.status !== user.status

    user.merge(settings)
    await user.save()

    if (statusChanged) {
      await user.load('channels', (query) => query.wherePivot('status', 'member').preload('users', (usersQuery) => {
        usersQuery.wherePivot('status', 'member')
      }))

      const seen = new Set<number>()
      const payload = { nickName: user.nickName, status: user.status }

      for (const channel of user.channels) {
        for (const member of channel.users) {
          if (member.id === user.id || seen.has(member.id)) continue
          seen.add(member.id)
          pushStatus(member, payload)
        }
      }
    }

    return serialize(UserTransformer.transform(user))
  }
}
