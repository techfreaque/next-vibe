import type { InstallationModuleId } from "../../../../core/installation-modules/catalog";
import type { scopedTranslation } from "./i18n";

type TextKey = (typeof scopedTranslation)["ScopedTranslationKey"];

export interface SetupTemplate {
  /** Its texts are the keys `<id>.name`, `.sentence`, `.firstDay`, `.words`. */
  id: TextKey extends infer Key
    ? Key extends `${infer Id}.name`
      ? Id
      : never
    : never;
  /** Ticked in advance, nothing more. "all": every module of the
   * site that a template may tick, see `isTemplateModule`. */
  modules: readonly InstallationModuleId[] | "all";
  /** The tool that opens after the setup. Without one the chat opens. */
  firstTool?: string;
}
