export function visitComparisonExpression(ctx, visitor) {
  const left = visitor.visit(ctx.additiveExpression[0]);

  if (!ctx.comparisonOperator) {
    return left;
  }

  return {
    type: "Comparison",
    left,
    operator: visitor.visit(ctx.comparisonOperator[0]),
    right: visitor.visit(ctx.additiveExpression[1])
  };
}

export function visitVariable(ctx) {
  const token =
     ctx.Attribute?.[0] ||
     ctx.BuiltInVariable?.[0] ||
     ctx.Constant?.[0] ||
     ctx.DataElement?.[0];

  const type = Object.keys(ctx)[0];

  return {
    type,
    value: token.image.slice(2, -1)
  };
}

export function visitComparisonOperator(ctx) {
  return Object.values(ctx)[0][0].image;
}
