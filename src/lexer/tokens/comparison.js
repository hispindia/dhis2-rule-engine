import { createToken } from "chevrotain";

const GreaterThanEqual = createToken({
  name: "GreaterThanEqual",
  pattern: />=/
});

const GreaterThan = createToken({
  name: "GreaterThan",
  pattern: />/
});

const LessThanEqual = createToken({
  name: "LessThanEqual",
  pattern: /<=/
});

const LessThan = createToken({
  name: "LessThan",
  pattern: /</
});

const Equal = createToken({
  name: "Equal",
  pattern: /==/
});

const NotEqual = createToken({
  name: "NotEqual",
  pattern: /!=/
});

export default {
  GreaterThanEqual,
  GreaterThan,
  LessThanEqual,
  LessThan,
  Equal,
  NotEqual
};