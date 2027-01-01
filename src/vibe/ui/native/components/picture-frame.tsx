import type {
  PictureChoiceProps,
  PictureMakerProps,
  PicturePartProps,
  PicturePreviewProps,
} from "../../web/components/picture-frame";

export type {
  PictureChoiceProps,
  PictureMakerProps,
  PicturePartProps,
  PicturePartSource,
  PicturePreviewProps,
  PicturePreviewRef,
  PictureResult,
} from "../../web/components/picture-frame";

export const supportsPictures = false;

export const PicturePreview: (props: PicturePreviewProps) => null = () => null;
export const PicturePart: (props: PicturePartProps) => null = () => null;
export const PictureChoice: (props: PictureChoiceProps) => null = () => null;
export const PictureMaker: (props: PictureMakerProps) => null = () => null;
