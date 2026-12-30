import { createToken } from "chevrotain";

const NumberLiteral = createToken({
  name: "NumberLiteral",
  pattern: /\d+(\.\d+)?|\.\d+/
});

const StringLiteral = createToken({
  name: "StringLiteral",
  pattern: /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/
});

// Keywords must win over the generic identifier (FunctionName) token
const BooleanLiteral = createToken({
  name: "BooleanLiteral",
  pattern: /(?:true|false)\b/
});

const NullLiteral = createToken({
  name: "NullLiteral",
  pattern: /null\b/
});

export default {
  NumberLiteral,
  StringLiteral,
  BooleanLiteral,
  NullLiteral
};
