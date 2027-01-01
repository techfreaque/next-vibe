export const translations = {
  unit: {
    answer: "Credits per answer",
    picture: "Credits per picture",
    clip: "Credits per track",
    video: "Credits per video",
    voice: "Credits for reading aloud",
    sound: "Credits for writing down speech",
  },
  example: {
    chat: "Your next message here",
    short: "A short question",
    long: "An answer in a long chat",
    tools: "A task with web search or files",
    fixed: "Any answer, short or long",
    fixedTools: "An answer with one web search",
    picture: "One picture",
    pictures: "Ten pictures",
    clip: "One track",
    clips: "Five tracks",
    seconds: "{{count}} seconds of video",
    message: "A short message",
    minuteSpeech: "One minute of speech",
    minuteSound: "One minute of sound",
    minutesSound: "Ten minutes of sound",
  },
  note: {
    answerCached:
      "Long chats cost more: the model reads everything again for each answer. What it has read before costs {{percent}} less.",
    answer:
      "Long chats cost more: the model reads everything again for each answer.",
    fixed:
      "The length does not matter. Each web search or file is one more step and costs the same again.",
    picture: "You pay per picture. The length of your text does not matter.",
    clip: "You pay per track. The length of your text does not matter.",
    video: "You pay per second. A higher resolution can cost more.",
    voice: "You pay per character that is read aloud.",
    sound: "You pay per second of sound.",
    soundVaries:
      "The final price can differ a little: we charge what the provider reports.",
    free: "This model is free. It costs no credits.",
    unknown: "We do not know the price of this model.",
  },
  rates: {
    title: "Per 1 million tokens (750,000 words)",
    reads: "Reading",
    cached: "Reading again",
    stores: "Storing to read again",
    writes: "Writing",
    draws: "Drawing",
    characters: "1,000 characters",
  },
  unknown: "Price unknown",
};
