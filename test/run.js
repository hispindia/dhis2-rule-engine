// Run with: node test/run.js   (or: npm test)
import {
  evaluate,
  evaluateCondition,
  tryEvaluate,
  parse,
  listFunctions,
  RuleExpressionError
} from "../index.js";

let passed = 0;
let failed = 0;
const failures = [];
let group = "";

function describe(name) {
  group = name;
  console.log(`\n${name}`);
}

function show(value) {
  return typeof value === "string" ? JSON.stringify(value) : String(value);
}

function check(name, actual, expected) {
  const ok = Object.is(actual, expected) ||
    (typeof actual === "number" && typeof expected === "number" && Number.isNaN(actual) && Number.isNaN(expected));

  if (ok) {
    passed++;
    console.log(`  ok   ${name}`);
  } else {
    failed++;
    failures.push(`${group} > ${name}: expected ${show(expected)}, got ${show(actual)}`);
    console.log(`  FAIL ${name}: expected ${show(expected)}, got ${show(actual)}`);
  }
}

function checkThrows(name, fn, errorType = Error) {
  try {
    fn();
    failed++;
    failures.push(`${group} > ${name}: expected an error`);
    console.log(`  FAIL ${name}: expected an error`);
  } catch (error) {
    check(name, error instanceof errorType, true);
  }
}

const eq = (expression, expected, variables = {}, options = {}) => {
  let actual;
  try {
    actual = evaluate(expression, variables, options);
  } catch (error) {
    actual = `threw ${error.message}`;
  }
  check(`${expression}  =>  ${show(expected)}`, actual, expected);
};

// ------------------------------------------------------------------ literals
describe("Literals");
eq("1", 1);
eq("2.5", 2.5);
eq(".5", 0.5);
eq("'text'", "text");
eq('"double quoted"', "double quoted");

eq("true", true);
eq("false", false);
eq("null", null);
eq("'true'", "true");

// ------------------------------------------------------------------ variables and defaults
describe("Variables and default values");
eq("#{weight}", 3.2, { weight: 3.2 });
eq("#{weight}", "3.2", { weight: "3.2" });
eq("A{sex}", "Male", { sex: "Male" });
eq("A{sex}", "Male", { "A{sex}": "Male" });
eq("#{x}", 1, { "#{x}": 1, x: 2 });
eq("C{factor}", 10, { factor: 10 });
eq("C{factor}", 5, {}, { constants: { factor: 5 } });
eq("#{weight}", 2.4, { weight: { value: "2.4", valueType: "NUMBER" } });
eq("#{flag}", true, { flag: { value: "true", valueType: "BOOLEAN" } });
// missing -> defaults by value type
eq("#{weight}", 0, { weight: { valueType: "NUMBER" } });
eq("#{weight}", 0, { weight: { value: null, valueType: "INTEGER" } });
eq("#{weight}", 0, { weight: { value: "", valueType: "NUMBER" } });
eq("#{name}", "", { name: { valueType: "TEXT" } });
eq("#{flag}", false, { flag: { valueType: "BOOLEAN" } });
eq("#{dob}", "", { dob: { valueType: "DATE" } });
eq("#{unknown}", null, {});
eq("#{weight}", 0, {}, { valueTypes: { weight: "NUMBER" } });
// explicit null
eq("#{x} == null", true, { x: null });
eq("#{weight} == null", true, { weight: { valueType: "NUMBER" } });
eq("#{weight} != null", false, { weight: { valueType: "NUMBER" } });
eq("#{weight} != null", true, { weight: 0 });
eq("null == null", true);
// built-in variables
eq("V{current_date}", "2026-12-30", {}, { currentDate: "2026-12-30" });
eq("V{event_count}", 0, {});
eq("V{program_stage_name}", "", {});
eq("V{program_stage_name}", "Visit", { program_stage_name: "Visit" });
eq("V{environment} == 'AndroidClient'", true, { "V{environment}": "AndroidClient" });

