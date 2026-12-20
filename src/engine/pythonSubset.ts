// A deliberately small Python interpreter for in-platform teaching exercises.
//
// It is NOT a complete Python implementation. It supports the constructs used
// by Vector Academy's Python lessons and nothing else. It never calls `eval`,
// never touches the DOM and cannot access the network or the filesystem.
//
// Supported subset:
//   print(), len(), range(), str(), int(), float(), sum(), min(), max(),
//   sorted(), round(), abs(), list(), dict(), enumerate()
//   numbers, strings, f-strings, lists, dictionaries, True/False/None
//   assignment (+=, -=, *=, /=), indexing, attribute access
//   if / elif / else, for, while, break, continue, return
//   def with parameters, defaults and return values
//   class with __init__, methods, instance fields and simple inheritance
//   common str/list/dict methods (upper, lower, split, strip, append, get, ...)
//
// Anything outside this subset produces a clear learner-facing error rather
// than silently doing the wrong thing.

export interface PythonRunOptions {
  /** Guard against accidental infinite loops. */
  maxSteps?: number;
}

export interface PythonRunResult {
  output: string;
  error?: string;
}

type Value = unknown;

class PythonError extends Error {}

type Token = {
  kind: "num" | "str" | "fstr" | "name" | "op" | "punc" | "eof";
  value: string;
};

type Expr =
  | { k: "lit"; v: Value }
  | { k: "name"; n: string }
  | { k: "list"; items: Expr[] }
  | { k: "dict"; items: Array<[Expr, Expr]> }
  | { k: "unary"; op: string; x: Expr }
  | { k: "binary"; op: string; a: Expr; b: Expr }
  | { k: "call"; callee: Expr; args: Expr[]; kwargs: Array<[string, Expr]> }
  | { k: "index"; obj: Expr; idx: Expr }
  | { k: "attr"; obj: Expr; n: string };

type Stmt =
  | { k: "expr"; expr: Expr; line: number }
  | { k: "assign"; target: Expr; op: string; expr: Expr; line: number }
  | {
      k: "if";
      branches: Array<{ cond: Expr; body: Stmt[] }>;
      elseBody: Stmt[];
      line: number;
    }
  | { k: "for"; target: Expr; iter: Expr; body: Stmt[]; line: number }
  | { k: "while"; cond: Expr; body: Stmt[]; line: number }
  | {
      k: "def";
      name: string;
      params: string[];
      defaults: Expr[];
      body: Stmt[];
      line: number;
    }
  | { k: "class"; name: string; bases: Expr[]; body: Stmt[]; line: number }
  | { k: "return"; expr?: Expr; line: number }
  | { k: "break"; line: number }
  | { k: "continue"; line: number };

type Flow =
  | { k: "normal" }
  | { k: "return"; v: Value }
  | { k: "break" }
  | { k: "continue" };

interface PyFunction {
  kind: "function";
  name: string;
  params: string[];
  defaults: Expr[];
  body: Stmt[];
  closure: Env;
}

interface PyClass {
  kind: "class";
  name: string;
  bases: Value[];
  methods: Map<string, PyFunction>;
}

interface PyInstance {
  kind: "instance";
  cls: PyClass;
  fields: Map<string, Value>;
}

interface Builtin {
  kind: "builtin";
  name: string;
  call: (args: Value[], kwargs: Record<string, Value>, rt: Runtime) => Value;
}

interface BoundMethod {
  kind: "bound";
  fn: Callable;
  self: Value;
}

type Callable = PyFunction | PyClass | Builtin | BoundMethod;

function isRecord(v: Value): v is Record<string, Value> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isCallable(v: Value): v is Callable {
  return (
    typeof v === "object" &&
    v !== null &&
    (v as { kind?: string }).kind !== undefined &&
    ["function", "class", "builtin", "bound", "detail"].includes(
      String((v as { kind: string }).kind),
    )
  );
}

function display(v: Value): string {
  if (v === null || v === undefined) return "None";
  if (typeof v === "boolean") return v ? "True" : "False";
  if (typeof v === "string") return v;
  if (typeof v === "number") return String(v);
  if (Array.isArray(v)) return `[${v.map(display).join(", ")}]`;
  if (isRecord(v) && (v as { kind?: string }).kind === "instance") {
    const inst = v as unknown as PyInstance;
    return `<${inst.cls.name} object>`;
  }
  if (isRecord(v)) {
    return `{${Object.entries(v)
      .map(([key, val]) => `${JSON.stringify(key)}: ${display(val)}`)
      .join(", ")}}`;
  }
  if (isCallable(v) && v.kind === "function") return `<function ${v.name}>`;
  if (isCallable(v) && v.kind === "class") return `<class ${v.name}>`;
  return String(v);
}

