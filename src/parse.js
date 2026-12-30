import { lexer } from "./lexer/index.js";
import parser from "./parser/index.js";
import RuleVisitor from "./visitor/RuleVisitor.js";

const visitor = new RuleVisitor();

// Parsed ASTs are cached by expression text.
const cache = new Map();
const MAX_CACHE_SIZE = 1000;

export class RuleExpressionError extends Error {
  constructor(message, expression, details = []) {
    super(message);
    this.name = "RuleExpressionError";
    this.expression = expression;
    this.details = details;
  }
}

function describe(error) {
  const line = error.line ?? error.token?.startLine;
  const column = error.column ?? error.token?.startColumn;
  return line ? `${error.message} (line ${line}, column ${column})` : error.message;
}

// Parses an expression and returns its AST. Throws RuleExpressionError on errors.
export function parse(expression) {
  if (typeof expression !== "string") {
    throw new RuleExpressionError(
      `Expression must be a string, got ${typeof expression}`,
      expression
    );
  }

  if (cache.has(expression)) {
    return cache.get(expression);
  }

  if (expression.trim() === "") {
    throw new RuleExpressionError("Empty expression", expression);
  }

  const lexResult = lexer.tokenize(expression);

  if (lexResult.errors.length > 0) {
    const details = lexResult.errors.map(describe);
    throw new RuleExpressionError(
      `Syntax error in "${expression}": ${details.join("; ")}`,
      expression,
      details
    );
  }

  parser.input = lexResult.tokens;
  const cst = parser.program();

  if (parser.errors.length > 0) {
    const details = parser.errors.map(describe);
    throw new RuleExpressionError(
      `Syntax error in "${expression}": ${details.join("; ")}`,
      expression,
      details
    );
  }

  const ast = visitor.visit(cst);

  if (cache.size >= MAX_CACHE_SIZE) {
    cache.delete(cache.keys().next().value);
  }

  cache.set(expression, ast);
  return ast;
}

export function clearParseCache() {
  cache.clear();
}

export function parseCacheSize() {
  return cache.size;
}
