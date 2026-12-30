// Run with: npm start   (or: node examples/basic.js)
import { evaluate, evaluateCondition } from "../index.js";

const variables = {
  "Age in numbers": 25,
  weight: { value: "2.1", valueType: "NUMBER" },
  "Date of birth": { value: "2026-12-01", valueType: "DATE" }
};

console.log(evaluateCondition("#{Age in numbers} >= 18", variables)); // true
console.log(evaluateCondition("d2:hasValue(#{weight}) && #{weight} < 2.5", variables)); // true

const options = {
  currentDate: "2026-12-30",
  valueTypes: { ageindays: "INTEGER" }
};

console.log(evaluate("d2:daysBetween(A{Date of birth}, V{current_date})", variables, options)); // 29
console.log(evaluate("#{ageindays}", variables, options)); // 0
