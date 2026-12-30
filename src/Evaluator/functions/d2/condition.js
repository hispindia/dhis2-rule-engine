// d2:condition(boolean-expr, true-val, false-val) - evaluates the quoted conditional
// expression with the same engine and variables; returns the second argument when it
// is true, otherwise the third.
export default function condition([conditionExpression, trueValue, falseValue], context) {
  const result = typeof conditionExpression === "string"
    ? context.evaluateExpression(conditionExpression)
    : conditionExpression;

  return result === true ? trueValue : falseValue;
}
