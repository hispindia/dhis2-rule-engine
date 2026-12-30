import { createToken } from "chevrotain";

const AND = createToken({
  name: "AND",
  pattern: /&&/
});

const OR = createToken({
  name: "OR",
  pattern: /\|\|/
});

// Word forms accepted by the DHIS2 expression language
const AndWord = createToken({
  name: "AndWord",
  pattern: /and\b/
});

const OrWord = createToken({
  name: "OrWord",
  pattern: /or\b/
});

const Not = createToken({
  name: "Not",
  pattern: /!/
});

const NotWord = createToken({
  name: "NotWord",
  pattern: /not\b/
});

export default {
  AND,
  OR,
  AndWord,
  OrWord,
  Not,
  NotWord
};
