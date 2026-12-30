// Binary arithmetic: left-associative chains of operands and operator tokens.
function visitBinaryChain(operands, operators, visitor) {
  const nodes = operands.map(operand => visitor.visit(operand));

  return nodes.reduce((left, right, index) => ({
    type: "Arithmetic",
    operator: operators[index - 1].image,
    left,
    right
  }));
}

export function visitAdditiveExpression(ctx, visitor) {
  const operators = [
    ...(ctx.Plus || []),
    ...(ctx.Minus || [])
  ].sort((a, b) => a.startOffset - b.startOffset);

  return visitBinaryChain(ctx.multiplicativeExpression, operators, visitor);
}

export function visitMultiplicativeExpression(ctx, visitor) {
  const operators = [
    ...(ctx.Multiply || []),
    ...(ctx.Divide || []),
    ...(ctx.Modulo || [])
  ].sort((a, b) => a.startOffset - b.startOffset);

  return visitBinaryChain(ctx.unaryExpression, operators, visitor);
}

export function visitUnaryExpression(ctx, visitor) {
  if (ctx.primaryExpression) {
    return visitor.visit(ctx.primaryExpression[0]);
  }

  const operator =
    ctx.Minus?.[0]?.image ||
    ctx.Not?.[0]?.image ||
    "not";

  return {
    type: "Unary",
    operator,
    argument: visitor.visit(ctx.unaryExpression[0])
  };
}
