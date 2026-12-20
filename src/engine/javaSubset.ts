// A deliberately small Java interpreter for in-platform teaching exercises.
//
// It is NOT a full JDK. It supports the Java constructs used by Vector
// Academy's Java and OOP lessons: classes, objects, fields, constructors,
// methods, inheritance, interfaces, arrays, conditionals, loops and
// System.out.print/println. It never calls `eval` and has no host access.
//
// Unsupported Java features produce a clear learner-facing error.

export interface JavaRunOptions {
  maxSteps?: number;
}

export interface JavaRunResult {
  output: string;
  error?: string;
}

type Value = unknown;

class JavaError extends Error {}

type Token = { kind: "num" | "str" | "char" | "name" | "op" | "eof"; value: string };

type Expr =
  | { k: "lit"; v: Value }
  | { k: "name"; n: string }
  | { k: "unary"; op: string; x: Expr }
  | { k: "binary"; op: string; a: Expr; b: Expr }
  | { k: "call"; callee: Expr; args: Expr[] }
  | { k: "newClass"; name: string; args: Expr[] }
  | { k: "newArray"; type: string; size: Expr }
  | { k: "index"; obj: Expr; idx: Expr }
  | { k: "attr"; obj: Expr; n: string }
  | { k: "assign"; target: Expr; op: string; value: Expr }
  | { k: "update"; target: Expr; delta: number };

type Stmt =
  | { k: "expr"; expr: Expr }
  | { k: "decl"; type: string; name: string; init?: Expr }
  | { k: "block"; body: Stmt[] }
  | { k: "if"; cond: Expr; then: Stmt; otherwise?: Stmt }
  | { k: "while"; cond: Expr; body: Stmt }
  | { k: "for"; init?: Stmt; cond?: Expr; update?: Expr; body: Stmt }
  | { k: "return"; expr?: Expr }
  | { k: "break" }
  | { k: "continue" };

type Flow =
  | { k: "normal" }
  | { k: "return"; v: Value }
  | { k: "break" }
  | { k: "continue" };

interface JavaClass {
  kind: "javaClass";
  name: string;
  parent?: string;
  interfaces: string[];
  methods: Map<string, JavaMethod>;
  fields: Set<string>;
}

interface JavaMethod {
  kind: "javaMethod";
  params: Array<{ type: string; name: string }>;
  body: Stmt[];
  static: boolean;
}

interface JavaObject {
  kind: "javaObject";
  cls: JavaClass;
  fields: Map<string, Value>;
}

interface JavaBound {
  kind: "javaBound";
  fn: JavaMethod;
  self: Value;
}

interface JavaBuiltin {
  kind: "javaBuiltin";
  name: string;
  call: (args: Value[]) => Value;
}

type Callable = JavaMethod | JavaBound | JavaBuiltin;

const TYPE_KEYWORDS = new Set([
  "int",
  "long",
  "double",
  "float",
  "boolean",
  "char",
  "String",
  "void",
  "Object",
]);
const MODIFIERS = new Set(["public", "private", "protected", "static", "final", "abstract"]);

function isRecord(v: Value): v is Record<string, Value> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isCallable(v: Value): boolean {
  return isRecord(v) && ["javaMethod", "javaBound", "javaBuiltin"].includes(String(v.kind));
}

function display(v: Value): string {
  if (v === null || v === undefined) return "null";
  if (typeof v === "boolean") return v ? "true" : "false";
  if (typeof v === "string") return v;
  if (typeof v === "number") return String(v);
  if (Array.isArray(v)) return `[${v.map(display).join(", ")}]`;
  if (isRecord(v) && v.kind === "javaObject") return `${(v as unknown as JavaObject).cls.name}@object`;
  if (isRecord(v) && v.kind === "javaClass") return `class ${(v as unknown as JavaClass).name}`;
  return String(v);
}

function truthy(v: Value): boolean {
  if (v === null || v === undefined || v === false) return false;
  if (typeof v === "number") return v !== 0;
  if (typeof v === "string") return v.length > 0;
  if (Array.isArray(v)) return v.length > 0;
  return true;
}

