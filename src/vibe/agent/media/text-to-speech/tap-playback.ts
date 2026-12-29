import { base64MediaHeader } from "next-vibe/core/utils/base64-media-header";

import { playMedia } from "./audio-diagnostics";

type Started = { durationSeconds: number } | { refused: string };

/**
 * A playback that starts silent inside a tap and stays running, so a sound
 * that is ready later goes into it without a second play(). Firefox can be set
 * to count a tap for five seconds only: it then refuses play() even on an
 * element the tap has played (prod u_OJr6vLYTLXDSyZ).
 */
export class TapPlayback {
  private readonly output = new Audio();
  private readonly target: MediaStreamAudioDestinationNode;
  private clip: AudioBufferSourceNode | null = null;
  private refused: string | null = null;
  private closed = false;

  private constructor(private readonly context: AudioContext) {
    this.target = context.createMediaStreamDestination();
    this.output.srcObject = this.target.stream;
    const refuse = (error: Error): void => {
      this.refused = error.name;
    };
    void context.resume().catch(refuse);
    void playMedia(this.output).catch(refuse);
  }

  /** Call it from the tap handler itself. Null: this browser cannot do it. */
  static open(): TapPlayback | null {
    return typeof AudioContext === "undefined"
      ? null
      : new TapPlayback(new AudioContext());
  }

  async play(dataUri: string, onEnded: () => void): Promise<Started> {
    const header = base64MediaHeader(dataUri);
    if (!header) {
      return { refused: "not-inline-audio" };
    }
    try {
      const bytes = Uint8Array.from(
        atob(dataUri.slice(header.payloadOffset)),
        (char) => char.charCodeAt(0),
      );
      const buffer = await this.context.decodeAudioData(bytes.buffer);
      if (this.closed) {
        return { refused: "closed" };
      }
      if (this.refused !== null || this.context.state !== "running") {
        return { refused: this.refused ?? this.context.state };
      }
      const clip = this.context.createBufferSource();
      clip.buffer = buffer;
      clip.connect(this.target);
      clip.addEventListener("ended", () => {
        if (this.clip === clip) {
          this.clip = null;
          onEnded();
        }
      });
      this.clip = clip;
      clip.start();
      return { durationSeconds: buffer.duration };
    } catch (error) {
      return { refused: error instanceof Error ? error.name : "unknown" };
    }
  }

  close(): void {
    if (this.closed) {
      return;
    }
    this.closed = true;
    this.clip = null;
    this.output.pause();
    this.output.srcObject = null;
    void this.context.close();
  }
}