function truthy(v: Value): boolean {
  if (v === null || v === undefined || v === false) return false;
  if (typeof v === "number") return v !== 0;
  if (typeof v === "string") return v.length > 0;
  if (Array.isArray(v)) return v.length > 0;
  if (isRecord(v)) return Object.keys(v).length > 0;
  return true;
}

function unescape(text: string): string {
  return text
    .replace(/\\n/g, "\n")
    .replace(/\\t/g, "\t")
    .replace(/\\r/g, "\r")
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, "\\");
}

function tokenizeExpression(source: string): Token[] {
  const tokens: Token[] = [];
  const pattern =
    /\s*(?:(f|r)?"((?:\\.|[^"\\])*)"|(f|r)?'((?:\\.|[^'\\])*)'|(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|(\*\*|\/\/|==|!=|<=|>=|\+=|-=|\*=|\/=|[-+*\/%<>()\[\]{},:.])|(.))/gy;
  let index = 0;
  while (index < source.length) {
    pattern.lastIndex = index;
    const match = pattern.exec(source);
    if (!match) break;
    index = pattern.lastIndex;
    if (match[1] !== undefined || match[2] !== undefined) {
      tokens.push({
        kind: match[1] === "f" ? "fstr" : "str",
        value: unescape(match[2] ?? ""),
      });
    } else if (match[3] !== undefined || match[4] !== undefined) {
      tokens.push({
        kind: match[3] === "f" ? "fstr" : "str",
        value: unescape(match[4] ?? ""),
      });
    } else if (match[5] !== undefined) {
      tokens.push({ kind: "num", value: match[5] });
    } else if (match[6] !== undefined) {
      tokens.push({ kind: "name", value: match[6] });
    } else if (match[7] !== undefined) {
      tokens.push({ kind: "op", value: match[7] });
    } else if (match[8] !== undefined) {
      tokens.push({ kind: "punc", value: match[8] });
    } else {
      throw new PythonError(`Unsupported character "${match[9]}" in expression`);
    }
  }
  tokens.push({ kind: "eof", value: "" });
  return tokens;
}

const PRECEDENCE: Record<string, number> = {
  or: 1,
  and: 2,
  "==": 3,
  "!=": 3,
  "<": 3,
  "<=": 3,
  ">": 3,
  ">=": 3,
  in: 3,
  not: 3,
  "+": 4,
  "-": 4,
  "*": 5,
  "/": 5,
  "//": 5,
  "%": 5,
  "**": 6,
};

class ExpressionParser {
  private tokens: Token[];
  private pos = 0;

  constructor(source: string) {
    this.tokens = tokenizeExpression(source);
  }

  parse(): Expr {
    const expr = this.parseBinary(0);
    if (this.peek().kind !== "eof") {
      throw new PythonError(`Unexpected token "${this.peek().value}"`);
    }
    return expr;
  }

  private peek(): Token {
    return this.tokens[this.pos];
  }

  private take(): Token {
    const token = this.tokens[this.pos++];
    return token;
  }

  private matchValue(value: string): boolean {
    if (this.peek().value === value) {
      this.pos++;
      return true;
    }
    return false;
  }

  private expectValue(value: string): void {
    if (!this.matchValue(value)) {
      throw new PythonError(`Expected "${value}" but found "${this.peek().value || "end of line"}"`);
    }
  }

  private parseBinary(minPrec: number): Expr {
    let left = this.parsePrefix();
    while (true) {
      const token = this.peek();
      let op = token.value;
      if (token.kind === "name" && op === "not" && this.tokens[this.pos + 1]?.value === "in") {
        op = "not in";
        this.pos += 2;
      } else {
        if (token.kind !== "op" && token.kind !== "name") break;
        const prec = PRECEDENCE[op];
        if (prec === undefined || prec < minPrec) break;
        this.pos++;
      }
      const prec = PRECEDENCE[op];
      if (prec === undefined) break;
      const right = this.parseBinary(prec + 1);
      left = { k: "binary", op, a: left, b: right };
    }
    return left;
  }

  private parsePrefix(): Expr {
    const token = this.take();
    if (token.kind === "num") return this.parsePostfix({ k: "lit", v: Number(token.value) });
    if (token.kind === "str") return this.parsePostfix({ k: "lit", v: token.value });
    if (token.kind === "fstr") return this.parsePostfix({ k: "lit", v: { fstring: token.value } });
    if (token.value === "-" || token.value === "+" || token.value === "not") {
      return { k: "unary", op: token.value, x: this.parseBinary(7) };
    }
    if (token.value === "(") {
      const inner = this.parseBinary(0);
      this.expectValue(")");
      return this.parsePostfix(inner);
    }
    if (token.value === "[") {
      const items: Expr[] = [];
      while (this.peek().value !== "]") {
        items.push(this.parseBinary(0));
        if (!this.matchValue(",")) break;
      }
      this.expectValue("]");
      return this.parsePostfix({ k: "list", items });
    }
    if (token.value === "{") {
      const items: Array<[Expr, Expr]> = [];
      while (this.peek().value !== "}") {
        const key = this.parseBinary(0);
        this.expectValue(":");
        const value = this.parseBinary(0);
        items.push([key, value]);
        if (!this.matchValue(",")) break;
      }
      this.expectValue("}");
      return this.parsePostfix({ k: "dict", items });
    }
    if (token.kind === "name") {
      if (token.value === "True") return { k: "lit", v: true };
      if (token.value === "False") return { k: "lit", v: false };
      if (token.value === "None") return { k: "lit", v: null };
      return this.parsePostfix({ k: "name", n: token.value });
    }
    throw new PythonError(`Unexpected token "${token.value || "end of line"}"`);
  }

