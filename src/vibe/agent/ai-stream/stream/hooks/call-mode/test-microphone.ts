/** Fake browser audio for the call tests: the test decides what is heard. */

export class TestTrack extends EventTarget {
  enabled = true;
  readyState = "live";

  stop(): void {
    this.readyState = "ended";
  }
}

export class TestAudioNode extends EventTarget {
  gain = { value: 1 };

  connected = false;

  connect(): void {
    this.connected = true;
  }
  disconnect(): void {
    this.connected = false;
  }
}

export class TestContext extends EventTarget {
  static instances: TestContext[] = [];
  state = "running";
  processor = new TestAudioNode();
  destination = new TestAudioNode();
  constructor() {
    super();
    TestContext.instances.push(this);
  }
  createMediaStreamSource(): TestAudioNode {
    return new TestAudioNode();
  }
  createScriptProcessor(): TestAudioNode {
    return this.processor;
  }
  createGain(): TestAudioNode {
    return new TestAudioNode();
  }
  close(): Promise<void> {
    this.state = "closed";
    return Promise.resolve();
  }
}

export class TestRecorder extends EventTarget {
  static instances: TestRecorder[] = [];
  state = "inactive";
  mimeType = "audio/webm";
  ondataavailable: ((event: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;

  constructor() {
    super();
    TestRecorder.instances.push(this);
  }
  static isTypeSupported(mime: string): boolean {
    return mime.includes("webm");
  }
  start(): void {
    this.state = "recording";
  }
  stop(): void {
    this.state = "inactive";
  }
  finish(bytes: number): void {
    this.ondataavailable?.({ data: new Blob([new Uint8Array(bytes)]) });
    this.onstop?.();
  }
}

/** Replace a browser global and get a function that puts it back. */
export function installGlobal(
  target: typeof globalThis | Navigator | Performance,
  key: string,
  descriptor: PropertyDescriptor,
): () => void {
  const original = Object.getOwnPropertyDescriptor(target, key);
  Object.defineProperty(target, key, { configurable: true, ...descriptor });
  return (): void => {
    if (original) {
      Object.defineProperty(target, key, original);
    } else {
      Reflect.deleteProperty(target, key);
    }
  };
}

/** Feed the open microphone `count` frames of 20 ms at one loudness. */
export function playFrames(
  rms: number,
  count: number,
  onFrame: () => void,
): void {
  const data = new Float32Array(1024).fill(rms);
  const inputBuffer = {
    sampleRate: 51200,
    getChannelData: (): Float32Array => data,
  };
  for (let i = 0; i < count; i++) {
    onFrame();
    TestContext.instances
      .at(-1)
      ?.processor.dispatchEvent(
        Object.assign(new Event("audioprocess"), { inputBuffer }),
      );
  }
}
