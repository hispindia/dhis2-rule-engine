import { createToken } from "chevrotain";

// Variable tokens take everything up to the closing "}", exactly as written:
// spaces, dots, hyphens, slashes, parentheses and other characters are allowed,
// for example #{Age in numbers} or A{Date of birth}.
const Attribute = createToken({
  name: "Attribute",
  pattern: /A\{[^}]+\}/
});

const BuiltInVariable = createToken({
  name: "BuiltInVariable",
  pattern: /V\{[^}]+\}/
});

const Constant = createToken({
  name: "Constant",
  pattern: /C\{[^}]+\}/
});

const DataElement = createToken({
  name: "DataElement",
  pattern: /#\{[^}]+\}/
});

export default {
  Attribute,
  BuiltInVariable,
  Constant,
  DataElement
};