  private parsePostfix(base: Expr): Expr {
    let expr = base;
    while (true) {
      if (this.matchValue(".")) {
        const name = this.take();
        if (name.kind !== "name") throw new PythonError("Expected an attribute name");
        expr = { k: "attr", obj: expr, n: name.value };
        continue;
      }
      if (this.matchValue("(")) {
        const args: Expr[] = [];
        const kwargs: Array<[string, Expr]> = [];
        while (this.peek().value !== ")") {
          if (
            this.peek().kind === "name" &&
            this.tokens[this.pos + 1]?.value === "="
          ) {
            const key = this.take().value;
            this.take();
            kwargs.push([key, this.parseBinary(0)]);
          } else {
            args.push(this.parseBinary(0));
          }
          if (!this.matchValue(",")) break;
        }
        this.expectValue(")");
        expr = { k: "call", callee: expr, args, kwargs };
        continue;
      }
      if (this.matchValue("[")) {
        const idx = this.parseBinary(0);
        this.expectValue("]");
        expr = { k: "index", obj: expr, idx };
        continue;
      }
      break;
    }
    return expr;
  }
}

function parseExpr(source: string): Expr {
  return new ExpressionParser(source).parse();
}

interface SourceLine {
  indent: number;
  text: string;
  line: number;
}

function stripComment(text: string): string {
  let quote: string | null = null;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === "#") {
      return text.slice(0, i);
    }
  }
  return text;
}

function sourceLines(code: string): SourceLine[] {
  const lines: SourceLine[] = [];
  code.replace(/\r\n/g, "\n").split("\n").forEach((raw, index) => {
    const clean = stripComment(raw);
    if (!clean.trim()) return;
    const indent = (clean.match(/^\s*/)?.[0] ?? "").replace(/\t/g, "    ").length;
    lines.push({ indent, text: clean.trim(), line: index + 1 });
  });
  return lines;
}

function headerBody(header: string, keyword: string): string {
  const rest = header.slice(keyword.length).trim();
  if (!rest.endsWith(":")) {
    throw new PythonError(`Expected ":" at the end of "${header}"`);
  }
  return rest.slice(0, -1).trim();
}

