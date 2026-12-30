// Public entry point of dhis2-rule-engine.
// Must stay first: installs missing built-ins before Chevrotain is evaluated.
import "./src/polyfill.js";

export {
  evaluate,
  evaluateCondition,
  tryEvaluate,
  listFunctions,
  Evaluator,
  parse,
  clearParseCache,
  RuleExpressionError
} from "./src/api.js";
export { default } from "./src/api.js";
