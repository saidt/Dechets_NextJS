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
 * A column filter expression: terms joined by "|" (or) and "&" (and), grouped with
 * parentheses; "&" binds tighter than "|", as AND before OR in SQL.
 *   "=CM | =KM | COUR%"           one of these
 *   ">=01/10/2026 & <=31/10/2026" between two dates
 *   "(C0% | COUR%) & <>COUR100"   grouping
 *   "!(C0% | COUR%)"              not: "!" before a term or a group negates it
 * Each term is read by parseFilterOperator; "<>" with % is "not like".
 * A literal | & ( ) ! or \ in a value is written \| \& \( \) \! \\ ("!" only needs it
 * at the start of a term: "Attention!" reads as plain text).
 * "(" opens a group only at the start of a term and ")" closes one only inside a group,
 * so values like "Sac (25 kg)" still read as plain text; so does "(25 kg) sac", where
 * text follows the group.
 */
export type FilterExpr =
  | { kind: 'term'; filter: ParsedFilter }
  | { kind: 'and' | 'or'; items: FilterExpr[] }
  | { kind: 'not'; item: FilterExpr };

const SPECIAL = new Set(['|', '&', '(', ')', '!', '\\']);

/**
 * Parses a column filter text into an expression tree. Empty terms are dropped;
 * returns null when nothing is left. A missing ")" is taken as the end of the text.
 */
export function parseFilterExpression(text: string): FilterExpr | null {
  let pos = 0;
  let depth = 0;

  const skipSpaces = () => { while (pos < text.length && text[pos] === ' ') pos++; };

  const term = (): FilterExpr | null => {
    let raw = '';
    while (pos < text.length) {
      const c = text[pos];
      if (c === '\\' && pos + 1 < text.length && SPECIAL.has(text[pos + 1])) {
        raw += text[pos + 1];
        pos += 2;
        continue;
      }
      if (c === '|' || c === '&' || (c === ')' && depth > 0)) break;
      raw += c;
      pos++;
    }
    const filter = parseFilterOperator(raw);
    return filter.value === '' ? null : { kind: 'term', filter };
  };

  const primary = (): FilterExpr | null => {
    skipSpaces();
    if (text[pos] === '!') {
      pos++;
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
    while (text[pos] === '&') {
      pos++;
      items.push(primary());
      skipSpaces();
    }
    return join('and', items);
  };

  const orExpr = (): FilterExpr | null => {
    const items = [andExpr()];
    skipSpaces();
    while (text[pos] === '|') {
      pos++;
      items.push(andExpr());
      skipSpaces();
    }
    return join('or', items);
  };

  const result = orExpr();
  if (pos < text.length) {
    // Text after a group ("(25 kg) sac"): not an expression, the whole text is one value
    const filter = parseFilterOperator(text.replace(/\\([|&()!\\])/g, '$1'));
    return filter.value === '' ? null : { kind: 'term', filter };
  }
  return result;
}
