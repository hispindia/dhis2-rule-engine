function unescapeString(image) {
  const body = image.slice(1, -1);

  return body.replace(/\\(.)/g, (match, char) => {
    switch (char) {
      case "n": return "\n";
      case "t": return "\t";
      case "r": return "\r";
      default: return char;
    }
  });
}

export function visitLiteral(ctx) {
  if (ctx.NumberLiteral) {
    return {
      type: "NumberLiteral",
      value: Number(ctx.NumberLiteral[0].image)
    };
  }

  if (ctx.StringLiteral) {
    return {
      type: "StringLiteral",
      value: unescapeString(ctx.StringLiteral[0].image)
    };
  }

  if (ctx.BooleanLiteral) {
    return {
      type: "BooleanLiteral",
      value: ctx.BooleanLiteral[0].image === "true"
    };
  }

  if (ctx.NullLiteral) {
    return {
      type: "NullLiteral",
      value: null
    };
  }
}
