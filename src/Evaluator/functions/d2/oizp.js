// d2:oizp(number) - one if the value is zero or positive, otherwise zero.
export default function oizp([value]) {
  return value !== null && value >= 0 ? 1 : 0;
}
