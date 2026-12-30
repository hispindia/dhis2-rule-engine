export function visitFunctionCall(ctx, visitor) {
  const functionName = ctx.FunctionName[0].image;

  const args = (ctx.orExpression || []).map(expression =>
    visitor.visit(expression)
  );

  return {
    type: "FunctionCall",
    namespace: "d2",
    name: functionName,
    arguments: args
  };
}
