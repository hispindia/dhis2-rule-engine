# dhis2-rule-engine

Evaluates DHIS2 program rule expressions. Works in Node.js 18+, browsers and React Native.

## Install

```bash
npm install dhis2-rule-engine
# or from the tarball: npm install ./dhis2-rule-engine-1.2.0.tgz
# or from git: npm install git+https://github.com/your-org/dhis2-rule-engine.git
```

## Evaluate

```js
import { evaluate, evaluateCondition } from "dhis2-rule-engine";
// CommonJS: const { evaluate, evaluateCondition } = require("dhis2-rule-engine");

evaluate("d2:daysBetween(A{Date of birth}, V{current_date})", {
  "Date of birth": "2026-12-01"
}, { currentDate: "2026-12-30" }); // 29

if (evaluateCondition("#{Age in numbers} <= 60", { "Age in numbers": 29 })) {
  console.log("0-2 months");
}
```

- `evaluate(expression, variables = {}, options = {})` returns the result: a number, string, boolean or `null`.
- `evaluateCondition(expression, variables = {}, options = {})` returns `true` only if the result is exactly `true`.
- `tryEvaluate(expression, variables = {}, options = {})` returns `{ ok, value, error }` instead of throwing.
- An invalid expression throws a `RuleExpressionError`. Parsed expressions are cached.
- Also exported: `parse`, `clearParseCache`, `listFunctions`, `Evaluator`, `RuleExpressionError`.

## Variables

```js
const variables = {
  "Age in numbers": 29,                          // #{Age in numbers}
  "A{Date of birth}": "2026-12-01",              // full form is also accepted
  weight: { value: "2.1", valueType: "NUMBER" }, // with a type
  weightHistory: { value: 3, candidates: [2.1, 2.5, 3], eventDate: "2026-12-20" }
};
```

A name is everything between `{` and `}` in `#{...}`, `A{...}`, `V{...}` and `C{...}`. It can contain
spaces, dots, hyphens and other characters, and is looked up exactly. The full key, such as
`"#{Age in numbers}"`, is checked before the plain name. `candidates` are the values used by
`d2:count*`, `d2:maxValue` and `d2:minValue`; `eventDate` is returned by `d2:lastEventDate`.

## Options

`options` is optional (`{}` by default). `evaluate`, `evaluateCondition` and `tryEvaluate` accept the same keys.

| Key | Default | Meaning |
| --- | --- | --- |
| `valueTypes` | none | Object of variable name to type, e.g. `{ age: "INTEGER" }`. Used when the variable entry has no `valueType`. |
| `currentDate` | today's UTC date | `yyyy-MM-dd` used for `V{current_date}` when `variables` does not supply it. |
| `constants` | none | Values for `C{name}`, checked before `variables`. |
| `builtInVariables` | none | Values for `V{name}`, checked before `variables`. |
| `missingAsNull` | `false` | If `true`, a variable whose `value` is explicitly `null` stays `null` instead of getting its default. |
| `userRoles` | `[]` | Role IDs of the current user; used by `d2:hasUserRole`. |
| `userGroups` | `[]` | User group IDs of the current user; used by `d2:inUserGroup`. |
| `orgUnitGroups` | none | Array of groups of the current organisation unit, or `{ group: [orgUnitId, ...] }`. Used by `d2:inOrgUnitGroup`. |
| `orgUnit` | `org_unit` variable | Current organisation unit ID for the object form of `orgUnitGroups`. |
| `eventHistory` | `{}` | Per variable: an array of values, or `{ values, lastEventDate }`. Used by `d2:count`, `d2:countIfValue`, `d2:countIfZeroPos`, `d2:maxValue`, `d2:minValue` and `d2:lastEventDate`. |

```js
evaluateCondition(
  "d2:daysBetween(A{dob}, V{current_date}) > 28 && #{visits} == 0",
  { dob: "2026-12-01" },
  { currentDate: "2026-12-30", valueTypes: { visits: "INTEGER" } }
); // true
```

## Defaults

If a variable is missing or its value is `undefined`, `null` or `""`:

| Type | Default |
| --- | --- |
| number / integer | `0` |
| text | `''` |
| boolean | `false` |
| date / datetime | `''` |
| no declared type | `null` |

