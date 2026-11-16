/**
 * Fictional handwriting paths used only for decorative illustration.
 * They are not real signatures and imply no examination result.
 */
export const SIGNATURE_A = {
  main:
    "M34 150 C52 70 92 46 108 108 C118 146 98 178 80 162 C58 142 112 88 152 98 C188 108 170 164 202 152 C234 140 226 92 258 96 C290 100 278 150 314 140 C340 133 350 108 378 116",
  flourish: "M44 192 C128 174 236 200 388 170",
  tail: "M378 116 C398 112 410 124 424 118",
};

export const SIGNATURE_B = {
  main:
    "M38 146 C58 82 96 40 112 100 C121 138 104 182 84 168 C64 152 120 84 160 94 C194 104 176 168 208 158 C238 148 232 88 266 90 C294 92 284 152 320 146 C344 141 358 104 384 112",
  flourish: "M48 186 C134 180 240 190 394 176",
  tail: "M384 112 C404 110 414 122 430 120",
};

/** Small repeated "text line" bars that simulate typed document lines. */
export const TEXT_LINES: ReadonlyArray<readonly [x: number, y: number, w: number]> = [
  [40, 70, 300],
  [40, 90, 330],
  [40, 110, 270],
  [40, 130, 320],
  [40, 150, 190],
];