// ------------------------------------------------------------------ hasValue
describe("d2:hasValue and raw values");
eq("d2:hasValue(#{weight})", true, { weight: 0 });
eq("d2:hasValue(#{weight})", false, { weight: { valueType: "NUMBER" } });
eq("d2:hasValue(#{weight})", false, {});
eq("d2:hasValue(#{flag})", false, { flag: { valueType: "BOOLEAN" } });
eq("d2:hasValue(#{flag})", true, { flag: false });
eq("d2:hasValue(#{name})", false, { name: "" });
eq("d2:hasValue('weight')", true, { weight: 3 });
eq("d2:hasValue('weight')", false, { weight: { valueType: "NUMBER" } });
eq("!d2:hasValue(#{weight})", true, {});

// ------------------------------------------------------------------ operators
describe("Arithmetic and precedence");
eq("1 + 2 * 3", 7);
eq("(1 + 2) * 3", 9);
eq("10 - 4 - 3", 3);
eq("100 / 10 / 2", 5);
eq("7 % 3", 1);
eq("2 * 3 % 4", 2);
eq("-3 + 5", 2);
eq("-(2 + 3)", -5);
eq("#{a} * 100 / #{b}", 50, { a: 5, b: 10 });
eq("'3' + 4", 7);
eq("'abc' + 1", "abc1");

describe("Comparisons");
eq("1 < 2", true);
eq("2 <= 2", true);
eq("3 > 2", true);
eq("3 >= 4", false);
eq("'10' > 9", true);
eq("'abc' < 'abd'", true);
eq("#{a} == '5'", true, { a: 5 });
eq("A{sex} == 'Male'", true, { sex: "Male" });
eq("A{sex} != 'Male'", true, { sex: "Female" });
eq("#{flag} == true", true, { flag: "true" });
eq("#{flag} == false", true, { flag: { valueType: "BOOLEAN" } });
eq("1 + 1 == 2", true);

describe("Logical operators");
eq("true && false", false);
eq("true || false", true);
eq("true and false", false);
eq("false or true", true);
eq("!true", false);
eq("not false", true);
eq("!(1 > 2)", true);
eq("true || false && false", true);
eq("false && true || true", true);
eq("(false || true) && !false", true);

// ------------------------------------------------------------------ d2 functions
describe("d2 math functions");
eq("d2:ceil(1.2)", 2);
eq("d2:ceil(-1.2)", -1);
eq("d2:floor(1.8)", 1);
eq("d2:floor(#{gestationalAgeDays} / 7)", 4, { gestationalAgeDays: 30 });
eq("d2:round(1.25, 1)", 1.3);
eq("d2:round(2.5)", 3);
eq("d2:round(-2.5)", -2);
eq("d2:round(1.005, 2)", 1.01);
eq("d2:modulus(#{gestationalAgeDays}, 7)", 2, { gestationalAgeDays: 30 });
eq("d2:modulus(-7, 3)", -1);
eq("d2:zing(-4)", 0);
eq("d2:zing(4)", 4);
eq("d2:oizp(0)", 1);
eq("d2:oizp(-1)", 0);
eq("d2:zpvc(1, 0, -1, 5)", 3);
eq("d2:zpvc(#{a}, #{b})", 1, { a: -2, b: 0 });

describe("d2 date functions");
eq("d2:daysBetween('2026-01-01', '2026-01-31')", 30);
eq("d2:daysBetween('2026-01-31', '2026-01-01')", -30);
eq("d2:daysBetween('2024-02-28', '2024-03-01')", 2);
eq("d2:weeksBetween('2026-01-01', '2026-01-20')", 2);
eq("d2:weeksBetween('2026-01-20', '2026-01-01')", -2);
eq("d2:monthsBetween('2026-01-15', '2026-03-14')", 1);
eq("d2:monthsBetween('2026-01-15', '2026-03-15')", 2);
eq("d2:monthsBetween('2026-03-15', '2026-01-16')", -1);
eq("d2:yearsBetween('2020-06-01', '2026-05-31')", 5);
eq("d2:yearsBetween('2020-06-01', '2026-06-01')", 6);
eq("d2:minutesBetween('2026-01-01 10:00', '2026-01-01 11:30')", 90);
eq("d2:minutesBetween('2026-01-01 11:30', '2026-01-01 10:00')", -90);
eq("d2:addDays('2026-01-30', 3)", "2026-02-02");
eq("d2:addDays(#{lastMenstrualDate}, '283')", "2026-10-11", { lastMenstrualDate: "2026-01-01" });
eq("d2:addDays('2026-03-01', -1)", "2026-02-28");
eq("d2:daysBetween(#{dob}, V{current_date})", 29, { dob: "2026-12-01" }, { currentDate: "2026-12-30" });
eq("d2:daysBetween('', V{current_date})", null, {});

