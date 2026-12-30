import RuleParser from "./RuleParser.js";

const parser = new RuleParser();

export const BaseVisitor = parser.getBaseCstVisitorConstructor();

export default parser;