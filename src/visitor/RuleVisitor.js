import { BaseVisitor } from "../parser/index.js";

import {
  visitOrExpression,
  visitAndExpression
} from "./expressions/LogicalVisitor.js";

import {
  visitComparisonExpression,
  visitVariable,
  visitComparisonOperator
} from "./expressions/ComparisonVisitor.js";

import {
  visitAdditiveExpression,
  visitMultiplicativeExpression,
  visitUnaryExpression
} from "./expressions/ArithmeticVisitor.js";

import { visitLiteral } from "./expressions/LiteralVisitor.js";
import { visitFunctionCall } from "./expressions/FunctionVisitor.js";

class RuleVisitor extends BaseVisitor {
  constructor() {
    super();
    this.validateVisitor();
  }

  program(ctx) {
    return this.visit(ctx.orExpression[0]);
  }

  orExpression(ctx) {
    return visitOrExpression(ctx, this);
  }

  andExpression(ctx) {
    return visitAndExpression(ctx, this);
  }

  comparisonExpression(ctx) {
    return visitComparisonExpression(ctx, this);
  }

  additiveExpression(ctx) {
    return visitAdditiveExpression(ctx, this);
  }

  multiplicativeExpression(ctx) {
    return visitMultiplicativeExpression(ctx, this);
  }

  unaryExpression(ctx) {
    return visitUnaryExpression(ctx, this);
  }

  primaryExpression(ctx) {
    if (ctx.literal) {
      return this.visit(ctx.literal[0]);
    }

    if (ctx.variable) {
      return this.visit(ctx.variable[0]);
    }

    if (ctx.functionCall) {
      return this.visit(ctx.functionCall[0]);
    }

    // Parenthesised sub-expression
    return this.visit(ctx.orExpression[0]);
  }

  variable(ctx) {
    return visitVariable(ctx);
  }

  comparisonOperator(ctx) {
    return visitComparisonOperator(ctx);
  }

  literal(ctx) {
    return visitLiteral(ctx);
  }

  functionCall(ctx) {
    return visitFunctionCall(ctx, this);
  }
}

export default RuleVisitor;