function unescape(text: string): string {
  return text
    .replace(/\\n/g, "\n")
    .replace(/\\t/g, "\t")
    .replace(/\\"/g, '"')
    .replace(/\\'/g, "'")
    .replace(/\\\\/g, "\\");
}

function stripComments(source: string): string {
  let out = "";
  let i = 0;
  while (i < source.length) {
    if (source[i] === "/" && source[i + 1] === "/") {
      while (i < source.length && source[i] !== "\n") i++;
      continue;
    }
    if (source[i] === "/" && source[i + 1] === "*") {
      i += 2;
      while (i < source.length && !(source[i] === "*" && source[i + 1] === "/")) i++;
      i += 2;
      continue;
    }
    if (source[i] === '"' || source[i] === "'") {
      const quote = source[i];
      out += source[i++];
      while (i < source.length && source[i] !== quote) {
        if (source[i] === "\\") out += source[i++];
        out += source[i++];
      }
      if (i < source.length) out += source[i++];
      continue;
    }
    out += source[i++];
  }
  return out;
}

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  const clean = stripComments(source);
  const pattern =
    /\s*(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'|(\d+(?:\.\d+)?)|([A-Za-z_$][\w$]*)|(==|!=|<=|>=|&&|\|\||\+\+|--|\+=|-=|\*=|\/=|[-+*\/%<>()\[\]{};,.:!?=])|(.))/gy;
  let index = 0;
  while (index < clean.length) {
    pattern.lastIndex = index;
    const match = pattern.exec(clean);
    if (!match) break;
    index = pattern.lastIndex;
    if (match[1] !== undefined) tokens.push({ kind: "str", value: unescape(match[1]) });
    else if (match[2] !== undefined) tokens.push({ kind: "char", value: unescape(match[2]) });
    else if (match[3] !== undefined) tokens.push({ kind: "num", value: match[3] });
    else if (match[4] !== undefined) tokens.push({ kind: "name", value: match[4] });
    else if (match[5] !== undefined) tokens.push({ kind: "op", value: match[5] });
    else throw new JavaError(`Unsupported character "${match[6]}"`);
  }
  tokens.push({ kind: "eof", value: "" });
  return tokens;
}

class TokenStream {
  private pos = 0;

  constructor(readonly tokens: Token[]) {}

  peek(offset = 0): Token {
    return this.tokens[Math.min(this.pos + offset, this.tokens.length - 1)];
  }

  take(): Token {
    return this.tokens[this.pos++];
  }

  match(value: string): boolean {
    if (this.peek().value === value) {
      this.pos++;
      return true;
    }
    return false;
  }

  expect(value: string): void {
    if (!this.match(value)) {
      throw new JavaError(`Expected "${value}" but found "${this.peek().value || "end of input"}"`);
    }
  }

  resetTo(token: Token): void {
    const index = this.tokens.indexOf(token);
    if (index >= 0) this.pos = index;
  }

  skipModifiers(): string[] {
    const found: string[] = [];
    while (MODIFIERS.has(this.peek().value)) found.push(this.take().value);
    return found;
  }

  parseType(allowArraySuffix = true): string {
    const token = this.take();
    const name = token.value;
    if (!TYPE_KEYWORDS.has(name) && !/^[A-Z]/.test(name)) {
      throw new JavaError(`Unknown type "${name || "end of input"}"`);
    }
    if (allowArraySuffix && this.match("[")) {
      this.expect("]");
      return `${name}[]`;
    }
    return name;
  }
}

const PRECEDENCE: Record<string, number> = {
  "||": 1,
  "&&": 2,
  "==": 3,
  "!=": 3,
  "<": 4,
  "<=": 4,
  ">": 4,
  ">=": 4,
  "+": 5,
  "-": 5,
  "*": 6,
  "/": 6,
  "%": 6,
};

class ExpressionParser {
  constructor(private readonly stream: TokenStream) {}

  parse(): Expr {
    const expr = this.parseBinary(0);
    const op = this.stream.peek().value;
    if (op === "=" || ["+=", "-=", "*=", "/=", "%="].includes(op)) {
      this.stream.take();
      return { k: "assign", target: expr, op, value: this.parse() };
    }
    return expr;
  }

  private parseBinary(minPrec: number): Expr {
    let left = this.parsePrefix();
    while (true) {
      const op = this.stream.peek().value;
      const prec = PRECEDENCE[op];
      if (prec === undefined || prec < minPrec) break;
      this.stream.take();
      left = { k: "binary", op, a: left, b: this.parseBinary(prec + 1) };
    }
    return left;
  }

  private parsePrefix(): Expr {
    const token = this.stream.take();
    if (token.kind === "num") return { k: "lit", v: Number(token.value) };
    if (token.kind === "str" || token.kind === "char") return { k: "lit", v: token.value };
    if (token.value === "!") return { k: "unary", op: "!", x: this.parseBinary(7) };
    if (token.value === "-" || token.value === "+") {
      return { k: "unary", op: token.value, x: this.parseBinary(7) };
    }
    if (token.value === "++" || token.value === "--") {
      return { k: "update", target: this.parsePrefix(), delta: token.value === "++" ? 1 : -1 };
    }
    if (token.value === "(") {
      const inner = this.parse();
      this.stream.expect(")");
      return this.parsePostfix(inner);
    }
    if (token.value === "new") {
      const type = this.stream.parseType(false);
      if (this.stream.match("[")) {
        const size = this.parse();
        this.stream.expect("]");
        return { k: "newArray", type, size };
      }
      return { k: "newClass", name: type, args: this.parseArguments() };
    }
    if (token.kind === "name") {
      if (token.value === "true") return { k: "lit", v: true };
      if (token.value === "false") return { k: "lit", v: false };
      if (token.value === "null") return { k: "lit", v: null };
      return this.parsePostfix({ k: "name", n: token.value });
    }
    throw new JavaError(`Unexpected token "${token.value || "end of input"}"`);
  }

  private parseArguments(): Expr[] {
    this.stream.expect("(");
    const args: Expr[] = [];
    while (this.stream.peek().value !== ")") {
      args.push(this.parse());
      if (!this.stream.match(",")) break;
    }
    this.stream.expect(")");
    return args;
  }

  private parsePostfix(base: Expr): Expr {
    let expr = base;
    while (true) {
      if (this.stream.match(".")) {
        const name = this.stream.take();
        if (name.kind !== "name") throw new JavaError("Expected a member name after '.'");
        expr = { k: "attr", obj: expr, n: name.value };
        continue;
      }
      if (this.stream.peek().value === "(") {
        expr = { k: "call", callee: expr, args: this.parseArguments() };
        continue;
      }
      if (this.stream.match("[")) {
        const idx = this.parse();
        this.stream.expect("]");
        expr = { k: "index", obj: expr, idx };
        continue;
      }
      if (this.stream.peek().value === "++" || this.stream.peek().value === "--") {
        const delta = this.stream.take().value === "++" ? 1 : -1;
        expr = { k: "update", target: expr, delta };
        continue;
      }
      break;
    }
    return expr;
  }
}

class StatementParser {
  constructor(private readonly stream: TokenStream) {}

  parseBlock(): Stmt[] {
    this.stream.expect("{");
    const body: Stmt[] = [];
    while (this.stream.peek().value !== "}") {
      if (this.stream.peek().kind === "eof") throw new JavaError("Unclosed block");
      body.push(this.parseStatement());
    }
    this.stream.expect("}");
    return body;
  }

  parseStatement(): Stmt {
    const token = this.stream.peek();
    if (token.value === "{") return { k: "block", body: this.parseBlock() };
    if (token.value === ";") {
      this.stream.take();
      return { k: "block", body: [] };
    }
    if (token.value === "if") {
      this.stream.take();
      this.stream.expect("(");
      const cond = new ExpressionParser(this.stream).parse();
      this.stream.expect(")");
      const then = this.parseStatement();
      const otherwise = this.stream.match("else") ? this.parseStatement() : undefined;
      return { k: "if", cond, then, otherwise };
    }
    if (token.value === "while") {
      this.stream.take();
      this.stream.expect("(");
      const cond = new ExpressionParser(this.stream).parse();
      this.stream.expect(")");
      return { k: "while", cond, body: this.parseStatement() };
    }
    if (token.value === "for") {
      this.stream.take();
      this.stream.expect("(");
      const init = this.stream.peek().value === ";" ? undefined : this.parseSimpleStatement(false);
      this.stream.expect(";");
      const cond = this.stream.peek().value === ";" ? undefined : new ExpressionParser(this.stream).parse();
      this.stream.expect(";");
      const update = this.stream.peek().value === ")" ? undefined : new ExpressionParser(this.stream).parse();
      this.stream.expect(")");
      return { k: "for", init, cond, update, body: this.parseStatement() };
    }
    if (token.value === "return") {
      this.stream.take();
      const expr = this.stream.peek().value === ";" ? undefined : new ExpressionParser(this.stream).parse();
      this.stream.expect(";");
      return expr ? { k: "return", expr } : { k: "return" };
    }
    if (token.value === "break" || token.value === "continue") {
      const kind = this.stream.take().value;
      this.stream.expect(";");
      return kind === "break" ? { k: "break" } : { k: "continue" };
    }
    return this.parseSimpleStatement();
  }

  private parseSimpleStatement(consumeSemicolon = true): Stmt {
    const save = this.stream.peek();
    try {
      const type = this.stream.parseType();
      const name = this.stream.take();
      if (name.kind !== "name") throw new JavaError("Expected a variable name");
      const init = this.stream.match("=") ? new ExpressionParser(this.stream).parse() : undefined;
      if (consumeSemicolon) this.stream.expect(";");
      return { k: "decl", type, name: name.value, init };
    } catch {
      this.stream.resetTo(save);
      const expr = new ExpressionParser(this.stream).parse();
      if (consumeSemicolon) this.stream.expect(";");
      return { k: "expr", expr };
    }
  }
}

class Env {
  readonly vars = new Map<string, Value>();

  constructor(readonly parent?: Env) {}

  get(name: string): Value {
    if (this.vars.has(name)) return this.vars.get(name);
    if (this.parent) return this.parent.get(name);
    throw new JavaError(`Cannot find symbol "${name}"`);
  }

  set(name: string, value: Value): void {
    this.vars.set(name, value);
  }

  assign(name: string, value: Value): void {
    if (this.vars.has(name)) this.vars.set(name, value);
    else if (this.parent) this.parent.assign(name, value);
    else throw new JavaError(`Cannot find symbol "${name}"`);
  }
}

class Runtime {
  readonly classes = new Map<string, JavaClass>();
  readonly chunks: string[] = [];
  private steps = 0;

  constructor(private readonly maxSteps: number) {}

  tick(): void {
    if (++this.steps > this.maxSteps) {
      throw new JavaError("The program exceeded the step limit — check for an endless loop");
    }
  }

  output(): string {
    return this.chunks.join("");
  }

  globals(): Env {
    const env = new Env();
    env.set("System", { kind: "system" });
    env.set("Math", { kind: "math" });
    return env;
  }

  load(source: string): void {
    const stream = new TokenStream(tokenize(source));
    while (stream.peek().kind !== "eof") {
      stream.skipModifiers();
      if (!stream.match("class") && !stream.match("interface")) {
        throw new JavaError(`Only class and interface declarations are supported (found "${stream.peek().value}")`);
      }
      const name = stream.take().value;
      if (!name) throw new JavaError("Expected a class name");
      const cls: JavaClass = {
        kind: "javaClass",
        name,
        interfaces: [],
        methods: new Map(),
        fields: new Set(),
      };
      if (stream.match("extends")) cls.parent = stream.take().value;
      if (stream.match("implements")) {
        do {
          cls.interfaces.push(stream.take().value);
        } while (stream.match(","));
      }
      stream.expect("{");
      while (stream.peek().value !== "}") {
        const members = stream.skipModifiers();
        if (stream.peek().value === "}") break;
        // A constructor has no return type: `public Account(...)`. Detect it
        // before parseType(), which would otherwise consume `Account` as a
        // type and leave `(` as the member name.
        const constructor =
          stream.peek().kind === "name" &&
          stream.peek().value === name &&
          stream.peek(1).value === "(";
        if (constructor) stream.take();
        const type = constructor ? name : stream.parseType();
        const memberName = constructor ? name : stream.take().value;
        if (stream.peek().value === "(") {
          stream.take();
          const params: Array<{ type: string; name: string }> = [];
          while (stream.peek().value !== ")") {
            const paramType = stream.parseType();
            const paramName = stream.take().value;
            params.push({ type: paramType, name: paramName });
            if (!stream.match(",")) break;
          }
          stream.expect(")");
          const body = new StatementParser(stream).parseBlock();
          void type;
          cls.methods.set(constructor ? "<init>" : memberName, {
            kind: "javaMethod",
            params,
            body,
            static: members.includes("static") || constructor,
          });
        } else {
          cls.fields.add(memberName);
          if (stream.match("=")) new ExpressionParser(stream).parse();
          stream.expect(";");
        }
      }
      stream.expect("}");
      this.classes.set(name, cls);
    }
  }

  findMain(): JavaMethod | undefined {
    for (const cls of this.classes.values()) {
      const method = cls.methods.get("main");
      if (method?.static) return method;
    }
    return undefined;
  }

  execute(body: Stmt[], env: Env): Flow {
    for (const stmt of body) {
      this.tick();
      const flow = this.exec(stmt, env);
      if (flow.k !== "normal") return flow;
    }
    return { k: "normal" };
  }

  private exec(stmt: Stmt, env: Env): Flow {
    switch (stmt.k) {
      case "expr":
        this.eval(stmt.expr, env);
        return { k: "normal" };
      case "decl": {
        const value = stmt.init ? this.eval(stmt.init, env) : defaultValue(stmt.type);
        env.set(stmt.name, value);
        return { k: "normal" };
      }
      case "block":
        return this.execute(stmt.body, new Env(env));
      case "if":
        if (truthy(this.eval(stmt.cond, env))) return this.exec(stmt.then, env);
        return stmt.otherwise ? this.exec(stmt.otherwise, env) : { k: "normal" };
      case "while": {
        let guard = 0;
        while (truthy(this.eval(stmt.cond, env))) {
          this.tick();
          if (++guard > this.maxSteps) throw new JavaError("Loop exceeded the step limit");
          const flow = this.exec(stmt.body, env);
          if (flow.k === "break") break;
          if (flow.k === "return") return flow;
        }
        return { k: "normal" };
      }
      case "for": {
        const loopEnv = new Env(env);
        if (stmt.init) this.exec(stmt.init, loopEnv);
        let guard = 0;
        while (!stmt.cond || truthy(this.eval(stmt.cond, loopEnv))) {
          this.tick();
          if (++guard > this.maxSteps) throw new JavaError("Loop exceeded the step limit");
          const flow = this.exec(stmt.body, loopEnv);
          if (flow.k === "break") break;
          if (flow.k === "return") return flow;
          if (stmt.update) this.eval(stmt.update, loopEnv);
        }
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

  eval(expr: Expr, env: Env): Value {
    this.tick();
    switch (expr.k) {
      case "lit":
        return expr.v;
      case "name": {
        if (expr.n === "this") {
          const self = this.findValue("this", env);
          if (self === undefined) throw new JavaError("this is only available inside an object method");
          return self;
        }
        if (expr.n === "super") {
          const self = this.findValue("this", env);
          if (isRecord(self) && self.kind === "javaObject") return { kind: "javaSuper", self };
          throw new JavaError("super is only available inside an object method");
        }
        try {
          return env.get(expr.n);
        } catch {
          const object = this.instanceFieldOwner(expr.n, env);
          if (object) {
            const field = object.fields.get(expr.n);
            if (field !== undefined) return field;
            const method = this.findMethod(object.cls, expr.n);
            if (method) return { kind: "javaBound", fn: method, self: object } satisfies JavaBound;
          }
          throw new JavaError(`Cannot find symbol "${expr.n}"`);
        }
      }
      case "unary": {
        const value = this.eval(expr.x, env);
        if (expr.op === "!") return !truthy(value);
        if (expr.op === "-") return -asNumber(value, "unary minus");
        return asNumber(value, "unary plus");
      }
      case "binary": {
        const left = this.eval(expr.a, env);
        if (expr.op === "&&") return truthy(left) && truthy(this.eval(expr.b, env));
        if (expr.op === "||") return truthy(left) || truthy(this.eval(expr.b, env));
        const right = this.eval(expr.b, env);
        return applyBinary(expr.op, left, right);
      }
      case "assign": {
        const value = this.eval(expr.value, env);
        const combined =
          expr.op === "=" ? value : applyBinary(expr.op.slice(0, 1), this.readTarget(expr.target, env), value);
        this.writeTarget(expr.target, combined, env);
        return combined;
      }
      case "update": {
        const current = asNumber(this.readTarget(expr.target, env), "++ / --");
        const next = current + expr.delta;
        this.writeTarget(expr.target, next, env);
        return next;
      }
      case "index": {
        const obj = this.eval(expr.obj, env);
        const idx = asNumber(this.eval(expr.idx, env), "array index");
        if (!Array.isArray(obj)) throw new JavaError("Only arrays can be indexed with []");
        return obj[idx];
      }
      case "attr":
        return this.getAttribute(this.eval(expr.obj, env), expr.n);
      case "call": {
        const callee = this.eval(expr.callee, env);
        if (!isCallable(callee)) throw new JavaError("This value cannot be called");
        return this.call(callee as Callable, expr.args.map((arg) => this.eval(arg, env)));
      }
      case "newClass": {
        const cls = this.classes.get(expr.name);
        if (!cls) throw new JavaError(`Unknown class "${expr.name}"`);
        const object: JavaObject = { kind: "javaObject", cls, fields: new Map() };
        const constructor = this.findMethod(cls, "<init>");
        if (constructor) {
          this.call({ kind: "javaBound", fn: constructor, self: object }, expr.args.map((arg) => this.eval(arg, env)));
        }
        return object;
      }
      case "newArray": {
        const size = asNumber(this.eval(expr.size, env), "array size");
        if (size < 0) throw new JavaError("Negative array size");
        return Array.from({ length: size }, () => defaultValue(expr.type));
      }
    }
  }

  private findValue(name: string, env: Env): Value | undefined {
    let current: Env | undefined = env;
    while (current) {
      if (current.vars.has(name)) return current.vars.get(name);
      current = current.parent;
    }
    return undefined;
  }

  private hasLocalName(name: string, env: Env): boolean {
    let current: Env | undefined = env;
    while (current) {
      if (current.vars.has(name)) return true;
      current = current.parent;
    }
    return false;
  }

  private instanceFieldOwner(name: string, env: Env): JavaObject | undefined {
    const self = this.findValue("this", env);
    if (!isRecord(self) || self.kind !== "javaObject") return undefined;
    const object = self as unknown as JavaObject;
    if (object.fields.has(name) || object.cls.fields.has(name)) return object;
    return undefined;
  }

  private findMethod(cls: JavaClass, name: string): JavaMethod | undefined {
    const own = cls.methods.get(name);
    if (own) return own;
    if (cls.parent) {
      const parent = this.classes.get(cls.parent);
      if (parent) return this.findMethod(parent, name);
    }
    return undefined;
  }

  private findField(object: JavaObject, name: string): Value | undefined {
    if (object.fields.has(name)) return object.fields.get(name);
    if (object.cls.parent) {
      const parent = this.classes.get(object.cls.parent);
      if (parent && parent.fields.has(name)) return undefined;
    }
    return undefined;
  }

  private getAttribute(obj: Value, name: string): Value {
    if (isRecord(obj) && obj.kind === "system" && name === "out") return { kind: "out" };
    if (isRecord(obj) && obj.kind === "out") {
      if (name === "println" || name === "print") {
        const newline = name === "println";
        return {
          kind: "javaBuiltin",
          name,
          call: (args: Value[]) => {
            this.chunks.push(args.map(display).join(" ") + (newline ? "\n" : ""));
            return null;
          },
        } satisfies JavaBuiltin;
      }
    }
    if (isRecord(obj) && obj.kind === "math") {
      const mathMethods: Record<string, (args: Value[]) => Value> = {
        abs: (args) => Math.abs(asNumber(args[0], "Math.abs")),
        max: (args) => Math.max(...args.map((a) => asNumber(a, "Math.max"))),
        min: (args) => Math.min(...args.map((a) => asNumber(a, "Math.min"))),
        pow: (args) => asNumber(args[0], "Math.pow") ** asNumber(args[1], "Math.pow"),
        sqrt: (args) => Math.sqrt(asNumber(args[0], "Math.sqrt")),
        round: (args) => Math.round(asNumber(args[0], "Math.round")),
      };
      if (mathMethods[name]) return { kind: "javaBuiltin", name, call: (args) => mathMethods[name](args) } satisfies JavaBuiltin;
    }
    if (Array.isArray(obj) && name === "length") return obj.length;
    if (typeof obj === "string") {
      const methods: Record<string, (args: Value[]) => Value> = {
        length: () => obj.length,
        toUpperCase: () => obj.toUpperCase(),
        toLowerCase: () => obj.toLowerCase(),
        trim: () => obj.trim(),
        equals: (args) => obj === display(args[0]),
        equalsIgnoreCase: (args) => obj.toLowerCase() === display(args[0]).toLowerCase(),
        substring: (args) =>
          obj.slice(asNumber(args[0], "substring"), args.length > 1 ? asNumber(args[1], "substring") : undefined),
        startsWith: (args) => obj.startsWith(display(args[0])),
        endsWith: (args) => obj.endsWith(display(args[0])),
        split: (args) => obj.split(display(args[0])),
      };
      if (methods[name]) return { kind: "javaBuiltin", name, call: (args) => methods[name](args) } satisfies JavaBuiltin;
    }
    if (isRecord(obj) && obj.kind === "javaObject") {
      const object = obj as unknown as JavaObject;
      const field = this.findField(object, name);
      if (field !== undefined) return field;
      const method = this.findMethod(object.cls, name);
      if (method) return { kind: "javaBound", fn: method, self: object } satisfies JavaBound;
      throw new JavaError(`No field or method "${name}" on ${object.cls.name}`);
    }
    if (isRecord(obj) && obj.kind === "javaSuper") {
      const sup = obj as { kind: "javaSuper"; self: JavaObject };
      const parent = sup.self.cls.parent ? this.classes.get(sup.self.cls.parent) : undefined;
      const method = parent ? this.findMethod(parent, name) : undefined;
      if (method) return { kind: "javaBound", fn: method, self: sup.self } satisfies JavaBound;
      throw new JavaError(`No super method "${name}"`);
    }
    if (isRecord(obj) && obj.kind === "javaClass") {
      const cls = obj as unknown as JavaClass;
      const method = this.findMethod(cls, name);
      if (method) return method;
      throw new JavaError(`No static method "${name}" on ${cls.name}`);
    }
    throw new JavaError(`Attribute "${name}" is not supported for this value`);
  }

  private readTarget(expr: Expr, env: Env): Value {
    if (expr.k === "name") {
      try {
        return env.get(expr.n);
      } catch {
        const object = this.instanceFieldOwner(expr.n, env);
        if (object) return object.fields.get(expr.n);
        throw new JavaError(`Cannot find symbol "${expr.n}"`);
      }
    }
    if (expr.k === "attr") return this.getAttribute(this.eval(expr.obj, env), expr.n);
    if (expr.k === "index") {
      const obj = this.eval(expr.obj, env);
      const idx = asNumber(this.eval(expr.idx, env), "array index");
      if (!Array.isArray(obj)) throw new JavaError("Only arrays can be indexed");
      return obj[idx];
    }
    throw new JavaError("Unsupported assignment target");
  }

  private writeTarget(expr: Expr, value: Value, env: Env): void {
    if (expr.k === "name") {
      const object = this.instanceFieldOwner(expr.n, env);
      if (object && !this.hasLocalName(expr.n, env)) {
        object.fields.set(expr.n, value);
        return;
      }
      env.assign(expr.n, value);
      return;
    }
    if (expr.k === "attr") {
      const obj = this.eval(expr.obj, env);
      if (isRecord(obj) && obj.kind === "javaObject") {
        (obj as unknown as JavaObject).fields.set(expr.n, value);
        return;
      }
      throw new JavaError("This value has no writable field");
    }
    if (expr.k === "index") {
      const obj = this.eval(expr.obj, env);
      const idx = asNumber(this.eval(expr.idx, env), "array index");
      if (!Array.isArray(obj)) throw new JavaError("Only arrays can be indexed");
      obj[idx] = value;
      return;
    }
    throw new JavaError("Unsupported assignment target");
  }

  private call(fn: Callable, args: Value[]): Value {
    if (isRecord(fn) && fn.kind === "javaBuiltin") {
      return (fn as JavaBuiltin).call(args);
    }
    let method: JavaMethod;
    let self: Value | undefined;
    if (isRecord(fn) && fn.kind === "javaBound") {
      method = (fn as JavaBound).fn;
      self = (fn as JavaBound).self;
    } else {
      method = fn as JavaMethod;
    }
    const local = new Env();
    if (self !== undefined) local.set("this", self);
    method.params.forEach((param, index) => {
      local.set(param.name, args[index] ?? defaultValue(param.type));
    });
    const flow = this.execute(method.body, local);
    return flow.k === "return" ? flow.v : null;
  }

  invoke(method: JavaMethod, globals: Env): Value {
    const local = new Env(globals);
    method.params.forEach((param, index) => {
      local.set(param.name, argsForMain(index));
    });
    const flow = this.execute(method.body, local);
    return flow.k === "return" ? flow.v : null;
  }
}

function argsForMain(index: number): Value {
  return index === 0 ? [] : null;
}

function defaultValue(type: string): Value {
  if (["int", "long", "double", "float"].includes(type)) return 0;
  if (type === "boolean") return false;
  if (type === "char") return "";
  return null;
}

function asNumber(value: Value, context: string): number {
  if (typeof value === "number") return value;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) return Number(value);
  throw new JavaError(`${context} expects a number`);
}

function applyBinary(op: string, left: Value, right: Value): Value {
  switch (op) {
    case "+":
      if (typeof left === "string" || typeof right === "string") return display(left) + display(right);
      return asNumber(left, "+") + asNumber(right, "+");
    case "-":
      return asNumber(left, "-") - asNumber(right, "-");
    case "*":
      return asNumber(left, "*") * asNumber(right, "*");
    case "/": {
      const divisor = asNumber(right, "/");
      if (divisor === 0) throw new JavaError("Division by zero");
      return Math.trunc(asNumber(left, "/") / divisor);
    }
    case "%": {
      const divisor = asNumber(right, "%");
      if (divisor === 0) throw new JavaError("Division by zero");
      return asNumber(left, "%") % divisor;
    }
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
    default:
      throw new JavaError(`Operator "${op}" is not supported in this playground`);
  }
}

function compare(a: Value, b: Value): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  const left = display(a);
  const right = display(b);
  return left < right ? -1 : left > right ? 1 : 0;
}

function equal(a: Value, b: Value): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, index) => equal(item, b[index]));
  }
  return a === b;
}

/** Runs learner-authored Java against the documented teaching subset. */
export function runJava(source: string, options: JavaRunOptions = {}): JavaRunResult {
  let runtime: Runtime | undefined;
  try {
    runtime = new Runtime(options.maxSteps ?? 50000);
    runtime.load(source);
    const main = runtime.findMain();
    if (!main) throw new JavaError("No static main method was found");
    runtime.invoke(main, runtime.globals());
    return { output: runtime.output() };
  } catch (error) {
    return {
      output: runtime?.output() ?? "",
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
