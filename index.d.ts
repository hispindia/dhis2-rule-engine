/** A primitive value stored in or returned by the rule engine. */
export type Primitive = string | number | boolean | null;

export type RuleValue = Primitive;

export type ValueType =
  | "number" | "integer" | "int" | "text" | "string" | "boolean" | "date" | "datetime"
  | "NUMBER" | "INTEGER" | "INTEGER_POSITIVE" | "INTEGER_NEGATIVE" | "INTEGER_ZERO_OR_POSITIVE"
  | "PERCENTAGE" | "UNIT_INTERVAL"
  | "TEXT" | "LONG_TEXT" | "LETTER" | "PHONE_NUMBER" | "EMAIL" | "URL"
  | "BOOLEAN" | "TRUE_ONLY"
  | "DATE" | "DATETIME" | "TIME"
  | (string & {});

export interface RuleVariable {
  value?: Primitive | Date;
  /** Determines the default used when the value is missing. */
  valueType?: ValueType;
  /** Historic values used by d2:count*, d2:maxValue and d2:minValue. */
  candidates?: Primitive[];
  /** Event date returned by d2:lastEventDate. */
  eventDate?: string | null;
}

export type VariableInput = Primitive | Date | undefined | RuleVariable;

/**
 * Keys are variable names, with or without the expression syntax:
 * "Age in numbers" or "#{Age in numbers}".
 */
export type Variables = Record<string, VariableInput>;

export type EventHistoryEntry =
  | Primitive[]
  | {
      values?: Primitive[];
      candidates?: Primitive[];
      eventDate?: string | null;
      lastEventDate?: string | null;
    };

export interface EvaluateOptions {
  valueTypes?: Record<string, ValueType>;
  /** yyyy-MM-dd; used for V{current_date} when it is not supplied. */
  currentDate?: string;
  constants?: Variables;
  builtInVariables?: Variables;
  userRoles?: string[];
  userGroups?: string[];
  /** Groups of the current organisation unit, or a map of group -> member organisation units. */
  orgUnitGroups?: string[] | Record<string, string[]>;
  orgUnit?: string;
  eventHistory?: Record<string, EventHistoryEntry>;
  /** Keep explicit null values as null instead of applying the default. */
  missingAsNull?: boolean;
}

export interface AstNode {
  type: string;
  value?: any;
  operator?: string;
  left?: AstNode;
  right?: AstNode;
  argument?: AstNode;
  namespace?: string;
  name?: string;
  arguments?: AstNode[];
}

/** Parses and evaluates an expression. Throws RuleExpressionError on a syntax error. */
export declare function evaluate(expression: string, variables?: Variables, options?: EvaluateOptions): any;

/** Returns true only if the expression evaluates to true. */
export declare function evaluateCondition(expression: string, variables?: Variables, options?: EvaluateOptions): boolean;

export declare function tryEvaluate(
  expression: string,
  variables?: Variables,
  options?: EvaluateOptions
): { ok: true; value: any; error: null } | { ok: false; value: null; error: any };

export declare function listFunctions(): string[];
export declare function parse(expression: string): AstNode;
export declare function clearParseCache(): void;

export declare class RuleExpressionError extends Error {
  constructor(message: string, expression: any, details?: string[]);
  expression: any;
  details: string[];
}

export declare class Evaluator {
  constructor(variables?: Variables, options?: EvaluateOptions);
  variables: Variables;
  options: EvaluateOptions;
  evaluate(node: AstNode): any;
}

export default evaluate;