describe("d2 string functions");
eq("d2:concatenate('weeks', '+', 'gestationalageDays')", "weeks+gestationalageDays");
eq("d2:concatenate(#{a}, '-', 3, true)", "x-3true", { a: "x" });
eq("d2:left(#{text}, 3)", "ABC", { text: "ABCD" });
eq("d2:left('AB', 5)", "AB");
eq("d2:right(#{text}, 2)", "CD", { text: "ABCD" });
eq("d2:substring('ABCD', 1, 3)", "BC");
eq("d2:substring('ABCD', 2)", "CD");
eq("d2:split('a-b-c', '-', 1)", "b");
eq("d2:split('a-b-c', '-', 5)", "");
eq("d2:split('a.b', '.', 0)", "a");
eq("d2:length('ABCD')", 4);
eq("d2:length(#{missing})", 0, {});
eq("d2:validatePattern('123456/78/9', '\\\\d{6}/\\\\d{2}/\\\\d')", true);
eq("d2:validatePattern('12345/78/9', '\\\\d{6}/\\\\d{2}/\\\\d')", false);
eq("d2:validatePattern('abc 12', '[\\\\w ]+ \\\\d+')", true);
eq("!d2:validatePattern(A{name}, '[^\\\\d]*')", true, { name: "abc1" });
eq("d2:contains('abcd', 'b')", true);
eq("d2:contains('abcd', 'ab', 'bc')", true);
eq("d2:contains('abcd', 'BD')", false);
eq("d2:containsItems('ab,cd', 'ab', 'cd')", true);
eq("d2:containsItems('abcd', 'b')", false);

describe("d2:condition");
eq("d2:condition('true', 1, 0)", 1);
eq("d2:condition('42 < 100', 'yes', 'no')", "yes");
eq("d2:condition('#{a} * 100 / #{b} >= 80', 100, 0)", 0, { a: 10, b: 13 });
eq("d2:condition('#{a} > 1 && A{sex} == \"F\"', 'then', 'else')", "then", { a: 2, sex: "F" });
eq("d2:condition('d2:condition(\"true\", 1, 0) == 1', 'nested', 'no')", "nested");

describe("d2 functions that use context");
const history = {
  outcome: { values: ["Abortion", "Live", "Abortion"], lastEventDate: "2026-05-01" },
  discrepancy: [-1, 0, 2, 3],
  bp: [120, 140, 110]
};
eq("d2:count('outcome')", 3, {}, { eventHistory: history });
eq("d2:count(#{outcome})", 3, {}, { eventHistory: history });
eq("d2:count('nothing')", 0, {}, { eventHistory: history });
eq("d2:count(#{weight})", 1, { weight: 3 });
eq("d2:countIfValue('outcome', 'Abortion')", 2, {}, { eventHistory: history });
eq("d2:countIfValue(#{outcome}, 'Live')", 2, { outcome: { value: "Live", candidates: ["Live", "Live"] } });
eq("d2:countIfZeroPos('discrepancy')", 3, {}, { eventHistory: history });
eq("d2:maxValue('bp')", 140, {}, { eventHistory: history });
eq("d2:minValue(#{bp})", 110, {}, { eventHistory: history });
eq("d2:maxValue('none')", null, {});
eq("d2:lastEventDate('outcome')", "2026-05-01", {}, { eventHistory: history });
eq("d2:lastEventDate(#{w})", "2026-04-02", { w: { value: 1, eventDate: "2026-04-02" } });
eq("d2:hasUserRole('UYXOT4A3ASA')", true, {}, { userRoles: ["UYXOT4A3ASA"] });
eq("d2:hasUserRole('UYXOT4A3ASA')", false, {}, { userRoles: [] });
eq("d2:inUserGroup('HrXOT4trAFG')", true, {}, { userGroups: ["HrXOT4trAFG"] });
eq("d2:inOrgUnitGroup('HIGH_RISK_FACILITY')", true, {}, { orgUnitGroups: ["HIGH_RISK_FACILITY"] });
eq("d2:inOrgUnitGroup('HIGH_RISK_FACILITY')", true, {}, { orgUnitGroups: { HIGH_RISK_FACILITY: ["OU1", "OU2"] }, orgUnit: "OU2" });
eq("d2:inOrgUnitGroup('HIGH_RISK_FACILITY')", false, {}, { orgUnitGroups: { HIGH_RISK_FACILITY: ["OU1"] }, orgUnit: "OU2" });

