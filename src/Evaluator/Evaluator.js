import functions from "./functions/index.js";
import { parse } from "../parse.js";
import {
  BUILT_IN_VARIABLE_TYPES,
  normaliseValueType,
  defaultForValueType,
  isEmptyValue,
  toNumber,
  toText,
  toBoolean,
  coerceToValueType,
  inferValueType
} from "./values.js";
import { todayString } from "./dates.js";

const VARIABLE_NODES = {
  Attribute: "A",
  Variable: "#",
  DataElement: "#",
  BuiltInVariable: "V",
  Constant: "C"
};

function isVariableNode(node) {
  return node && Object.prototype.hasOwnProperty.call(VARIABLE_NODES, node.type);
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date);
}

class Evaluator {
  /**
   * @param variables plain object keyed by variable name (see README)
   * @param options   context: userRoles, userGroups, orgUnitGroups, orgUnit,
   *                  eventHistory, currentDate, valueTypes, constants
   */
  constructor(variables = {}, options = {}) {
    this.variables = variables || {};
    this.options = options || {};
  }

  // ---------------------------------------------------------------- variables

  lookupEntry(node) {
    const prefix = VARIABLE_NODES[node.type];
    const name = node.value;
    const sources = [this.variables];

    if (prefix === "C" && this.options.constants) {
      sources.unshift(this.options.constants);
    }

    if (prefix === "V" && this.options.builtInVariables) {
      sources.unshift(this.options.builtInVariables);
    }

    const keys = [`${prefix}{${name}}`, name];

    for (const source of sources) {
      if (!source) continue;
      for (const key of keys) {
        if (Object.prototype.hasOwnProperty.call(source, key)) {
          return { found: true, entry: source[key] };
        }
      }
    }

    return { found: false, entry: undefined };
  }

  // Resolves a variable node to { value, raw, hasValue, valueType, candidates, eventDate }.
  resolveVariableInfo(node) {
    const prefix = VARIABLE_NODES[node.type];
    const name = node.value;
    const { found, entry } = this.lookupEntry(node);

    let raw;
    let declaredType;
    let candidates;
    let eventDate;

    if (found && isPlainObject(entry) &&
        ("value" in entry || "valueType" in entry || "candidates" in entry || "eventDate" in entry)) {
      raw = entry.value;
      declaredType = entry.valueType;
      candidates = entry.candidates;
      eventDate = entry.eventDate;
    } else if (found) {
      raw = entry;
    }

    let valueType = normaliseValueType(declaredType);

    if (!valueType && this.options.valueTypes) {
      valueType = normaliseValueType(
        this.options.valueTypes[`${prefix}{${name}}`] ?? this.options.valueTypes[name]
      );
    }

    if (!valueType && prefix === "V") {
      valueType = BUILT_IN_VARIABLE_TYPES[name];
    }

    // V{current_date} defaults to today when the caller does not supply it.
    if (prefix === "V" && name === "current_date" && isEmptyValue(raw)) {
      raw = this.options.currentDate || todayString();
    }

    if (!valueType && !isEmptyValue(raw)) {
      valueType = inferValueType(raw);
    }

    const hasValue = !isEmptyValue(raw);
    const value = hasValue
      ? coerceToValueType(raw instanceof Date ? raw.toISOString().slice(0, 10) : raw, valueType)
      : (raw === null && this.options.missingAsNull ? null : defaultForValueType(valueType));

    // Event history / candidates for count*, maxValue, minValue, lastEventDate.
    const history = this.options.eventHistory || {};
    const historyEntry = history[`${prefix}{${name}}`] ?? history[name];

    if (historyEntry !== undefined) {
      if (Array.isArray(historyEntry)) {
        candidates = candidates ?? historyEntry;
      } else if (isPlainObject(historyEntry)) {
        candidates = candidates ?? historyEntry.values ?? historyEntry.candidates;
        eventDate = eventDate ?? historyEntry.eventDate ?? historyEntry.lastEventDate;
      }
    }

    if (!candidates) {
      candidates = hasValue ? [raw] : [];
    }

    return {
      name,
      prefix,
      value,
      raw: hasValue ? raw : null,
      hasValue,
      valueType,
      candidates: candidates.filter(candidate => !isEmptyValue(candidate)),
      eventDate: eventDate ?? null
    };
  }

  resolveVariable(node) {
    return this.resolveVariableInfo(node).value;
  }

