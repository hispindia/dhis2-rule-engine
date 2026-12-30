  import { createToken, Lexer } from "chevrotain";
  
  const Plus = createToken({
    name: "Plus",
    pattern: /\+/
  });
  
  const Minus = createToken({
    name: "Minus",
    pattern: /-/
  });
  
  const Divide = createToken({
    name: "Divide",
    pattern: /\//
  });
  
  const Multiply = createToken({
    name: "Multiply",
    pattern: /\*/
  });
  
  const Modulo = createToken({
    name: "Modulo",
    pattern: /%/
  });
  
  const Power = createToken({
    name: "Power",
    pattern: /\^/
  });
  
  const LeftParenthesis = createToken({
    name: "LeftParenthesis",
    pattern: /\(/
  });
  
  const RightParenthesis = createToken({
    name: "RightParenthesis",
    pattern: /\)/
  });
  
  const WhiteSpace = createToken({
    name: "WhiteSpace",
    pattern: /\s+/,
    group: Lexer.SKIPPED
  });
  
  const Comma = createToken({
    name: "Comma",
    pattern: /,/
  });
  
export default {
  Plus,
  Minus,
  Multiply,
  Divide,
  Modulo,
  Power,
  LeftParenthesis,
  RightParenthesis,
  Comma,
  WhiteSpace
};