function splitArgs(text: string): string[] {
  if (!text.trim()) return [];
  const parts: string[] = [];
  let depth = 0;
  let quote: string | null = null;
  let current = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      current += ch;
      if (ch === "\\") current += text[++i] ?? "";
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    if (ch === "(" || ch === "[" || ch === "{") depth++;
    if (ch === ")" || ch === "]" || ch === "}") depth--;
    if (ch === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

class StatementParser {
  private lines: SourceLine[];
  private pos = 0;

  constructor(code: string) {
    this.lines = sourceLines(code);
  }

  parse(): Stmt[] {
    if (this.lines.length === 0) return [];
    return this.parseBlock(this.lines[0].indent);
  }

  private parseBlock(indent: number): Stmt[] {
    const body: Stmt[] = [];
    while (this.pos < this.lines.length) {
      const current = this.lines[this.pos];
      if (current.indent < indent) break;
      if (current.indent > indent) {
        throw new PythonError(`Unexpected indentation on line ${current.line}`);
      }
      body.push(this.parseStatement());
    }
    return body;
  }

  private childBlock(parentIndent: number): Stmt[] {
    if (this.pos >= this.lines.length) throw new PythonError("Expected an indented block");
    const indent = this.lines[this.pos].indent;
    if (indent <= parentIndent) throw new PythonError("Expected an indented block");
    return this.parseBlock(indent);
  }

  private parseStatement(): Stmt {
    const line = this.lines[this.pos++];
    const parentIndent = line.indent;
    const text = line.text;

    if (text.startsWith("if ")) {
      const cond = parseExpr(headerBody(text, "if"));
      const branches: Array<{ cond: Expr; body: Stmt[] }> = [{ cond, body: this.childBlock(parentIndent) }];
      let elseBody: Stmt[] = [];
      while (
        this.pos < this.lines.length &&
        this.lines[this.pos].indent === line.indent &&
        (this.lines[this.pos].text.startsWith("elif ") ||
          this.lines[this.pos].text === "else:")
      ) {
        const next = this.lines[this.pos++];
        if (next.text.startsWith("elif ")) {
          branches.push({
            cond: parseExpr(headerBody(next.text, "elif")),
            body: this.childBlock(parentIndent),
          });
        } else {
          elseBody = this.childBlock(parentIndent);
          break;
        }
      }
      return { k: "if", branches, elseBody, line: line.line };
    }

    if (text.startsWith("for ")) {
      const header = headerBody(text, "for");
      const inIndex = findTopLevelWord(header, "in");
      if (inIndex < 0) throw new PythonError(`Invalid for statement on line ${line.line}`);
      const target = parseExpr(header.slice(0, inIndex).trim());
      const iter = parseExpr(header.slice(inIndex + 2).trim());
      return { k: "for", target, iter, body: this.childBlock(parentIndent), line: line.line };
    }

    if (text.startsWith("while ")) {
      const cond = parseExpr(headerBody(text, "while"));
      return { k: "while", cond, body: this.childBlock(parentIndent), line: line.line };
    }

    if (text.startsWith("def ")) {
      const header = headerBody(text, "def");
      const open = header.indexOf("(");
      const close = header.lastIndexOf(")");
      if (open < 0 || close < 0) throw new PythonError(`Invalid function on line ${line.line}`);
      const name = header.slice(0, open).trim();
      const params: string[] = [];
      const defaults: Expr[] = [];
      for (const part of splitArgs(header.slice(open + 1, close))) {
        const eq = part.indexOf("=");
        if (eq >= 0) {
          params.push(part.slice(0, eq).trim());
          defaults.push(parseExpr(part.slice(eq + 1).trim()));
        } else {
          params.push(part);
        }
      }
      return {
        k: "def",
        name,
        params,
        defaults,
        body: this.childBlock(parentIndent),
        line: line.line,
      };
    }

    if (text.startsWith("class ")) {
      const header = headerBody(text, "class");
      const open = header.indexOf("(");
      const name = (open >= 0 ? header.slice(0, open) : header).trim();
      const bases =
        open >= 0
          ? splitArgs(header.slice(open + 1, header.lastIndexOf(")"))).map(parseExpr)
          : [];
      return { k: "class", name, bases, body: this.childBlock(parentIndent), line: line.line };
    }

    if (text === "break") return { k: "break", line: line.line };
    if (text === "continue") return { k: "continue", line: line.line };
    if (text === "return") return { k: "return", line: line.line };
    if (text.startsWith("return ")) {
      return { k: "return", expr: parseExpr(text.slice(7)), line: line.line };
    }
    if (text.startsWith("import ") || text.startsWith("from ")) {
      return { k: "expr", expr: { k: "lit", v: null }, line: line.line };
    }

    const assign = findAssignment(text);
    if (assign) {
      const target = parseExpr(text.slice(0, assign.index).trim());
      return {
        k: "assign",
        target,
        op: assign.op,
        expr: parseExpr(text.slice(assign.index + assign.op.length).trim()),
        line: line.line,
      };
    }

    return { k: "expr", expr: parseExpr(text), line: line.line };
  }
}

function findTopLevelWord(text: string, word: string): number {
  let depth = 0;
  let quote: string | null = null;
  for (let i = 0; i <= text.length - word.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "(" || ch === "[" || ch === "{") depth++;
    if (ch === ")" || ch === "]" || ch === "}") depth--;
    if (
      depth === 0 &&
      text.slice(i, i + word.length) === word &&
      (i === 0 || !/\w/.test(text[i - 1])) &&
      (i + word.length === text.length || !/\w/.test(text[i + word.length]))
    ) {
      return i;
    }
  }
  return -1;
}

function findAssignment(text: string): { index: number; op: string } | null {
  const ops = ["+=", "-=", "*=", "/=", "="];
  let depth = 0;
  let quote: string | null = null;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "(" || ch === "[" || ch === "{") depth++;
    if (ch === ")" || ch === "]" || ch === "}") depth--;
    if (depth !== 0) continue;
    for (const op of ops) {
      if (text.slice(i, i + op.length) !== op) continue;
      if (
        op === "=" &&
        (text[i + 1] === "=" ||
          ["!", "<", ">", "+", "-", "*", "/", "="].includes(text[i - 1] ?? ""))
      ) {
        continue;
      }
      return { index: i, op };
    }
  }
  return null;
}

class Env {
  readonly vars = new Map<string, Value>();

  constructor(readonly parent?: Env) {}

  get(name: string): Value {
    if (this.vars.has(name)) return this.vars.get(name);
    if (this.parent) return this.parent.get(name);
    throw new PythonError(`Name "${name}" is not defined`);
  }

