//
// Value helpers shared by the evaluator and the d2 functions.
//

// Built-in program variables V{...} and their value types (DHIS2 docs,
// "Standard variables to use in program rule expressions").
export const BUILT_IN_VARIABLE_TYPES = {
  current_date: "date",
  event_date: "date",
  due_date: "date",
  enrollment_date: "date",
  incident_date: "date",
  completed_date: "date",
  event_status: "text",
  enrollment_status: "text",
  enrollment_id: "text",
  event_id: "text",
  orgunit_code: "text",
  org_unit: "text",
  environment: "text",
  program_name: "text",
  program_stage_id: "text",
  program_stage_name: "text",
  event_count: "number",
  enrollment_count: "number",
  tei_count: "number"
};

// Normalises DHIS2 value types (NUMBER, INTEGER, TEXT, BOOLEAN, DATE, ...)
// and the short names used by this engine to: number | text | boolean | date.
export function normaliseValueType(valueType) {
  if (valueType === undefined || valueType === null) {
    return undefined;
  }

  const type = String(valueType).toUpperCase();

  if (type.includes("DATE") || type.includes("TIME")) {
    return "date";
  }

  if (
    type.includes("NUMBER") ||
    type.includes("INTEGER") ||
    type.includes("PERCENTAGE") ||
    type === "UNIT_INTERVAL"
  ) {
    return "number";
  }

  if (type.includes("BOOLEAN") || type === "TRUE_ONLY") {
    return "boolean";
  }

  return "text";
}

// DHIS2 default for a rule variable that has no value.
export function defaultForValueType(valueType) {
  switch (valueType) {
    case "number":
      return 0;
    case "boolean":
      return false;
    case "text":
    case "date":
      return "";
    default:
      // Unknown type: no DHIS2 default applies, the value stays null.
      return null;
  }
}

export function isEmptyValue(value) {
  return value === null || value === undefined || value === "";
}

export function isNumeric(value) {
  if (typeof value === "number") {
    return !Number.isNaN(value);
  }

  if (typeof value === "string") {
    return value.trim() !== "" && !Number.isNaN(Number(value));
  }

  return false;
}

// Converts a value to a number, or null when it is not numeric.
export function toNumber(value) {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value === "number") {
    return value;
  }

  if (typeof value === "boolean") {
    return value ? 1 : 0;
  }

  if (typeof value === "string") {
    if (value.trim() === "") {
      return null;
    }
    const number = Number(value);
    return Number.isNaN(number) ? null : number;
  }

  return null;
}

// Converts a value to text the way DHIS2 prints it.
export function toText(value) {
  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "boolean") {
    return value ? "true" : "false";
  }

  return String(value);
}

// Truthiness used by &&, ||, ! and evaluateCondition input.
export function toBoolean(value) {
  if (typeof value === "boolean") {
    return value;
  }

  if (value === null || value === undefined) {
    return false;
  }

  if (typeof value === "number") {
    return value !== 0;
  }

  if (typeof value === "string") {
    const text = value.trim().toLowerCase();
    return !(text === "" || text === "false" || text === "0");
  }

  return Boolean(value);
}

// Converts a raw value coming from the caller (often a DHIS2 string) to the
// JavaScript type matching its value type.
export function coerceToValueType(value, valueType) {
  if (value === null || value === undefined) {
    return value;
  }

  switch (valueType) {
    case "number": {
      const number = toNumber(value);
      return number === null ? value : number;
    }
    case "boolean": {
      if (typeof value === "boolean") {
        return value;
      }
      const text = String(value).trim().toLowerCase();
      if (text === "true" || text === "1") return true;
      if (text === "false" || text === "0") return false;
      return value;
    }
    case "text":
    case "date":
      return typeof value === "string" ? value : toText(value);
    default:
      return value;
  }
}

export function inferValueType(value) {
  if (typeof value === "number") return "number";
  if (typeof value === "boolean") return "boolean";
  if (typeof value === "string") return "text";
  return undefined;
}
