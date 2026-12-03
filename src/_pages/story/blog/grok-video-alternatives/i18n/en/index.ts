export const translations = {
  meta: {
    title: "Grok Imagine Alternatives for Video | {{appName}}",
    description:
      "Grok Imagine video vs Wan 3.0, Seedance, Hailuo and Veo: who takes first and last frames, references, long takes or edits. Plus: is Wan 3.0 uncensored?",
    category: "Media Guide",
    imageAlt:
      "Grok Imagine video next to the alternatives, compared by control",
    keywords:
      "Grok alternative for video, Grok Imagine alternative, Grok Imagine video alternative, Grok video alternative, Wan 3.0 uncensored, Wan 3 uncensored, first and last frame AI video, AI video reference image, Seedance vs Grok, {{appName}}",
  },
  hero: {
    backToBlog: "Back to Blog",
    category: "Media Guide",
    readTime: "9 min read",
    title:
      "Grok Imagine alternatives for video: which model gives you which control",
    subtitle:
      "What Grok Imagine video does on xAI, what it does here, and {{count}} alternatives sorted by the control you actually need.",
  },
  intro: {
    lead: "Looking for a Grok alternative for video usually means one missing control: pinning the last frame, a longer take, a reference that keeps a face, or editing a clip you already have. Grok Imagine has some of these on xAI's own API. This guide shows which other video models have them, and which of them run on {{appName}} today.",
    p2: "First: what Grok Imagine video offers, per xAI's docs. Then a live table of {{grokName}} and {{count}} alternatives from our registry, the controls compared one by one, an example input, and a straight answer to the most searched question: is Wan 3.0 uncensored?",
  },
  grok: {
    title: "What Grok Imagine video does on xAI",
    intro: "From xAI's API docs. Not everything here runs on every host.",
    modes:
      "Text to video, image to video (the image becomes the first frame), and reference to video: up to 14 reference images on grok-imagine-video-1.5, up to 7 on the classic model.",
    frames:
      "On the 1.5 models: a last frame, first plus last frame, and up to 4 keyframes at set timestamps. The classic model rejects last frames and keyframes.",
    reference:
      "Reference audio: up to 3 preset voices. Your own audio is limited to trusted partners.",
    edit: "Editing and extension run on the classic grok-imagine-video. Edits take clips up to 8.7 seconds and return up to 720p. Extensions add 2 to 10 seconds.",
    specs:
      "Clips of 1 to 15 seconds, 480p to 1080p, 9 aspect ratios, an audio track by default. No camera or motion parameter: motion comes from the prompt.",
    hereFirstOnly:
      "On {{appName}}, {{grokName}} runs through a route that takes a first frame only, up to {{grokMax}} seconds. Last frames, keyframes, multi-image references, editing and extension are xAI API features we do not pass for Grok. The alternatives below cover bookend frames, long takes and editing on the same balance.",
    hereBookends:
      "On {{appName}}, {{grokName}} takes a first and a last frame, up to {{grokMax}} seconds. Keyframes, multi-image references, editing and extension are xAI API features we do not pass for Grok.",
  },
  table: {
    title: "Grok Imagine and {{count}} alternatives on one page",
    intro:
      "Live from our video registry. Click a name for the full model page.",
    colModel: "Model",
    colFirst: "First frame",
    colLast: "Last frame",
    colFootage: "Edits footage",
    colAudio: "Native audio",
    colMax: "Longest clip",
    colPrice: "One clip",
    yes: "Yes",
    no: "No",
    seconds: "{{seconds}} s",
    clip: "{{price}} ({{seconds}} s)",
    footnote:
      "Frame, footage and audio columns show what our routes pass today, not every feature a lab offers. One clip is the default length a request runs at, our markup included. Longest clip is the most one request can get.",
  },
  controls: {
    title: "Pick by the control you need",
    intro: "Six controls people miss in Grok. Who has each one.",
    bookendsTitle: "Start and end frame",
    bookends:
      "Here, {{bookendNames}} take both a first and a last frame. You pin where the shot starts and ends, the model fills the motion between. Grok Imagine 1.5 does this on xAI's API, not on our route.",
    longTitle: "Long single takes",
    long: "The longest single clip here: {{longestName}}, up to {{longestSeconds}} seconds. Long-take models in this list: {{longNames}}. Grok Imagine stops at 15 seconds.",
    referenceTitle: "References for faces, style and voice",
    reference:
      "What the labs document: Grok Imagine 1.5 takes up to 14 reference images. Alibaba lists multiple reference images, videos and audio for Wan 3.0. MiniMax's H3 API takes up to 9 reference images, 3 reference videos and 3 reference audio clips, but not together with image-to-video. ByteDance says Seedance 2.0 uses images, audio and video as references.",
    referenceHere:
      "Here, the video generator accepts reference files: an image, a clip or audio. On routes served through OpenRouter we pass them as reference input, and the model decides how to use them. We do not list per-model reference support yet, so test with a short, cheap clip first. If you also set a first or last frame, the frames win and the job runs as image to video.",
    motionTitle: "Camera and motion",
    motion:
      "None of the APIs we read has a camera-path parameter. Motion comes from the prompt: name the move, the speed and the direction. ByteDance says Seedance 2.0 can take camera movement from a reference video.",
    editTitle: "Change a clip you already have",
    edit: "{{editNames}} take existing footage as input. Use them to change a clip instead of generating a new one.",
    audioTitle: "Sound in the same pass",
    audio:
      "{{audioNames}} can return sound with the video. Grok Imagine adds an audio track by default on xAI.",
  },
  example: {
    title: "Example: a bookend shot",
    intro: "A job that needs both frames pinned, written as an input.",
    filename: "bookend-shot.txt",
    prompt:
      "First frame: photo of an empty harbour at dawn (your upload)\nLast frame: the same harbour with a red fishing boat at the pier (your upload)\nPrompt: Slow push-in from the end of the pier. A red fishing boat enters from the left and ties up. Gulls, light wind, calm water. No people on screen.\nLength: 8 seconds. Aspect ratio: 16:9.",
    step1:
      "Open the video generator and pick a model with Yes in both frame columns.",
    step2: "Upload both photos as first and last frame, paste the prompt.",
    step3:
      "Draft at the shortest length on the cheapest fitting model, then render the keeper.",
    illustrative:
      "This is an example input we wrote. We show no generated clip here: results vary by model and run.",
  },
  wan: {
    title: "Is Wan 3.0 uncensored?",
    intro: "No. Here is why, in three facts.",
    weights:
      "Wan 3.0 is API only. Alibaba serves it in Model Studio as wan3.0-video and wan3.0-video-prime: 2 to 30 seconds, up to 1080p, with audio.",
    open: "There are no Wan 3.0 weights to download. Alibaba's Wan-Video GitHub has no Wan 3.0 repository on {{date}}. The newest open-weight Wan generation model there is Wan 2.2, under Apache 2.0.",
    here: "Wan 3.0 runs here through a hosted route, up to {{wanMax}} seconds, with first and last frame and audio. Like every video model here, it sits behind its provider's moderation.",
    callout:
      "Uncensored on {{appName}} means chat and image models. Video runs on mainstream models with their providers' filters, Wan 3.0 included. Only open weights on your own hardware run without a host's moderation.",
  },
  limits: {
    title: "Limits, stated plainly",
    intro: "Know these before you spend credits.",
    filters:
      "Every video model here comes from a mainstream lab and runs behind its provider's moderation. Explicit sexual content, real public figures, minors and gore can be refused upstream. A failed job costs nothing.",
    reference:
      "Reference files must be reachable for the provider. A link to a web page or a blocked host fails.",
    time: "A clip takes about a minute to several minutes.",
    changes:
      "Video APIs change fast. The lab features above were read on {{date}}. Check the lab's docs before you build on one.",
  },
  faq: {
    title: "FAQ",
    best: {
      q: "What is the best Grok alternative for video?",
      a: "The one with the control you miss. Start and end frame: {{bookendNames}}. Long takes: {{longestName}}, up to {{longestSeconds}} seconds. Editing existing clips: {{editNames}}. All run on one {{appName}} balance.",
    },
    bookends: {
      q: "Is there a Grok Imagine alternative with first and last frame?",
      a: "Yes. Here, {{bookendNames}} take both. Grok Imagine 1.5 supports it on xAI's own API.",
    },
    here: {
      q: "Can I use Grok Imagine video on {{appName}}?",
      a: "Yes. {{grokName}} runs here, up to {{grokMax}} seconds, with an image as first frame. Keyframes, multi-image references, editing and extension are xAI API features we do not pass for Grok.",
    },
    wan: {
      q: "Is Wan 3.0 uncensored?",
      a: "No. Wan 3.0 is a hosted API model from Alibaba with no public weights. Every host runs it behind moderation, us included. Uncensored on {{appName}} means chat and image models.",
    },
    local: {
      q: "Can I run Wan 3.0 locally?",
      a: "Not on {{date}}: Alibaba's Wan-Video GitHub has no Wan 3.0 weights. The newest open-weight Wan generation model there is Wan 2.2, under Apache 2.0.",
    },
    reference: {
      q: "Which video model takes a reference video?",
      a: "On the lab APIs: Wan 3.0 and MiniMax's H3 accept reference videos, and ByteDance says Seedance 2.0 takes camera movement from one. Here, reference clips pass through on OpenRouter routes. Test with a short clip, since we do not list per-model support yet.",
    },
    compareLink: "Every AI video generator here, compared",
    grokChatLink: "Grok alternatives for chat",
    imageLink: "Uncensored AI image generator: live models and prices",
  },
  sources: {
    title: "Sources",
    intro:
      "External facts on this page, read on {{date}}. Frame support, clip lengths and prices come from our video registry.",
    xaiGeneration:
      "xAI docs, video generation: models, 1 to 15 seconds, resolutions, aspect ratios, last frame and keyframes on 1.5, audio by default, editing and extension.",
    xaiReference:
      "xAI docs, reference to video: up to 14 reference images on 1.5, 7 on classic, preset reference voices.",
    wanDocs:
      "Alibaba Cloud Model Studio, video generation: wan3.0-video and wan3.0-video-prime, first and last frame, references, 2 to 30 seconds, audio.",
    wanGithub:
      "Wan-Video on GitHub: open repositories up to Wan 2.2 (Apache 2.0), no Wan 3.0.",
    minimax:
      "MiniMax API docs, video generation V2: first and last frame, up to 9 reference images, 3 reference videos, 3 reference audio clips.",
    seedance:
      "ByteDance Seed, Seedance 2.0: image, audio and video references for performance, lighting, shadow and camera movement.",
    openrouter:
      "OpenRouter docs, video generation: frame images and reference inputs, frames take precedence.",
    own: "Our side: the video model registry and the generator's route and billing math, read live when this page renders.",
  },
  cta: {
    title: "Pick the control. Make the shot.",
    subtitle:
      "Every model in the table runs on one balance in the video generator. Draft cheap, render the keeper.",
    create: "Open the video generator",
    models: "Compare all models",
  },
};
