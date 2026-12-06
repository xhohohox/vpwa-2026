import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * /join channelName [private] (use case 4), the name is one word like in the command.
 * It is a part of the address of the channel (#/channels/name), so only letters,
 * numbers, - and _ (a # or ? would break the address)
 */
export const joinValidator = vine.create({
  name: vine
    .string()
    .trim()
    .maxLength(50)
    .regex(/^[\p{L}\p{N}_-]+$/u),
  private: vine.boolean().optional(),
})
// https://vinejs.dev/docs/custom_error_messages
joinValidator.messagesProvider = new SimpleMessagesProvider({
  'name.regex': 'A channel name can have only letters, numbers, - and _',
})

/**
 * /invite, /revoke and /kick take a nickName
 */
export const nickNameValidator = vine.create({
  nickName: vine.string().trim(),
})

/**
 * A message from the command line (use case 3)
 */
export const messageValidator = vine.create({
  text: vine.string().trim().minLength(1).maxLength(2000),
})

export const typingValidator = vine.create({
  channel: vine.string(),
  draft: vine.string().maxLength(2000),
})
