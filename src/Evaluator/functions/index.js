import addDays from "./d2/addDays.js";
import ceil from "./d2/ceil.js";
import concatenate from "./d2/concatenate.js";
import condition from "./d2/condition.js";
import contains from "./d2/contains.js";
import containsItems from "./d2/containsItems.js";
import count from "./d2/count.js";
import countIfValue from "./d2/countIfValue.js";
import countIfZeroPos from "./d2/countIfZeroPos.js";
import daysBetween from "./d2/daysBetween.js";
import extractDataMatrixValue from "./d2/extractDataMatrixValue.js";
import floor from "./d2/floor.js";
import hasUserRole from "./d2/hasUserRole.js";
import hasValue from "./d2/hasValue.js";
import inOrgUnitGroup from "./d2/inOrgUnitGroup.js";
import inUserGroup from "./d2/inUserGroup.js";
import lastEventDate from "./d2/lastEventDate.js";
import left from "./d2/left.js";
import length from "./d2/length.js";
import maxValue from "./d2/maxValue.js";
import minValue from "./d2/minValue.js";
import minutesBetween from "./d2/minutesBetween.js";
import modulus from "./d2/modulus.js";
import monthsBetween from "./d2/monthsBetween.js";
import oizp from "./d2/oizp.js";
import right from "./d2/right.js";
import round from "./d2/round.js";
import split from "./d2/split.js";
import substring from "./d2/substring.js";
import validatePattern from "./d2/validatePattern.js";
import weeksBetween from "./d2/weeksBetween.js";
import yearsBetween from "./d2/yearsBetween.js";
import zing from "./d2/zing.js";
import zpvc from "./d2/zpvc.js";
import zScoreHFA from "./d2/zScoreHFA.js";
import zScoreWFA from "./d2/zScoreWFA.js";
import zScoreWFH from "./d2/zScoreWFH.js";

// Each entry: { fn, minArgs, maxArgs, argTypes }
// argTypes describes how the evaluator prepares each argument:
//   'number'  - convert to number (null stays null)
//   'integer' - convert to integer
//   'string'  - convert to text (null stays null)
//   'any'     - pass the value as is
//   'raw'     - pass the raw value of a variable argument (before defaults), for d2:hasValue
//   'source'  - a program rule variable reference; history functions read its candidates
const define = (fn, minArgs, maxArgs, argTypes = []) => ({ fn, minArgs, maxArgs, argTypes });

const d2 = {
  addDays: define(addDays, 2, 2, ["any", "number"]),
  ceil: define(ceil, 1, 1, ["number"]),
  concatenate: define(concatenate, 1, Infinity, []),
  condition: define(condition, 3, 3, ["any", "any", "any"]),
  contains: define(contains, 2, Infinity, []),
  containsItems: define(containsItems, 2, Infinity, []),
  count: define(count, 1, 1, ["source"]),
  countIfValue: define(countIfValue, 2, 2, ["source", "any"]),
  countIfZeroPos: define(countIfZeroPos, 1, 1, ["source"]),
  daysBetween: define(daysBetween, 2, 2, ["any", "any"]),
  extractDataMatrixValue: define(extractDataMatrixValue, 2, 2, ["string", "string"]),
  floor: define(floor, 1, 1, ["number"]),
  hasUserRole: define(hasUserRole, 1, 1, ["string"]),
  hasValue: define(hasValue, 1, 1, ["raw"]),
  inOrgUnitGroup: define(inOrgUnitGroup, 1, 1, ["string"]),
  inUserGroup: define(inUserGroup, 1, 1, ["string"]),
  lastEventDate: define(lastEventDate, 1, 1, ["source"]),
  left: define(left, 2, 2, ["string", "integer"]),
  length: define(length, 1, 1, ["string"]),
  maxValue: define(maxValue, 1, 1, ["source"]),
  minValue: define(minValue, 1, 1, ["source"]),
  minutesBetween: define(minutesBetween, 2, 2, ["any", "any"]),
  modulus: define(modulus, 2, 2, ["number", "number"]),
  monthsBetween: define(monthsBetween, 2, 2, ["any", "any"]),
  oizp: define(oizp, 1, 1, ["number"]),
  right: define(right, 2, 2, ["string", "integer"]),
  round: define(round, 1, 2, ["number", "integer"]),
  split: define(split, 3, 3, ["string", "string", "integer"]),
  substring: define(substring, 2, 3, ["string", "integer", "integer"]),
  validatePattern: define(validatePattern, 2, 2, ["string", "string"]),
  weeksBetween: define(weeksBetween, 2, 2, ["any", "any"]),
  yearsBetween: define(yearsBetween, 2, 2, ["any", "any"]),
  zing: define(zing, 1, 1, ["number"]),
  zpvc: define(zpvc, 1, Infinity, []),
  zScoreHFA: define(zScoreHFA, 3, 3, ["number", "number", "any"]),
  zScoreWFA: define(zScoreWFA, 3, 3, ["number", "number", "any"]),
  zScoreWFH: define(zScoreWFH, 3, 3, ["number", "number", "any"])
};

const functions = {
  d2
};

export default functions;