  set(name: string, value: Value): void {
    this.vars.set(name, value);
  }

  assign(name: string, value: Value): void {
    if (this.vars.has(name)) this.vars.set(name, value);
    else if (this.parent) this.parent.assign(name, value);
    else this.set(name, value);
  }
}

class Runtime {
  readonly globals = new Env();
  readonly chunks: string[] = [];
  private steps = 0;

  constructor(private readonly maxSteps: number) {
    this.installBuiltins();
  }

  tick(): void {
    if (++this.steps > this.maxSteps) {
      throw new PythonError("The program exceeded the step limit — check for an endless loop");
    }
  }

  private builtin(
    name: string,
    call: (args: Value[], kwargs: Record<string, Value>) => Value,
  ): void {
    this.globals.set(name, { kind: "builtin", name, call } satisfies Builtin);
  }

  private installBuiltins(): void {
    this.builtin("print", (args, kwargs) => {
      const end = kwargs.end === undefined ? "\n" : display(kwargs.end);
      this.chunks.push(args.map(display).join(" ") + end);
      return null;
    });
    this.builtin("len", ([value]) => {
      if (typeof value === "string" || Array.isArray(value)) return value.length;
      if (isRecord(value)) return Object.keys(value).length;
      throw new PythonError("len() needs a string, list or dictionary");
    });
    this.builtin("range", (args) => {
      const values = args.map((v) => asNumber(v, "range()"));
      const [start, stop, step] =
        values.length === 1 ? [0, values[0], 1] : [values[0], values[1], values.length > 2 ? values[2] : 1];
      if (!step) throw new PythonError("range() step cannot be zero");
      const result: number[] = [];
      for (let v = start; step > 0 ? v < stop : v > stop; v += step) result.push(v);
      return result;
    });
    this.builtin("str", ([value]) => display(value));
    this.builtin("int", ([value]) => Math.trunc(asNumber(value, "int()")));
    this.builtin("float", ([value]) => asNumber(value, "float()"));
    this.builtin("sum", ([value]) => {
      if (!Array.isArray(value)) throw new PythonError("sum() needs a list");
      return value.reduce<number>((acc, item) => acc + asNumber(item, "sum()"), 0);
    });
    this.builtin("min", ([value]) => {
      const items = Array.isArray(value) ? value : value === undefined ? [] : Array.from(value as Iterable<Value>);
      return items.reduce((a, b) => (compare(a, b) <= 0 ? a : b));
    });
    this.builtin("max", ([value]) => {
      const items = Array.isArray(value) ? value : value === undefined ? [] : Array.from(value as Iterable<Value>);
      return items.reduce((a, b) => (compare(a, b) >= 0 ? a : b));
    });
    this.builtin("sorted", ([value]) => {
      if (!Array.isArray(value)) throw new PythonError("sorted() needs a list");
      return [...value].sort(compare);
    });
    this.builtin("round", ([value, digits]) => {
      const factor = 10 ** (digits === undefined ? 0 : asNumber(digits, "round()"));
      return Math.round(asNumber(value, "round()") * factor) / factor;
    });
    this.builtin("abs", ([value]) => Math.abs(asNumber(value, "abs()")));
    this.builtin("list", ([value]) => {
      if (value === undefined) return [];
      if (Array.isArray(value)) return [...value];
      if (typeof value === "string") return value.split("");
      if (isIterable(value)) return Array.from(value);
      throw new PythonError("list() needs an iterable");
    });
    this.builtin("dict", ([value]) => {
      if (value === undefined) return {};
      if (isRecord(value)) return { ...value };
      throw new PythonError("dict() needs a dictionary");
    });
    this.builtin("enumerate", ([value]) => {
      if (!Array.isArray(value)) throw new PythonError("enumerate() needs a list");
      return value.map((item, index) => [index, item]);
    });
  }

  output(): string {
    return this.chunks.join("");
  }

  exec(body: Stmt[], env: Env): Flow {
    for (const stmt of body) {
      this.tick();
      const flow = this.execOne(stmt, env);
      if (flow.k !== "normal") return flow;
    }
    return { k: "normal" };
  }

