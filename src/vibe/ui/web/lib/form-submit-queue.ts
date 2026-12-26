/**
 * Holds a form submit made before React owns the form.
 *
 * Until hydration a submit is the browser's own: it navigates away with the
 * fields, and hydration resets typed text to the server's value. The head
 * script keeps such a submit together with what was typed; the form replays
 * both once it is interactive (`claimForm`).
 *
 * If one of our scripts fails to load, the form may never become interactive.
 * Held submits are then sent natively (`method="post"`, so no field reaches a
 * URL) and the server explains that nothing was sent
 * (platforms/web/middleware/native-form.ts).
 */

/** Marks a form the script holds submits for. */
export const QUEUE_SUBMIT_ATTRIBUTE = "data-queue-submit";

interface TypedField {
  name: string;
  type: string;
  value: string;
  checked: boolean;
}

interface QueuedSubmit {
  submitter: HTMLElement | null;
  fields: TypedField[];
}

interface FormSubmitQueue {
  live: WeakSet<HTMLFormElement>;
  queued: Map<HTMLFormElement, QueuedSubmit>;
}

declare global {
  interface Window {
    __vibeFormQueue?: FormSubmitQueue;
  }
}

export const FORM_SUBMIT_QUEUE_SCRIPT = `(function(w,d){if(w.__vibeFormQueue)return;
var live=new WeakSet(),queued=new Map(),broken=false;w.__vibeFormQueue={live:live,queued:queued};
d.addEventListener("submit",function(e){var f=e.target;
if(broken||!f||!f.hasAttribute||!f.hasAttribute(${JSON.stringify(QUEUE_SUBMIT_ATTRIBUTE)})||live.has(f))return;
e.preventDefault();e.stopImmediatePropagation();
var fields=[];for(var i=0;i<f.elements.length;i++){var c=f.elements[i];
if(c.name&&!/^(?:button|submit|reset|image|file|hidden|fieldset)$/.test(c.type))fields.push({name:c.name,type:c.type,value:c.value,checked:!!c.checked});}
queued.set(f,{submitter:e.submitter||null,fields:fields});},true);
d.addEventListener("error",function(e){var s=e.target;
if(!s||s.localName!=="script"||!s.src||s.src.indexOf(w.location.origin+"/")!==0)return;
broken=true;var held=Array.from(queued.keys());queued.clear();
held.forEach(function(f){w.HTMLFormElement.prototype.submit.call(f);});},true);
})(window,document);`;

/** Set a field the way typing does, so controlled inputs take the value. */
function restoreField(control: Element, field: TypedField): void {
  const view = control.ownerDocument.defaultView;
  if (!view) {
    return;
  }
  if (
    control instanceof view.HTMLInputElement &&
    (field.type === "checkbox" || field.type === "radio")
  ) {
    if (control.checked !== field.checked) {
      control.click();
    }
    return;
  }
  const prototype =
    control instanceof view.HTMLInputElement
      ? view.HTMLInputElement.prototype
      : control instanceof view.HTMLTextAreaElement
        ? view.HTMLTextAreaElement.prototype
        : control instanceof view.HTMLSelectElement
          ? view.HTMLSelectElement.prototype
          : null;
  if (!prototype || Reflect.get(control, "value") === field.value) {
    return;
  }
  // The prototype setter bypasses React's value tracker, which would
  // otherwise swallow the event as "nothing changed".
  Object.getOwnPropertyDescriptor(prototype, "value")?.set?.call(
    control,
    field.value,
  );
  control.dispatchEvent(
    new view.Event(
      control instanceof view.HTMLSelectElement ? "change" : "input",
      { bubbles: true },
    ),
  );
}

/** The form handles its submits from now on; a held one is replayed. */
export function claimForm(form: HTMLFormElement): void {
  const queue = window.__vibeFormQueue;
  if (!queue) {
    return;
  }
  queue.live.add(form);
  const held = queue.queued.get(form);
  if (!held) {
    return;
  }
  queue.queued.delete(form);
  // Outside the claiming effect, so each restored field is committed before
  // the submit reads it.
  queueMicrotask(() => {
    const controls = [...form.elements];
    for (const field of held.fields) {
      const control = controls.find(
        (element) =>
          element.getAttribute("name") === field.name &&
          (field.type !== "radio" ||
            element.getAttribute("value") === field.value),
      );
      if (control) {
        restoreField(control, field);
      }
    }
    const { submitter } = held;
    form.requestSubmit(
      submitter?.isConnected && submitter.closest("form") === form
        ? submitter
        : undefined,
    );
  });
}