describe("d2:extractDataMatrixValue");
const gs = "\u001d";
const matrix = "]d20108901234567890" + gs + "17261231" + gs + "10LOT42" + gs + "21SER9";
check("gtin", evaluate("d2:extractDataMatrixValue('gtin', #{gs1})", { gs1: matrix }), "08901234567890");
check("expiration date", evaluate("d2:extractDataMatrixValue('expiration date', #{gs1})", { gs1: matrix }), "261231");
check("lot number", evaluate("d2:extractDataMatrixValue('lot number', #{gs1})", { gs1: matrix }), "LOT42");
check("AI 21", evaluate("d2:extractDataMatrixValue('21', #{gs1})", { gs1: matrix }), "SER9");
check("missing key", evaluate("d2:extractDataMatrixValue('production date', #{gs1})", { gs1: matrix }), null);

describe("d2 z-score functions");
// Median values give z = 0
eq("d2:zScoreWFA(0, 3.3464, 'M')", 0);
eq("d2:zScoreWFA(0, 3.2322, 'F')", 0);
eq("d2:zScoreHFA(24, 87.1161, 'male')", 0);
eq("d2:zScoreWFH(45, 2.441, 'M')", 0);
check("WFH girl at median 45 cm", evaluate("d2:zScoreWFH(45, 2.4607, 'female')"), 0);
check("WFA boy 12 months, 9.6 kg", typeof evaluate("d2:zScoreWFA(12, 9.6, 'M')"), "number");
check("WFA low weight is negative", evaluate("d2:zScoreWFA(12, 6.5, 'M')") < -2, true);
check("WFA high weight is positive", evaluate("d2:zScoreWFA(12, 12.5, 'M')") > 2, true);
check("WFA 120 months supported", typeof evaluate("d2:zScoreWFA(120, 30, 'F')"), "number");
check("WFA 121 months out of range", evaluate("d2:zScoreWFA(121, 30, 'F')"), null);
check("WFA decimal age", evaluate("d2:zScoreWFA(12.5, 9, 'F')"), null);
check("HFA 228 months supported", typeof evaluate("d2:zScoreHFA(228, 170, 'M')"), "number");
check("WFH 120 cm supported", typeof evaluate("d2:zScoreWFH(120, 22, 'M')"), "number");
check("WFH 44 cm out of range", evaluate("d2:zScoreWFH(44, 2, 'M')"), null);
check("WFH interpolation", typeof evaluate("d2:zScoreWFH(65.37, 7.2, 'F')"), "number");
check("extreme low is below -3", evaluate("d2:zScoreWFA(6, 3, 'M')") < -3, true);
check("missing sex gives no result", evaluate("d2:zScoreWFA(6, 7, A{sex})", { sex: { valueType: "TEXT" } }), null);
check("zero weight gives no result", evaluate("d2:zScoreWFA(6, #{w}, 'M')", { w: { valueType: "NUMBER" } }), null);
{
  // Compare with an independent computation from the table for one known row:
  // boys WFA 12 months: L -0.1600954? we simply check monotonicity and rounding to 2 decimals.
  const z = evaluate("d2:zScoreWFA(12, 8.9, 'M')");
  check("rounded to 2 decimals", Math.abs(z * 100 - Math.round(z * 100)) < 1e-9, true);
}

