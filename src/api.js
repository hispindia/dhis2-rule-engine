import Evaluator from "./Evaluator/Evaluator.js";
import functions from "./Evaluator/functions/index.js";
import { parse, clearParseCache, RuleExpressionError } from "./parse.js";

/**
 * Evaluates a DHIS2 program rule expression.
 *
 * @param {string} expression  e.g. "d2:hasValue(#{weight}) && #{weight} < 2.5"
 * @param {object} variables   plain object keyed by variable name, e.g. { weight: 2.1 }
 *                             or { weight: { value: 2.1, valueType: "NUMBER" } }
 * @param {object} options     optional context (userRoles, orgUnitGroups, eventHistory, ...)
 * @returns the computed value (number, string, boolean, or null)
 * @throws {RuleExpressionError} on syntax errors
 */
export function evaluate(expression, variables = {}, options = {}) {
  const ast = parse(expression);
  const evaluator = new Evaluator(variables, options);
  return evaluator.evaluate(ast);
}

/**
 * Evaluates an expression as a rule condition and returns a strict boolean,
 * so it can be used directly in an if statement.
 */
export function evaluateCondition(expression, variables = {}, options = {}) {
  return evaluate(expression, variables, options) === true;
}

/**
 * Like evaluate(), but never throws: returns { ok, value, error }.
 */
export function tryEvaluate(expression, variables = {}, options = {}) {
  try {
    return { ok: true, value: evaluate(expression, variables, options), error: null };
  } catch (error) {
    return { ok: false, value: null, error };
  }
}

export function listFunctions() {
  return Object.keys(functions.d2).map(name => `d2:${name}`).sort();
}

export { Evaluator, parse, clearParseCache, RuleExpressionError };

export default evaluate;

