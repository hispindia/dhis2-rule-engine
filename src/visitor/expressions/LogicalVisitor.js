export function visitOrExpression(ctx, visitor) {
  const expressions = ctx.andExpression.map(rule =>
    visitor.visit(rule)
  );

  return expressions.reduce((left, right) => ({
    type: "OR",
    left,
    right
  }));
}

export function visitAndExpression(ctx, visitor) {
  const expressions = ctx.comparisonExpression.map(rule =>
    visitor.visit(rule)
  );

  return expressions.reduce((left, right) => ({
    type: "AND",
    left,
    right
  }));
}