// ------------------------------------------------------------------ real-world conditions
describe("Real-world rule conditions");
check("low birth weight", evaluateCondition("d2:hasValue(#{weight}) && #{weight} < 2.5", { weight: 2.1 }), true);
check("low birth weight, missing weight", evaluateCondition("d2:hasValue(#{weight}) && #{weight} < 2.5", { weight: { valueType: "NUMBER" } }), false);
check("0-2 months", evaluateCondition("#{age_days} <= 60", { age_days: 45 }), true);
check("0-2 months, 61 days", evaluateCondition("#{age_days} <= 60", { age_days: 61 }), false);
check("older than 28 days", evaluateCondition("d2:daysBetween(A{dob}, V{current_date}) > 28", { dob: "2026-12-01" }, { currentDate: "2026-12-30" }), true);
check("original sample expression", evaluateCondition('( d2:hasValue(#{Age}) && #{Age} >= 18 )||(d2:hasValue(#{BMI}) && #{BMI} > 25 && A{Gender} == "Male")', { Age: 25, BMI: 28, Gender: "Male" }), true);
check("gestational age in weeks", evaluate("d2:floor( d2:daysBetween(#{lastMenstrualDate},V{event_date}) / 7 )", { lastMenstrualDate: "2026-01-01", event_date: "2026-03-01" }), 8);
check("non-boolean result is not a true condition", evaluateCondition("#{count}", { count: 3 }), false);
check("if-style usage", (() => { if (evaluateCondition("#{age_days} <= 60", { age_days: 10 })) return "young"; return "older"; })(), "young");

// ------------------------------------------------------------------ errors and cache
describe("Errors and caching");
checkThrows("unbalanced parenthesis", () => evaluate("(1 + 2"), RuleExpressionError);
checkThrows("unknown character", () => evaluate("1 @ 2"), RuleExpressionError);
checkThrows("empty expression", () => evaluate(""), RuleExpressionError);
checkThrows("unknown function", () => evaluate("d2:doesNotExist(1)"));
checkThrows("wrong argument count", () => evaluate("d2:ceil(1, 2)"));
check("tryEvaluate reports error", tryEvaluate("1 +").ok, false);
check("tryEvaluate returns value", tryEvaluate("1 + 1").value, 2);
const before = parse("1 + 2");
check("parsed AST is cached", parse("1 + 2") === before, true);
check("37 d2 functions registered", listFunctions().length, 37);

describe("Variable names with spaces and other characters");
{
  const vars = {
    "Age in numbers": { value: 45, valueType: "INTEGER" },
    "Date of birth": { value: "2026-12-01", valueType: "DATE" },
    "V{custom value (1)}": "built-in",
    "C{Max / limit}": 90,
    "stage.field-name": 7,
    "Mother's weight (kg)": 60,
    "Age  in numbers": 100,
    " padded ": 1,
    Age: 2
  };
  eq("#{Age in numbers}", 45, vars);
  eq("A{Date of birth}", "2026-12-01", vars);
  eq("V{custom value (1)}", "built-in", vars);
  eq("C{Max / limit}", 90, vars);
  eq("#{stage.field-name} + C{Max / limit}", 97, vars);
  eq("#{Mother's weight (kg)}", 60, vars);
  eq("#{Age  in numbers}", 100, vars);
  eq("#{ padded }", 1, vars);
  eq("#{age in numbers}", null, vars);
  eq("#{Age in numbers}", 12, { "#{Age in numbers}": 12 });
  eq("#{Age in numbers}", 12, { "#{Age in numbers}": 12, "Age in numbers": 3 });
  eq("A{Date of birth}", "2020-01-01", { "A{Date of birth}": "2020-01-01" });
  eq("d2:hasValue('Age in numbers') && d2:hasValue(#{Age in numbers})", true, vars);
  eq("d2:count('Age in numbers') + d2:maxValue('Age in numbers')", 46, vars);
  eq("#{Age in numbers}", 0, { "Age in numbers": { valueType: "NUMBER" } });
  check("lexer keeps the whole variable name", parse("#{a.b-c/d (e)}").value, "a.b-c/d (e)");
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) {
  console.log("\nFailures:");
  failures.forEach(failure => console.log("  " + failure));
  process.exit(1);
}
