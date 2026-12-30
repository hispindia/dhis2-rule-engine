import { CstParser, EOF } from "chevrotain";
import tokens from "../lexer/tokens/index.js";

import { tokenGroups } from "../lexer/tokens/index.js";

/**
 * Grammar of the DHIS2 program rule expression language:
 *
 *   orExpression         = andExpression ( ( '||' | 'or' ) andExpression )*
 *   andExpression        = comparisonExpression ( ( '&&' | 'and' ) comparisonExpression )*
 *   comparisonExpression = additiveExpression ( comparisonOperator additiveExpression )?
 *   additiveExpression   = multiplicativeExpression ( ( '+' | '-' ) multiplicativeExpression )*
 *   multiplicativeExpression = unaryExpression ( ( '*' | '/' | '%' ) unaryExpression )*
 *   unaryExpression      = ( '-' | '!' | 'not' ) unaryExpression | primaryExpression
 *   primaryExpression    = literal | variable | functionCall | '(' orExpression ')'
 *   functionCall         = 'd2:' FunctionName '(' ( orExpression ( ',' orExpression )* )? ')'
 */
class RuleParser extends CstParser {
  constructor() {
    super(tokens)

    const $ = this;

    const { variables, functions, comparison, literals, logical, arithmetic } = tokenGroups;

    $.RULE('program', () => {
      $.SUBRULE($.orExpression);
      $.CONSUME(EOF);
    });

    $.RULE('orExpression', () => {
      $.SUBRULE($.andExpression);
      $.MANY(() => {
        $.OR([
          { ALT: () => $.CONSUME(logical.OR) },
          { ALT: () => $.CONSUME(logical.OrWord) }
        ]);
        $.SUBRULE2($.andExpression);
      });
    })

    $.RULE('andExpression', () => {
      $.SUBRULE($.comparisonExpression);
      $.MANY(() => {
        $.OR([
          { ALT: () => $.CONSUME(logical.AND) },
          { ALT: () => $.CONSUME(logical.AndWord) }
        ]);
        $.SUBRULE2($.comparisonExpression);
      });
    })

    $.RULE('comparisonExpression', () => {
      $.SUBRULE($.additiveExpression);
      $.OPTION(() => {
        $.SUBRULE($.comparisonOperator);
        $.SUBRULE2($.additiveExpression);
      });
    });

    $.RULE('additiveExpression', () => {
      $.SUBRULE($.multiplicativeExpression);
      $.MANY(() => {
        $.OR([
          { ALT: () => $.CONSUME(arithmetic.Plus) },
          { ALT: () => $.CONSUME(arithmetic.Minus) }
        ]);
        $.SUBRULE2($.multiplicativeExpression);
      });
    });

    $.RULE('multiplicativeExpression', () => {
      $.SUBRULE($.unaryExpression);
      $.MANY(() => {
        $.OR([
          { ALT: () => $.CONSUME(arithmetic.Multiply) },
          { ALT: () => $.CONSUME(arithmetic.Divide) },
          { ALT: () => $.CONSUME(arithmetic.Modulo) }
        ]);
        $.SUBRULE2($.unaryExpression);
      });
    });

    $.RULE('unaryExpression', () => {
      $.OR([
        {
          ALT: () => {
            $.OR2([
              { ALT: () => $.CONSUME(arithmetic.Minus) },
              { ALT: () => $.CONSUME(logical.Not) },
              { ALT: () => $.CONSUME(logical.NotWord) }
            ]);
            $.SUBRULE($.unaryExpression);
          }
        },
        { ALT: () => $.SUBRULE($.primaryExpression) }
      ]);
    });

    $.RULE('primaryExpression', () => {
      $.OR([
        { ALT: () => $.SUBRULE($.literal) },
        { ALT: () => $.SUBRULE($.variable) },
        { ALT: () => $.SUBRULE($.functionCall) },
        {
          ALT: () => {
            $.CONSUME(arithmetic.LeftParenthesis);
            $.SUBRULE($.orExpression);
            $.CONSUME(arithmetic.RightParenthesis);
          }
        }
      ]);
    });

    $.RULE("variable", () => {
      $.OR([
        { ALT: () => $.CONSUME(variables.Attribute) },
        { ALT: () => $.CONSUME(variables.BuiltInVariable) },
        { ALT: () => $.CONSUME(variables.Constant) },
        { ALT: () => $.CONSUME(variables.DataElement) },
      ]);
    });

    $.RULE('literal', () => {
      $.OR([
        { ALT: () => $.CONSUME(literals.NumberLiteral) },
        { ALT: () => $.CONSUME(literals.StringLiteral) },
        { ALT: () => $.CONSUME(literals.BooleanLiteral) },
        { ALT: () => $.CONSUME(literals.NullLiteral) },
      ]);
    });

    $.RULE('comparisonOperator', () => {
      $.OR([
        { ALT: () => $.CONSUME(comparison.GreaterThanEqual) },
        { ALT: () => $.CONSUME(comparison.GreaterThan) },
        { ALT: () => $.CONSUME(comparison.LessThanEqual) },
        { ALT: () => $.CONSUME(comparison.LessThan) },
        { ALT: () => $.CONSUME(comparison.Equal) },
        { ALT: () => $.CONSUME(comparison.NotEqual) },
      ]);
    });

    $.RULE("functionCall", () => {
      $.CONSUME(functions.D2Prefix);
      $.CONSUME(functions.FunctionName);
      $.CONSUME(arithmetic.LeftParenthesis);
      $.OPTION(() => {
        $.SUBRULE($.orExpression);
        $.MANY(() => {
          $.CONSUME(arithmetic.Comma);
          $.SUBRULE2($.orExpression);
        });
      });
      $.CONSUME(arithmetic.RightParenthesis);
    });

    this.performSelfAnalysis();
  }
}

export default RuleParser;
