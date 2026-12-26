declare module "vanta/dist/vanta.globe.min" {
  import type * as THREE from "three";

  export interface VantaGlobeOptions {
    el: HTMLElement | string;
    THREE?: typeof THREE;
    mouseControls?: boolean;
    touchControls?: boolean;
    gyroControls?: boolean;
    minHeight?: number;
    minWidth?: number;
    color?: number;
    color2?: number;
    backgroundColor?: number;
    size?: number;
    points?: number;
    maxDistance?: number;
    spacing?: number;
    showDots?: boolean;
    scale?: number;
    scaleMobile?: number;
  }

  export interface VantaEffect {
    destroy: () => void;
    resize?: () => void;
    setOptions?: (options: Partial<VantaGlobeOptions>) => void;
  }

  export default function GLOBE(options: VantaGlobeOptions): VantaEffect;
}
