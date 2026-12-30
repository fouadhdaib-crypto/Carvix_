// Inclusive endpoints on the quarter-step grid give 1297 poses. Add
// one extra sample near peak separation speed in the wheel close-up.
export const extraFrame = 265.125;
export const tourFrames = Array.from({ length: 1297 }, (_, i) => i / 4 - 24)
  .concat(extraFrame)
  .sort((a, b) => a - b);
export const detailFrames = [-24, 0, 44, 105, 165, 210, 300];
