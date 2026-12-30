// d2:round(number [, decimals]) - rounds to the nearest integer, or to the given
// number of decimal places. Halves are rounded up (towards +infinity),
// e.g. d2:round(1.25, 1) = 1.3.
export default function round([value, decimals]) {
  if (value === null) {
    return null;
  }

  if (!Number.isFinite(value)) {
    return NaN;
  }

  const places = decimals === null || decimals === undefined ? 0 : Math.trunc(decimals);
  const factor = Math.pow(10, places);
  // Use the decimal representation to avoid binary floating point errors
  // such as 1.005 * 100 = 100.49999999999999.
  const scaled = Number(`${value}e${places}`);
  const rounded = Number.isFinite(scaled)
    ? Math.floor(scaled + 0.5)
    : Math.floor(value * factor + 0.5);
  const result = Number(`${rounded}e${-places}`);

  return result === 0 ? 0 : result;
}