  // Looks up a variable by bare name (used for quoted source field names such as
  // d2:hasValue('weight') and d2:count('weight')).
  resolveByName(name) {
    for (const type of ["DataElement", "Attribute", "BuiltInVariable", "Constant"]) {
      const node = { type, value: name };
      if (this.lookupEntry(node).found) {
        return this.resolveVariableInfo(node);
      }
    }

    const history = this.options.eventHistory || {};
    if (history[name] !== undefined) {
      return this.resolveVariableInfo({ type: "DataElement", value: name });
    }

    return null;
  }

  // ---------------------------------------------------------------- evaluation

  evaluate(node) {
    return this.evaluateInfo(node).value;
  }

  // Evaluates a node and keeps information about raw variable values.
  evaluateInfo(node) {
    if (!node) {
      throw new Error("Cannot evaluate an empty AST node");
    }

    switch (node.type) {

      // Literals
      case "NumberLiteral":
      case "StringLiteral":
      case "BooleanLiteral":
      case "NullLiteral":
        return { value: node.value, raw: node.value, literal: true };

      // Variables
      case "Attribute":
      case "Variable":
      case "DataElement":
      case "BuiltInVariable":
      case "Constant":
        return this.resolveVariableInfo(node);

      case "Unary":
        return this.plain(this.evaluateUnary(node));

      case "Arithmetic":
        return this.plain(this.evaluateArithmetic(node));

      // Logical operators
      case "AND": {
        const left = toBoolean(this.evaluate(node.left));
        if (!left) return this.plain(false);
        return this.plain(toBoolean(this.evaluate(node.right)));
      }

      case "OR": {
        const left = toBoolean(this.evaluate(node.left));
        if (left) return this.plain(true);
        return this.plain(toBoolean(this.evaluate(node.right)));
      }

      // Comparison
      case "Comparison":
        return this.plain(this.evaluateComparison(node));

      // Functions
      case "FunctionCall":
        return this.plain(this.evaluateFunction(node));

      default:
        throw new Error(`Unknown node type: ${node.type}`);
    }
  }

  plain(value) {
    return { value, raw: value };
  }

  evaluateUnary(node) {
    const value = this.evaluate(node.argument);

    if (node.operator === "-") {
      const number = toNumber(value);
      return number === null ? null : -number;
    }

    // ! or not
    return !toBoolean(value);
  }

  evaluateArithmetic(node) {
    const leftValue = this.evaluate(node.left);
    const rightValue = this.evaluate(node.right);

    // '+' concatenates when one side is a non-numeric text.
    if (node.operator === "+" &&
        ((typeof leftValue === "string" && toNumber(leftValue) === null && leftValue !== "") ||
         (typeof rightValue === "string" && toNumber(rightValue) === null && rightValue !== ""))) {
      return toText(leftValue) + toText(rightValue);
    }

    const left = toNumber(leftValue);
    const right = toNumber(rightValue);

    if (left === null || right === null) {
      return null;
    }

    switch (node.operator) {
      case "+":
        return left + right;
      case "-":
        return left - right;
      case "*":
        return left * right;
      case "/":
        return left / right;
      case "%":
        return left % right;
      default:
        throw new Error(`Unknown operator: ${node.operator}`);
    }
  }

  // For == / != against the literal null, compare with the raw value so that
  // `#{x} == null` is a presence check even when a default was applied.
  evaluateComparison(node) {
    const leftInfo = this.evaluateInfo(node.left);
    const rightInfo = this.evaluateInfo(node.right);

    if (node.operator === "==" || node.operator === "!=") {
      const leftIsNullLiteral = node.left.type === "NullLiteral";
      const rightIsNullLiteral = node.right.type === "NullLiteral";

      if (leftIsNullLiteral || rightIsNullLiteral) {
        const other = leftIsNullLiteral ? rightInfo : leftInfo;
        const missing = isEmptyValue(other.raw);
        return node.operator === "==" ? missing : !missing;
      }
    }

    const left = leftInfo.value;
    const right = rightInfo.value;

    if (node.operator === "==" || node.operator === "!=") {
      const equal = this.equals(left, right);
      return node.operator === "==" ? equal : !equal;
    }

    if (left === null || right === null || left === undefined || right === undefined) {
      return false;
    }

    let a = left;
    let b = right;

    const leftNumber = toNumber(left);
    const rightNumber = toNumber(right);

    if (typeof left !== "boolean" && typeof right !== "boolean" &&
        leftNumber !== null && rightNumber !== null) {
      a = leftNumber;
      b = rightNumber;
    } else {
      a = toText(left);
      b = toText(right);
    }

    switch (node.operator) {
      case ">":
        return a > b;
      case ">=":
        return a >= b;
      case "<":
        return a < b;
      case "<=":
        return a <= b;
      default:
        throw new Error(`Unknown operator: ${node.operator}`);
    }
  }