`d2:hasValue` and comparisons with `null` still treat such a variable as empty.

## d2 functions

| Function | Arguments | Result |
| --- | --- | --- |
| `d2:addDays` | (date, number) | date + days, `yyyy-MM-dd` |
| `d2:ceil` | (number) | rounds up |
| `d2:concatenate` | (object, ...) | joined string |
| `d2:condition` | ('boolean-expr', true-val, false-val) | evaluates the quoted expression with this engine and the same variables/options |
| `d2:contains` | (text, text, ...) | true if the first text contains all the substrings |
| `d2:containsItems` | (text, text, ...) | true if every item is an element of the comma-separated first text |
| `d2:count` | (sourcefield) | number of values of the variable in its history |
| `d2:countIfValue` | (sourcefield, text) | number of history values equal to the text |
| `d2:countIfZeroPos` | (sourcefield) | number of history values >= 0 |
| `d2:daysBetween` | (date, date) | days from the first to the second date |
| `d2:extractDataMatrixValue` | (key, value) | GS1 value for the key (`gtin`, `lot number`, `expiration date`, `serial number`, AI, ...) |
| `d2:floor` | (number) | rounds down |
| `d2:hasUserRole` | (user role) | true if `options.userRoles` contains it |
| `d2:hasValue` | (sourcefield) | true if the variable has a (raw) value |
| `d2:inOrgUnitGroup` | (text) | true if the current org unit is in the group |
| `d2:inUserGroup` | (text) | true if `options.userGroups` contains it (DHIS2 2.43) |
| `d2:lastEventDate` | (sourcefield) | event date of the previous value, or `null` |
| `d2:left` | (text, num-chars) | left part |
| `d2:length` | (text) | length |
| `d2:maxValue` | (sourcefield) | maximum over the history, or `null` |
| `d2:minValue` | (sourcefield) | minimum over the history, or `null` |
| `d2:minutesBetween` | (datetime, datetime) | minutes from the first to the second |
| `d2:modulus` | (number, number) | remainder |
| `d2:monthsBetween` | (date, date) | full months |
| `d2:oizp` | (number) | 1 if >= 0, else 0 |
| `d2:right` | (text, num-chars) | right part |
| `d2:round` | (number [, decimals]) | rounds halves up, e.g. `d2:round(1.25, 1)` = 1.3 |
| `d2:split` | (text, delimiter, element-num) | nth part (0-based), or `''` |
| `d2:substring` | (text, start, end) | 0-based, end exclusive: `d2:substring('ABCD', 1, 3)` = `BC` |
| `d2:validatePattern` | (text, regex) | true if the whole text matches |
| `d2:weeksBetween` | (date, date) | full weeks |
| `d2:yearsBetween` | (date, date) | full years |
| `d2:zing` | (number) | 0 if negative, else the value |
| `d2:zpvc` | (object, ...) | count of numeric values >= 0 |
| `d2:zScoreWFA` | (ageInMonths, weight, sex) | weight-for-age z-score |
| `d2:zScoreHFA` | (ageInMonths, height, sex) | length/height-for-age z-score |
| `d2:zScoreWFH` | (height, weight, sex) | weight-for-length/height z-score |

## Supported runtimes

Version 1.2.0 uses Chevrotain 13, which no longer depends on lodash-es. This removes the
known lodash vulnerabilities reported for the previous dependency, Chevrotain 11.
Chevrotain 13 uses a few newer JavaScript built-ins: `Object.groupBy`, `Object.hasOwn` and
`Array.prototype.at`. The package loads `src/polyfill.js` before Chevrotain in both the ESM and
CommonJS entries; it defines only the ones that are missing. The package therefore still
supports Node.js 18+, React Native and older browsers. The public API and expression
behaviour are unchanged.

## Development

```bash
npm install
npm test        # run tests
npm start       # run examples/basic.js
npm run build   # build the CommonJS entry
```

To publish: `npm login`, then `npm publish --access public`.

## License

MIT. The WHO z-score tables and GS1 identifiers are from the DHIS2 expression-parser under the
BSD 3-Clause License, Copyright (c) 2022, DHIS2. See [NOTICE](NOTICE).
