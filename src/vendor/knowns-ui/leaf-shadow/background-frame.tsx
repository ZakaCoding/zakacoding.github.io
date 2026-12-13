/* Vendored from Knowns UI (https://knowns-ui.com/docs/leaf-shadow), a free item
   under the MIT License, Copyright (c) 2026 Knowns Lab; see LICENSE in this folder.
   Changed for this site: imports made relative, Tailwind classes swapped for the
   kn-* classes in src/home/home.css, and the "use client" directive removed.
   React 18: BackgroundFrame takes its ref through forwardRef (React 19 passes ref
   as a prop), and the style tag drops React 19's href/precedence hoisting. */
/** @registry name="backgrounds-core" type="ui" title="Backgrounds core" description="Shared shell and helpers for the backgrounds: fade masks, theme-token colours, density and speed, seeded layouts, and the motion gate." */

import { forwardRef, type CSSProperties, type ReactNode } from "react";
const cn = (...names: Array<string | undefined | false>) => names.filter(Boolean).join(" ");
import { MOTION_GATE } from "./use-in-view";
import { bgMaskImage, maskComposite, type BgFocus, type BgMask } from "./bg-utils";

/**
 * The shell every background shares: a relative, isolated box; the drawing sits in an aria-hidden,
 * pointer-transparent layer behind the children, faded by the mask. `data-live` pauses CSS motion through
 * the illustrations' motion gate (offscreen, hidden tab, paused, prefers-reduced-motion).
 */
export const BackgroundFrame = forwardRef<HTMLDivElement, {
  name: string;
  live: boolean;
  mask?: BgMask;
  focus?: BgFocus;
  /** Component CSS, rendered with the frame. */
  css?: string;
  layer: ReactNode;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}>(function BackgroundFrame({
  name,
  live,
  mask = "radial",
  focus = "none",
  css,
  layer,
  className,
  style,
  children,
}, ref) {
  const image = bgMaskImage(mask, focus);
  const composite = maskComposite(mask, focus);
  return (
    <div ref={ref} data-kn-ill={name} data-kn-bg={name} data-live={live} className={cn("kn-frame", className)} style={style}>
      <style>
        {`${MOTION_GATE}\n${css ?? ""}`}
      </style>
      <div
        aria-hidden="true"
        className="kn-layer"
        style={image ? { maskImage: image, WebkitMaskImage: image, maskComposite: composite, WebkitMaskComposite: composite === "intersect" ? "source-in" : undefined } : undefined}
      >
        {layer}
      </div>
      {children}
    </div>
  );
});