  equals(left, right) {
    if (left === right) {
      return true;
    }

    if (left === null || right === null || left === undefined || right === undefined) {
      return isEmptyValue(left) && isEmptyValue(right);
    }

    if (typeof left === "boolean" || typeof right === "boolean") {
      return toBoolean(left) === toBoolean(right) &&
        (typeof left === "boolean" || toText(left).trim() !== "") &&
        (typeof right === "boolean" || toText(right).trim() !== "");
    }

    const leftNumber = toNumber(left);
    const rightNumber = toNumber(right);

    if (leftNumber !== null && rightNumber !== null) {
      return leftNumber === rightNumber;
    }

    return toText(left) === toText(right);
  }

  // ---------------------------------------------------------------- functions

  evaluateFunction(node) {
    const namespace = functions[node.namespace];

    if (!namespace) {
      throw new Error(`Unknown function namespace: ${node.namespace}`);
    }

    const definition = namespace[node.name];

    if (!definition) {
      throw new Error(`Unknown function: ${node.namespace}:${node.name}`);
    }

    const { fn, minArgs, maxArgs, argTypes } = definition;
    const argumentNodes = node.arguments;

    if (argumentNodes.length < minArgs || argumentNodes.length > maxArgs) {
      const expected = minArgs === maxArgs ? `${minArgs}` : `${minArgs}-${maxArgs === Infinity ? "n" : maxArgs}`;
      throw new Error(
        `d2:${node.name} expects ${expected} argument(s) but got ${argumentNodes.length}`
      );
    }

    const infos = argumentNodes.map(argument => this.evaluateInfo(argument));

    const args = infos.map((info, index) => {
      const argType = argTypes[index] ?? argTypes[argTypes.length - 1] ?? "any";

      switch (argType) {
        case "number":
        case "integer":
          return toNumber(info.value);
        case "string":
          return info.value === null || info.value === undefined ? null : toText(info.value);
        case "raw":
          return this.rawValueOfArgument(argumentNodes[index], info);
        default:
          return info.value;
      }
    });

    const context = this.createFunctionContext(argumentNodes, infos);

    return fn(args, context);
  }

  // d2:hasValue: for a variable, use the raw value (before defaults). For a quoted
  // name, look the variable up by name (DHIS2 source field syntax).
  rawValueOfArgument(argumentNode, info) {
    if (isVariableNode(argumentNode)) {
      return info.raw;
    }

    if (argumentNode.type === "StringLiteral") {
      const variable = this.resolveByName(argumentNode.value);
      if (variable) {
        return variable.raw;
      }
      // Not a known variable: treat the literal itself as the value.
      return argumentNode.value;
    }

    return info.value;
  }

  createFunctionContext(argumentNodes, infos) {
    const evaluator = this;

    const sourceInfo = index => {
      const argumentNode = argumentNodes[index];

      if (!argumentNode) {
        return null;
      }

      if (isVariableNode(argumentNode)) {
        return infos[index];
      }

      if (argumentNode.type === "StringLiteral") {
        // Unknown name: an empty source field.
        return evaluator.resolveByName(argumentNode.value) ??
          { candidates: [], eventDate: null, raw: null, hasValue: false };
      }

      return null;
    };

    return {
      options: this.options,
      variables: this.variables,

      evaluateExpression(expression) {
        return evaluator.evaluate(parse(expression));
      },

      getCandidates(index) {
        const info = sourceInfo(index);
        if (info) {
          return info.candidates;
        }
        const value = infos[index]?.value;
        return isEmptyValue(value) ? [] : [value];
      },

      getEventDate(index) {
        const info = sourceInfo(index);
        return info ? info.eventDate : null;
      },

      getOrgUnit() {
        if (evaluator.options.orgUnit !== undefined) {
          return evaluator.options.orgUnit;
        }
        const builtIn = evaluator.resolveByName("org_unit");
        return builtIn ? builtIn.value : "";
      }
    };
  }
}

export default Evaluator;
