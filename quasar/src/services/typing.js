// Who is typing in my channels and their unsent text (use case 11). It comes
// over the websocket (services/socket.js), TypingIndicator.vue shows it.
import { currentUser, typing } from '@/data/mock.js'

// A typist sends a waiting draft again every 2 s (MainLayout.vue), so only
// a closed window or a lost connection goes silent and disappears
const TYPING_TIMEOUT = 5000

function removeTypist(typist) {
  clearTimeout(typist.timer)
  const index = typing.indexOf(typist)
  if (index !== -1) typing.splice(index, 1)
}

export function receiveTyping({ channel, nickName, draft }) {
  // an offline user receives nothing (use case 9)
  if (currentUser.status === 'offline') return

  let typist = typing.find(
    other => other.channel === channel && other.nickName === nickName
  )

  // an empty draft: the message was sent or deleted
  if (!draft) {
    if (typist) removeTypist(typist)
    return
  }

  if (!typist) {
    typing.push({ channel, nickName, draft })
    typist = typing.at(-1) // reactive version of the pushed object
  }
  // every change of the text is visible
  typist.draft = draft
  clearTimeout(typist.timer)
  typist.timer = setTimeout(() => removeTypist(typist), TYPING_TIMEOUT)
}
