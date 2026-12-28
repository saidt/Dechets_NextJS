/**
 * Column filter operators, shared by server lists (prismaUtils) and in-memory lists
 * (localData): "=X", "<>X", ">=X", "<=X", ">X", "<X"; no operator keeps the default
 * match (contains, equals or that day). In text, % or * is a wildcard (like).
 */

/** Comparison operators a column filter value can start with. */
export type FilterOperator = '>=' | '<=' | '<>' | '>' | '<' | '=';

export type ParsedFilter = { op: FilterOperator | null; value: string };

/**
 * Splits a column filter value into its operator and value:
 * ">=01/10/2026" → { op: '>=', value: '01/10/2026' }; "ABC" → { op: null, value: 'ABC' }.
 * Two-character operators are checked first, so ">=" is not read as ">".
 * * is the same wildcard as % (as in Windows / Excel searches): "COUR*" = "COUR%".
 */
export function parseFilterOperator(text: string): ParsedFilter {
  const trimmed = text.trim().replace(/\*/g, '%');
  for (const op of ['>=', '<=', '<>', '>', '<', '='] as FilterOperator[]) {
    if (trimmed.startsWith(op)) {
      return { op, value: trimmed.slice(op.length).trim() };
    }
  }
  return { op: null, value: trimmed };
}

/** A "like" pattern (% = any text) as a case-insensitive, whole-text RegExp. */
export function likeToRegExp(pattern: string): RegExp {
  const escaped = pattern.split('%').map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`^${escaped.join('.*')}$`, 'i');
}

/**
 * A column filter expression, written as in SQL: terms joined by OR and AND, NOT before
 * a term or a group, parentheses; AND binds tighter than OR. Keywords are whole words,
 * in any case (or / Or / OR). |, & and ! are kept as short forms (filters saved with them
 * still work).
 *   "=CM OR =KM OR COUR%"            one of these
 *   ">=01/10/2026 AND <=31/10/2026"  between two dates
 *   "(C0% OR COUR%) AND <>COUR100"   grouping
 *   "NOT (C0% OR COUR%)"             neither
 * Each term is read by parseFilterOperator; "<>" with % is "not like".
 * OR / AND are keywords only after a space (or a group): "OR" or "ORANGE" alone are values,
 * and NOT only at the start of a term. A value with the word itself is written with a
 * backslash: "FIL \OR CUIVRE"; likewise \| \& \( \) \! \\ for those characters.
 * "(" opens a group only at the start of a term and ")" closes one only inside a group,
 * so values like "Sac (25 kg)" still read as plain text; so does "(25 kg) sac", where
 * text follows the group.
 */
export type FilterExpr =
  | { kind: 'term'; filter: ParsedFilter }
  | { kind: 'and' | 'or'; items: FilterExpr[] }
  | { kind: 'not'; item: FilterExpr };

const SPECIAL = new Set(['|', '&', '(', ')', '!', '\\']);

/** OR / AND / NOT as a whole word at the start of the text (followed by a space, "(" or the end). */
const KEYWORD = /^(or|and|not)(?=[\s(]|$)/i;

/**
 * Parses a column filter text into an expression tree. Empty terms are dropped;
 * returns null when nothing is left. A missing ")" is taken as the end of the text.
 */
export function parseFilterExpression(text: string): FilterExpr | null {
  let pos = 0;
  let depth = 0;

  const skipSpaces = () => { while (pos < text.length && /\s/.test(text[pos])) pos++; };

  /** The keyword (lower case) starting at i, or null. */
  const keywordAt = (i: number): string | null => {
    const m = KEYWORD.exec(text.slice(i));
    return m ? m[1].toLowerCase() : null;
  };

  /** Moves past an OR (word or |) / AND (word or &) / NOT (word or !) at pos; false if none. */
  const take = (word: 'or' | 'and' | 'not', symbol: string): boolean => {
    if (text[pos] === symbol) { pos++; return true; }
    if (keywordAt(pos) === word) { pos += word.length; return true; }
    return false;
  };

  const term = (): FilterExpr | null => {
    let raw = '';
    while (pos < text.length) {
      const c = text[pos];
      if (c === '\\' && pos + 1 < text.length) {
        if (SPECIAL.has(text[pos + 1])) {
          raw += text[pos + 1];
          pos += 2;
          continue;
        }
        const word = KEYWORD.exec(text.slice(pos + 1));
        if (word) { // \OR, \AND, \NOT: the word itself
          raw += word[1];
          pos += 1 + word[1].length;
          continue;
        }
      }
      if (c === '|' || c === '&' || (c === ')' && depth > 0)) break;
      if (/\s/.test(c)) {
        // A space before OR / AND ends the term
        let next = pos;
        while (next < text.length && /\s/.test(text[next])) next++;
        const word = keywordAt(next);
        if (word === 'or' || word === 'and') break;
      }
      raw += c;
      pos++;
    }
    const filter = parseFilterOperator(raw);
    return filter.value === '' ? null : { kind: 'term', filter };
  };

  const primary = (): FilterExpr | null => {
    skipSpaces();
    if (take('not', '!')) {
      const negated = primary();
      return negated === null ? null : { kind: 'not', item: negated };
    }
    if (text[pos] === '(') {
      pos++;
      depth++;
      const inner = orExpr();
      skipSpaces();
      if (text[pos] === ')') pos++;
      depth--;
      return inner;
    }
    return term();
  };

  const join = (kind: 'and' | 'or', items: (FilterExpr | null)[]): FilterExpr | null => {
    const kept = items.filter((i): i is FilterExpr => i !== null);
    if (kept.length === 0) return null;
    return kept.length === 1 ? kept[0] : { kind, items: kept };
  };

  const andExpr = (): FilterExpr | null => {
    const items = [primary()];
    skipSpaces();
    while (take('and', '&')) {
      items.push(primary());
      skipSpaces();
    }
    return join('and', items);
  };

  const orExpr = (): FilterExpr | null => {
    const items = [andExpr()];
    skipSpaces();
    while (take('or', '|')) {
      items.push(andExpr());
      skipSpaces();
    }
    return join('or', items);
  };

  const result = orExpr();
  if (pos < text.length) {
    // Text after a group ("(25 kg) sac"): not an expression, the whole text is one value
    const filter = parseFilterOperator(text.replace(/\\([|&()!\\]|(?:or|and|not)(?=[\s(]|$))/gi, '$1'));
    return filter.value === '' ? null : { kind: 'term', filter };
  }
  return result;
}
