// d2:modulus(number, number) - remainder of dividing the first argument by the second.
// Same sign as the dividend, like Java's %.
export default function modulus([left, right]) {
  if (left === null || right === null) {
    return null;
  }

  return left % right;
}