  private execOne(stmt: Stmt, env: Env): Flow {
    switch (stmt.k) {
      case "expr":
        this.eval(stmt.expr, env);
        return { k: "normal" };
      case "assign": {
        const value = this.eval(stmt.expr, env);
        const current = this.tryEval(stmt.target, env);
        const combined =
          stmt.op === "="
            ? value
            : applyBinary(stmt.op.slice(0, 1), current, value);
        this.store(stmt.target, combined, env);
        return { k: "normal" };
      }
      case "if": {
        for (const branch of stmt.branches) {
          if (truthy(this.eval(branch.cond, env))) return this.exec(branch.body, env);
        }
        return this.exec(stmt.elseBody, env);
      }
      case "for": {
        const iterable = this.eval(stmt.iter, env);
        const items = Array.isArray(iterable)
          ? iterable
          : typeof iterable === "string"
            ? iterable.split("")
            : isRecord(iterable)
              ? Object.keys(iterable)
              : isIterable(iterable)
                ? Array.from(iterable)
                : [];
        for (const item of items) {
          this.tick();
          this.store(stmt.target, item, env);
          const flow = this.exec(stmt.body, env);
          if (flow.k === "break") break;
          if (flow.k === "return") return flow;
        }
        return { k: "normal" };
      }
      case "while": {
        let guard = 0;
        while (truthy(this.eval(stmt.cond, env))) {
          this.tick();
          if (++guard > this.maxSteps) throw new PythonError("Loop exceeded the step limit");
          const flow = this.exec(stmt.body, env);
          if (flow.k === "break") break;
          if (flow.k === "return") return flow;
        }
        return { k: "normal" };
      }
      case "def": {
        env.set(
          stmt.name,
          {
            kind: "function",
            name: stmt.name,
            params: stmt.params,
            defaults: stmt.defaults,
            body: stmt.body,
            closure: env,
          } satisfies PyFunction,
        );
        return { k: "normal" };
      }
      case "class": {
        const bases = stmt.bases.map((base) => this.eval(base, env));
        const cls: PyClass = { kind: "class", name: stmt.name, bases, methods: new Map() };
        const classEnv = new Env(env);
        classEnv.set(stmt.name, cls);
        for (const item of stmt.body) {
          if (item.k !== "def") {
            throw new PythonError(`Only methods are supported inside class ${stmt.name}`);
          }
          cls.methods.set(
            item.name,
            {
              kind: "function",
              name: item.name,
              params: item.params,
              defaults: item.defaults,
              body: item.body,
              closure: classEnv,
            },
          );
        }
        env.set(stmt.name, cls);
        return { k: "normal" };
      }
      case "return":
        return { k: "return", v: stmt.expr ? this.eval(stmt.expr, env) : null };
      case "break":
        return { k: "break" };
      case "continue":
        return { k: "continue" };
    }
  }

  private store(target: Expr, value: Value, env: Env): void {
    if (target.k === "name") {
      env.assign(target.n, value);
      return;
    }
    if (target.k === "index") {
      const obj = this.eval(target.obj, env);
      const key = this.eval(target.idx, env);
      if (Array.isArray(obj)) {
        const index = asNumber(key, "list index");
        obj[index] = value;
        return;
      }
      if (isRecord(obj)) {
        obj[display(key)] = value;
        return;
      }
      throw new PythonError("This value cannot be indexed");
    }
    if (target.k === "attr") {
      const obj = this.eval(target.obj, env);
      if (isRecord(obj) && (obj as { kind?: string }).kind === "instance") {
        (obj as unknown as PyInstance).fields.set(target.n, value);
        return;
      }
      if (isRecord(obj)) {
        obj[target.n] = value;
        return;
      }
      throw new PythonError("This value has no writable attribute");
    }
    throw new PythonError("Unsupported assignment target");
  }

  private tryEval(expr: Expr, env: Env): Value {
    try {
      return this.eval(expr, env);
    } catch {
      return null;
    }
  }

  eval(expr: Expr, env: Env): Value {
    this.tick();
    switch (expr.k) {
      case "lit": {
        const value = expr.v;
        if (isRecord(value) && typeof value.fstring === "string") {
          return this.formatString(value.fstring, env);
        }
        return value;
      }
      case "name":
        return env.get(expr.n);
      case "list":
        return expr.items.map((item) => this.eval(item, env));
      case "dict": {
        const result: Record<string, Value> = {};
        for (const [key, value] of expr.items) {
          result[display(this.eval(key, env))] = this.eval(value, env);
        }
        return result;
      }
      case "unary": {
        const value = this.eval(expr.x, env);
        if (expr.op === "not") return !truthy(value);
        if (expr.op === "-") return -asNumber(value, "unary minus");
        return asNumber(value, "unary plus");
      }
      case "binary": {
        if (expr.op === "and") {
          const left = this.eval(expr.a, env);
          return truthy(left) ? this.eval(expr.b, env) : left;
        }
        if (expr.op === "or") {
          const left = this.eval(expr.a, env);
          return truthy(left) ? left : this.eval(expr.b, env);
        }
        return applyBinary(expr.op, this.eval(expr.a, env), this.eval(expr.b, env));
      }
      case "index": {
        const obj = this.eval(expr.obj, env);
        const key = this.eval(expr.idx, env);
        return this.index(obj, key);
      }
      case "attr":
        return this.getAttribute(this.eval(expr.obj, env), expr.n);
      case "call": {
        const callee = this.eval(expr.callee, env);
        if (!isCallable(callee)) {
          throw new PythonError(`${display(callee)} is not callable`);
        }
        const args = expr.args.map((arg) => this.eval(arg, env));
        const kwargs: Record<string, Value> = {};
        for (const [name, value] of expr.kwargs) kwargs[name] = this.eval(value, env);
        return this.call(callee as Callable, args, kwargs);
      }
    }
  }

