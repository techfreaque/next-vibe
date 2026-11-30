// Minimal typing for the jsdom surface used by DOM hook tests
// (jsdom ships without types and @types/jsdom is not installed).
declare module "jsdom" {
  export class JSDOM {
    constructor(html?: string);
    readonly window: Window & typeof globalThis;
  }
}
