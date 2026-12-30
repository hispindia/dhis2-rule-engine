import { Lexer } from "chevrotain";
import tokens from "./tokens/index.js";

export const lexer = new Lexer(tokens);