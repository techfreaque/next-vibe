/**
 * Holds submits and text edits made before React owns the controls.
 *
 * Until hydration a submit is the browser's own: it navigates away with the
 * fields, and hydration resets typed text to the server's value. The head
 * script keeps such a submit together with what was typed; the form replays
 * both once it is interactive (`claimForm`).
 *
 * Only what the person changed is kept. A control still at its server-rendered
 * default says nothing about their choice (a styled select renders an empty
 * native one until hydration), so replaying it would erase the form's default.
 *
 * If one of our scripts fails to load, the form may never become interactive.
 * Held submits are then sent natively (`method="post"`, so no field reaches a
 * URL) and the server explains that nothing was sent
 * (platforms/web/middleware/native-form.ts).
 */

/** Marks a form the script holds submits for. */
export const QUEUE_SUBMIT_ATTRIBUTE = "data-queue-submit";

type TextControl = HTMLInputElement | HTMLTextAreaElement;
type FormControl = TextControl | HTMLSelectElement;

interface TypedField {
  control: FormControl;
  /** Position among the controls of the same name, should React replace it. */
  index: number;
  value: string;
  checked: boolean;
  /** Selected options of a select, in document order. */
  selected: string[];
}

interface QueuedSubmit {
  submitter: HTMLElement | null;
  fields: TypedField[];
}

interface FormSubmitQueue {
  live: WeakSet<HTMLFormElement>;
  queued: Map<HTMLFormElement, QueuedSubmit>;
  /** null means the mounted control now handles its own changes. */
  earlyText: WeakMap<TextControl, string | null>;
}

declare global {
  interface Window {
    __vibeFormQueue?: FormSubmitQueue;
  }
}

export const FORM_SUBMIT_QUEUE_SCRIPT = `(function(w,d){if(w.__vibeFormQueue)return;
var live=new WeakSet(),queued=new Map(),earlyText=new WeakMap(),broken=false;
w.__vibeFormQueue={live:live,queued:queued,earlyText:earlyText};
function rememberText(e){var c=e.target;
if(!c||earlyText.get(c)===null||!(c.localName==="textarea"||c.localName==="input"&&
!/^(?:button|submit|reset|image|file|hidden|checkbox|radio)$/.test(c.type)))return;
if(changed(c))earlyText.set(c,c.value);else earlyText.delete(c);}
d.addEventListener("input",rememberText,true);
d.addEventListener("change",rememberText,true);
d.addEventListener("submit",function(e){var f=e.target;
if(broken||!f||!f.hasAttribute||!f.hasAttribute(${JSON.stringify(QUEUE_SUBMIT_ATTRIBUTE)})||live.has(f))return;
e.preventDefault();e.stopImmediatePropagation();
queued.set(f,{submitter:e.submitter||null,fields:Array.from(f.elements).filter(changed).map(function(c){return{
control:c,index:Array.from(f.elements).filter(function(o){return o.name===c.name;}).indexOf(c),
value:c.value,checked:!!c.checked,selected:Array.from(c.selectedOptions||[],function(o){return o.value;})};})});},true);
function changed(c){
if(c.localName==="textarea")return c.value!==c.defaultValue;
if(c.localName==="select"){var o=Array.from(c.options);
if(c.multiple||o.some(function(x){return x.defaultSelected;}))return o.some(function(x,i){
return x.selected!==(c.multiple?x.defaultSelected:i===o.map(function(y){return y.defaultSelected;}).lastIndexOf(true));});
return c.selectedIndex!==o.findIndex(function(x){return!x.disabled&&!(x.parentNode.localName==="optgroup"&&x.parentNode.disabled);});}
if(c.localName!=="input"||/^(?:button|submit|reset|image|file|hidden)$/.test(c.type))return false;
if(c.type==="checkbox"||c.type==="radio")return c.checked!==c.defaultChecked;
var p=d.createElement("input");["type","min","max","step","value"].forEach(function(a){
if(c.hasAttribute(a))p.setAttribute(a,c.getAttribute(a));});return c.value!==p.value;}
d.addEventListener("error",function(e){var s=e.target;
if(!s||s.localName!=="script"||!s.src||s.src.indexOf(w.location.origin+"/")!==0)return;
broken=true;var held=Array.from(queued.keys());queued.clear();
held.forEach(function(f){w.HTMLFormElement.prototype.submit.call(f);});},true);
})(window,document);`;

/** Recover an edit React may have overwritten before the field's first effect. */
export function claimEarlyFormText(element: TextControl): string | undefined {
  const queue = element.ownerDocument.defaultView?.__vibeFormQueue;
  if (!queue) {
    return undefined;
  }
  const value = queue.earlyText.get(element);
  queue.earlyText.set(element, null);
  return value ?? undefined;
}

/** Set a field the way typing does, so controlled inputs take the value. */
function restoreField(control: FormControl, field: TypedField): void {
  const view = control.ownerDocument.defaultView;
  if (!view) {
    return;
  }
  if (control instanceof view.HTMLSelectElement) {
    const options = [...control.options];
    if (
      options.every(
        (option) => option.selected === field.selected.includes(option.value),
      )
    ) {
      return;
    }
    for (const option of options) {
      option.selected = field.selected.includes(option.value);
    }
    control.dispatchEvent(new view.Event("change", { bubbles: true }));
    return;
  }
  if (control.type === "checkbox" || control.type === "radio") {
    // Choosing a radio clears the others of its group.
    if (
      "checked" in control &&
      control.checked !== field.checked &&
      (field.checked || control.type === "checkbox")
    ) {
      control.click();
    }
    return;
  }
  if (control.value === field.value) {
    return;
  }
  // The prototype setter bypasses React's value tracker, which would
  // otherwise swallow the event as "nothing changed".
  const prototype =
    control instanceof view.HTMLTextAreaElement
      ? view.HTMLTextAreaElement.prototype
      : view.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, "value")?.set?.call(
    control,
    field.value,
  );
  control.dispatchEvent(new view.Event("input", { bubbles: true }));
}

/** The control itself, or the one React rendered in its place. */
function currentControl(
  form: HTMLFormElement,
  { control, index }: TypedField,
): FormControl | undefined {
  if (control.isConnected) {
    return control;
  }
  return [...form.elements].filter(
    (element): element is FormControl =>
      control.name !== "" &&
      element.localName === control.localName &&
      element.getAttribute("name") === control.name,
  )[index];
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
    for (const field of held.fields) {
      const control = currentControl(form, field);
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
