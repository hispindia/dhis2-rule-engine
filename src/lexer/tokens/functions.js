import { createToken } from "chevrotain";

export const D2Prefix = createToken({
  name: "D2Prefix",
  pattern: /d2:/
});

export const FunctionName = createToken({
  name: "FunctionName",
  pattern: /[a-zA-Z][a-zA-Z0-9_]*/
});

export default {
  D2Prefix,
  FunctionName
};