  private formatString(template: string, env: Env): string {
    return template.replace(/\{([^{}]+)\}/g, (_whole, inner: string) => {
      const colon = inner.indexOf(":");
      const expression = colon >= 0 ? inner.slice(0, colon) : inner;
      const spec = colon >= 0 ? inner.slice(colon + 1) : "";
      const value = this.eval(parseExpr(expression.trim()), env);
      const match = spec.match(/\.(\d+)f/);
      if (match && typeof value === "number") return value.toFixed(Number(match[1]));
      return display(value);
    });
  }

  private index(obj: Value, key: Value): Value {
    if (Array.isArray(obj)) {
      const index = asNumber(key, "list index");
      return obj[index < 0 ? obj.length + index : index];
    }
    if (typeof obj === "string") {
      const index = asNumber(key, "string index");
      return obj[index < 0 ? obj.length + index : index];
    }
    if (isRecord(obj)) {
      const name = display(key);
      if (name in obj) return obj[name];
      throw new PythonError(`Key "${name}" is not in this dictionary`);
    }
    throw new PythonError("This value cannot be indexed");
  }

  private getAttribute(obj: Value, name: string): Value {
    if (isRecord(obj) && (obj as { kind?: string }).kind === "instance") {
      const instance = obj as unknown as PyInstance;
      if (instance.fields.has(name)) return instance.fields.get(name);
      const method = this.findMethod(instance.cls, name);
      if (method) return { kind: "bound", fn: method, self: instance } satisfies BoundMethod;
      throw new PythonError(`Object has no attribute "${name}"`);
    }
    if (isRecord(obj) && (obj as { kind?: string }).kind === "class") {
      const cls = obj as unknown as PyClass;
      const method = this.findMethod(cls, name);
      if (method) return method;
      throw new PythonError(`Class ${cls.name} has no attribute "${name}"`);
    }
    if (typeof obj === "string") {
      const stringMethods: Record<string, (args: Value[]) => Value> = {
        upper: () => obj.toUpperCase(),
        lower: () => obj.toLowerCase(),
        title: () => obj.replace(/\b\w/g, (ch) => ch.toUpperCase()),
        strip: () => obj.trim(),
        split: (args) =>
          args.length ? obj.split(display(args[0])) : obj.trim().split(/\s+/).filter(Boolean),
        replace: (args) => obj.split(display(args[0])).join(display(args[1])),
        join: (args) => (Array.isArray(args[0]) ? args[0].map(display).join(obj) : ""),
        startswith: (args) => obj.startsWith(display(args[0])),
        endswith: (args) => obj.endsWith(display(args[0])),
        find: (args) => obj.indexOf(display(args[0])),
      };
      if (stringMethods[name]) return { kind: "builtin", name, call: (args) => stringMethods[name](args) } satisfies Builtin;
    }
    if (Array.isArray(obj)) {
      const listMethods: Record<string, (args: Value[]) => Value> = {
        append: (args) => {
          obj.push(args[0]);
          return null;
        },
        extend: (args) => {
          if (Array.isArray(args[0])) obj.push(...args[0]);
          return null;
        },
        insert: (args) => {
          obj.splice(asNumber(args[0], "insert index"), 0, args[1]);
          return null;
        },
        pop: () => obj.pop() ?? null,
        sort: () => {
          obj.sort(compare);
          return null;
        },
        reverse: () => {
          obj.reverse();
          return null;
        },
        count: (args) => obj.filter((item) => compare(item, args[0]) === 0).length,
      };
      if (listMethods[name]) return { kind: "builtin", name, call: (args) => listMethods[name](args) } satisfies Builtin;
    }
    if (isRecord(obj)) {
      const dictMethods: Record<string, (args: Value[]) => Value> = {
        get: (args) => obj[display(args[0])] ?? (args.length > 1 ? args[1] : null),
        keys: () => Object.keys(obj),
        values: () => Object.values(obj),
        items: () => Object.entries(obj).map(([key, value]) => [key, value]),
        update: (args) => {
          if (isRecord(args[0])) Object.assign(obj, args[0]);
          return null;
        },
      };
      if (dictMethods[name]) return { kind: "builtin", name, call: (args) => dictMethods[name](args) } satisfies Builtin;
    }
    throw new PythonError(`Attribute "${name}" is not supported for this value`);
  }

