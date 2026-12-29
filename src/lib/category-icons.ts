import {
  AudioLines,
  Boxes,
  Cable,
  Camera,
  Cpu,
  Lightbulb,
  PlugZap,
  Siren,
  Smartphone,
  Speaker,
  TabletSmartphone,
  Tag,
  Wrench,
  type LucideIcon,
} from "lucide-react";

// Picks an icon from keywords in the name, so newly added categories still get a sensible icon.
const CATEGORY_ICONS: [RegExp, LucideIcon][] = [
  [/fog\s*light|light|lamp|led/i, Lightbulb],
  [/panel|pannel/i, TabletSmartphone],
  [/android|screen|display|stereo/i, Smartphone],
  [/bracket|mount|holder/i, Wrench],
  [/sub\s*woofer|woofer/i, AudioLines],
  [/speaker/i, Speaker],
  [/horn|siren/i, Siren],
  [/camera|cam\b|dash/i, Camera],
  [/amp(elifer|lifier)/i, Cpu],
  [/wiring|wire|cable/i, Cable],
  [/amp\s*kit|kit/i, PlugZap],
];

export function categoryIcon(name: string): LucideIcon {
  return CATEGORY_ICONS.find(([pattern]) => pattern.test(name))?.[1] ?? Boxes;
}

export function brandIcon(): LucideIcon {
  return Tag;
}
