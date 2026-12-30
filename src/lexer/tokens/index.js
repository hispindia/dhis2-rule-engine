import arithmetic from "./arithmetic.js";
import comparison from "./comparison.js";
import logical from "./logical.js";
import variables from "./variables.js";
import literals from "./literals.js";
import functions from "./functions.js";

export const tokenGroups = {
  arithmetic,
  comparison,
  logical,
  variables,
  literals,
  functions,
};

// Order matters: multi-character operators and keywords come before
// the tokens that are prefixes of them (!= before !, keywords before identifiers).
export default [
  ...Object.values(variables),
  functions.D2Prefix,
  literals.BooleanLiteral,
  literals.NullLiteral,
  logical.AndWord,
  logical.OrWord,
  logical.NotWord,
  functions.FunctionName,
  literals.NumberLiteral,
  literals.StringLiteral,
  comparison.GreaterThanEqual,
  comparison.LessThanEqual,
  comparison.Equal,
  comparison.NotEqual,
  comparison.GreaterThan,
  comparison.LessThan,
  logical.AND,
  logical.OR,
  logical.Not,
  ...Object.values(arithmetic),
];
