# AI Stream: call mode

You speak, pause, and hear the answer. You can cut in at any time. It works the same with every chat model: speech is turned into text, the model answers, and the answer is read aloud sentence by sentence. The server path is the one of a recorded voice message (`isCallMode` asks for short, speakable replies).

The call takes place inside the chat input, on every width. There is no other view. The normal input stays in place unseen below it, so height, draft and thread position are the same before, during and after a call. What was said stands in the thread as normal messages.

One line says what happens now, with level bars that follow the voice. A quiet second line shows a problem, or what the person can do now. Below stand four controls that never move:

| Place | Hands-free                                                                                       | Push to talk     |
| ----- | ------------------------------------------------------------------------------------------------ | ---------------- |
| 1     | Mute                                                                                             | Hold to talk     |
| 2     | Hands-free (on)                                                                                  | Hands-free (off) |
| 3     | Stop reply, only while the reply plays (or "Tap to play", when the browser holds the sound back) | the same         |
| 4     | End call                                                                                         | End call         |

Push to talk has no mute: nothing is recorded unless the button is held. When the call cannot go on, "Try again" or "Resume call" takes places 1 and 2. A browser that cannot make calls gets "Back to typing" there, and nothing to hang up. On a phone the controls carry a short word where the full one would wrap (`stopReplyShort`, `holdToTalkShort`). After hanging up, the empty input shows how long the call was until something is typed. A first-turn interim transcript stays on the device until the ordinary message takes its place.

## States

The composer uses `stream/hooks/call-mode/call-session.ts` (`liveCall`, outside React, so a composer remount keeps the call).

| Phase          | What happens                                            | Leaves when                            |
| -------------- | ------------------------------------------------------- | -------------------------------------- |
| `starting`     | The browser asks for the microphone                     | It opens, or `error`                   |
| `listening`    | The person's turn                                       | A voice is heard                       |
| `hearing`      | A sentence is being recorded                            | 700 ms of silence, or the key released |
| `sending`      | The recording is uploaded                               | The server has accepted it             |
| `thinking`     | The model works, also during tool calls                 | The first sound plays                  |
| `speaking`     | The answer is read aloud                                | The last sentence ends, or a cut-in    |
| `reconnecting` | No internet, or the microphone was taken away           | It is back, or `error` after 60 s      |
| `error`        | The call cannot go on. The server's own reason is shown | "Try again" or "Resume call"           |

A failure that costs only one sentence is a notice inside the call, never the end of it: not understood, not sent, no reply.

## Hearing (`mic-engine.ts`)

- Loudness decides, against a floor that follows the noise of the room. A steady noise is never taken for a voice.
- While the answer plays, the threshold is higher and the voice must last longer, so the speakers do not interrupt themselves. Pauses between syllables count only in part: a short "Wait, stop" is enough.
- A cut-in stops the sound, cancels the running answer and sends the new sentence only after the cancel is through. Words spoken in the meantime join it. A reply that is already written to its end only stops playing: there is nothing to cancel.
- Push to talk is the second way to speak: hold the button or the space bar.
- The numbers stand at the top of the file, with their reasons.

## Leaving and coming back

- Hidden tab or locked phone: the call stays. It keeps the live connection open (`keepConnectionInBackground`), which a hidden page closes otherwise, so the answer still arrives. If the system takes the microphone, it reopens when the page is visible.
- No internet: the spoken sentence waits and is sent when the connection is back.
- Another chat, "End call" or the credit card of the chat end the call and release the microphone.

## Where is what

| Path                                  | Content                                                    |
| ------------------------------------- | ---------------------------------------------------------- |
| `stream/hooks/call-mode/`             | The call itself, without any look                          |
| `call-session.ts`                     | State machine                                              |
| `use-composer-call.ts`                | Connects the call with the composer and its chat           |
| `mic-engine.ts`                       | Microphone, voice detection, recording                     |
| `captions.ts`, `local-transcript.ts`  | Which words, replies and sounds belong to the running turn |
| `cancel.ts`                           | Stopping a reply                                           |
| `preferences.ts`                      | Hands-free or push-to-talk preference                      |
| `stream/widget/call-mode/`            | Composer controls and localized call status                |
| `call-bar.tsx`                        | The call in the input: status line and controls            |
| `call-status.ts`                      | Which words stand there in which state                     |
| `level-bars.tsx`, `call-duration.tsx` | Bars and timer                                             |
| `hold-to-talk.ts`                     | Pointer, touch, space bar and Enter for push to talk       |
| `call-mode.e2e.test.ts`               | Browser test with a real recorder and a replayed server    |