  private findMethod(cls: PyClass, name: string): PyFunction | undefined {
    const own = cls.methods.get(name);
    if (own) return own;
    for (const base of cls.bases) {
      if (isRecord(base) && (base as { kind?: string }).kind === "class") {
        const found = this.findMethod(base as unknown as PyClass, name);
        if (found) return found;
      }
    }
    return undefined;
  }

  private call(fn: Callable, args: Value[], kwargs: Record<string, Value>): Value {
    if (fn.kind === "builtin") return fn.call(args, kwargs, this);
    if (fn.kind === "bound") {
      return this.call(fn.fn, [fn.self, ...args], kwargs);
    }
    if (fn.kind === "class") {
      const instance: PyInstance = { kind: "instance", cls: fn, fields: new Map() };
      const init = this.findMethod(fn, "__init__");
      if (init) this.call(init, [instance, ...args], kwargs);
      return instance;
    }
    const local = new Env(fn.closure);
    const bound: Value[] = [...args];
    fn.params.forEach((param, index) => {
      if (index < bound.length) {
        local.set(param, bound[index]);
      } else if (kwargs[param] !== undefined) {
        local.set(param, kwargs[param]);
      } else if (index - bound.length < fn.defaults.length) {
        local.set(param, this.eval(fn.defaults[index - bound.length], fn.closure));
      } else {
        throw new PythonError(`${fn.name}() missing argument "${param}"`);
      }
    });
    const flow = this.exec(fn.body, local);
    return flow.k === "return" ? flow.v : null;
  }
}

function isIterable(value: Value): value is Iterable<Value> {
  return typeof value === "object" && value !== null && Symbol.iterator in Object(value);
}

function asNumber(value: Value, context: string): number {
  if (typeof value === "number") return value;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) {
    return Number(value);
  }
  throw new PythonError(`${context} expects a number`);
}

function compare(a: Value, b: Value): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  const left = display(a);
  const right = display(b);
  return left < right ? -1 : left > right ? 1 : 0;
}

function applyBinary(op: string, left: Value, right: Value): Value {
  switch (op) {
    case "+":
      if (typeof left === "string" || typeof right === "string") return display(left) + display(right);
      if (Array.isArray(left) && Array.isArray(right)) return [...left, ...right];
      return asNumber(left, "+") + asNumber(right, "+");
    case "-":
      return asNumber(left, "-") - asNumber(right, "-");
    case "*":
      if (typeof left === "string" && typeof right === "number") return left.repeat(Math.max(0, Math.trunc(right)));
      if (typeof right === "string" && typeof left === "number") return right.repeat(Math.max(0, Math.trunc(left)));
      return asNumber(left, "*") * asNumber(right, "*");
    case "/": {
      const divisor = asNumber(right, "/");
      if (divisor === 0) throw new PythonError("Division by zero");
      return asNumber(left, "/") / divisor;
    }
    case "//": {
      const divisor = asNumber(right, "//");
      if (divisor === 0) throw new PythonError("Division by zero");
      return Math.floor(asNumber(left, "//") / divisor);
    }
    case "%": {
      const divisor = asNumber(right, "%");
      if (divisor === 0) throw new PythonError("Modulo by zero");
      return asNumber(left, "%") % divisor;
    }
    case "**":
      return asNumber(left, "**") ** asNumber(right, "**");
    case "==":
      return equal(left, right);
    case "!=":
      return !equal(left, right);
    case "<":
      return compare(left, right) < 0;
    case "<=":
      return compare(left, right) <= 0;
    case ">":
      return compare(left, right) > 0;
    case ">=":
      return compare(left, right) >= 0;
    case "in":
      if (Array.isArray(right)) return right.some((item) => equal(item, left));
      if (typeof right === "string") return right.includes(display(left));
      if (isRecord(right)) return display(left) in right;
      throw new PythonError("The right side of 'in' must be a list, string or dictionary");
    case "not in":
      return !applyBinary("in", left, right);
    default:
      throw new PythonError(`Operator "${op}" is not supported in this playground`);
  }
}

function equal(a: Value, b: Value): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, index) => equal(item, b[index]));
  }
  if (isRecord(a) && isRecord(b)) {
    const ak = Object.keys(a).sort();
    const bk = Object.keys(b).sort();
    return (
      ak.length === bk.length &&
      ak.every((key, index) => key === bk[index] && equal(a[key], b[key]))
    );
  }
  return a === b;
}

/** Runs learner-authored Python against the documented teaching subset. */
export function runPython(code: string, options: PythonRunOptions = {}): PythonRunResult {
  let runtime: Runtime | undefined;
  try {
    runtime = new Runtime(options.maxSteps ?? 50000);
    const statements = new StatementParser(code).parse();
    const flow = runtime.exec(statements, runtime.globals);
    if (flow.k === "return") runtime.chunks.push(display(flow.v));
    return { output: runtime.output() };
  } catch (error) {
    return {
      output: runtime?.output() ?? "",
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
