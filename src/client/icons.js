import React from "react";

function make(paths, options = {}) {
  return function Icon({ size = 18, className = "", strokeWidth = 1.8 }) {
    return React.createElement(
      "svg",
      {
        viewBox: "0 0 24 24",
        width: size,
        height: size,
        fill: "none",
        stroke: "currentColor",
        strokeWidth,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        className,
        "aria-hidden": "true",
      },
      paths.map((d, index) => React.createElement("path", { key: index, d })),
    );
  };
}

export const IconSearch = make(["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z", "m21 21-4.35-4.35"]);
export const IconRefresh = make([
  "M20 11a8 8 0 0 0-14.9-4M4 4v5h5",
  "M4 13a8 8 0 0 0 14.9 4M20 20v-5h-5",
]);
export const IconGraph = make([
  "M5 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM19 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM12 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  "m6.8 5.6 10.4 1.8M6.1 7.4l4.4 9.8M17.6 9.2l-4.4 7.7",
]);
export const IconSettings = make([
  "M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z",
  "M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.56V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.56V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.1.4.46.86 1.56 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1Z",
]);
export const IconBook = make([
  "M4 19.5A2.5 2.5 0 0 1 6.5 17H20",
  "M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z",
  "M8 7h8M8 11h6",
]);
export const IconBack = make(["m15 18-6-6 6-6"]);
export const IconClose = make(["M18 6 6 18M6 6l12 12"]);
export const IconPlus = make(["M12 5v14M5 12h14"]);
export const IconMinus = make(["M5 12h14"]);
export const IconFit = make(["M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"]);
export const IconChevronDown = make(["m6 9 6 6 6-6"]);
export const IconChevronRight = make(["m9 18 6-6-6-6"]);
export const IconFolder = make([
  "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z",
]);
export const IconCheck = make(["m20 6-11 11-5-5"]);
export const IconAlert = make(["M12 9v4M12 17h.01", "M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"]);
export const IconUpload = make(["M12 16V4M7 9l5-5 5 5", "M20 16v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3"]);
export const IconExternal = make(["M14 3h7v7M21 3l-9 9", "M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"]);
export const IconPen = make(["M12 20h9", "M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"]);
export const IconSpark = make([
  "m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z",
  "M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z",
]);
export const IconTree = make([
  "M12 22v-7",
  "M12 15a5 5 0 0 0 5-5V4H7v6a5 5 0 0 0 5 5Z",
  "M9 4V2M15 4V2",
]);
export const IconReader = make([
  "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5v-13Z",
  "M8 7h8M8 11h8M8 15h5",
]);
export const IconCopy = make([
  "M9 9h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V11a2 2 0 0 1 2-2Z",
  "M5 15H4a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1",
]);
export const IconGlobe = make([
  "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z",
  "M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z",
]);
export const IconInfo = make(["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", "M12 11v5M12 8h.01"]);
export const IconDownload = make(["M12 3v12M7 10l5 5 5-5", "M3 21h18"]);
export const IconCards = make(["M4 4h6v6H4z", "M14 4h6v6h-6z", "M4 14h6v6H4z", "M14 14h6v6h-6z"]);
export const IconList = make(["M4 6h16", "M4 12h16", "M4 18h16"]);
export const IconColumns = make(["M4 5h4v14H4z", "M10 5h4v14h-4z", "M16 5h4v14h-4z"]);
export const IconClock = make(["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", "M12 7.5V12l3 2"]);
export const IconTrash = make(["M4 7h16", "M9 7V4.5h6V7", "M6.5 7l.9 13h9.2l.9-13", "M10 11v6M14 11v6"]);
export const IconArrowRight = make(["M4 12h15", "m13 6 6 6-6 6"]);

export function ForestMark({ size = 26, className = "" }) {
  return React.createElement(
    "svg",
    {
      viewBox: "0 0 32 32",
      width: size,
      height: size,
      fill: "none",
      className,
      "aria-hidden": "true",
    },
    React.createElement("rect", { x: 1, y: 1, width: 30, height: 30, rx: 9, fill: "currentColor", opacity: 0.1 }),
    React.createElement("path", {
      d: "M9 24V10.5c0-.8.7-1.5 1.5-1.5H16v15H9Z",
      fill: "currentColor",
      opacity: 0.92,
    }),
    React.createElement("path", { d: "M16 24V9h5.5c.8 0 1.5.7 1.5 1.5V24h-7Z", fill: "currentColor", opacity: 0.55 }),
    React.createElement("path", { d: "M16 9v15", stroke: "var(--pf-bg, #fff)", strokeWidth: 1.3 }),
    React.createElement("path", {
      d: "M11.4 13.5h2.4M11.4 16.5h2.4M11.4 19.5h2.4",
      stroke: "var(--pf-bg, #fff)",
      strokeWidth: 1.2,
      strokeLinecap: "round",
      opacity: 0.8,
    }),
    React.createElement("circle", { cx: 20.5, cy: 15.5, r: 4.2, stroke: "currentColor", strokeWidth: 1.1, opacity: 0.55 }),
  );
}
