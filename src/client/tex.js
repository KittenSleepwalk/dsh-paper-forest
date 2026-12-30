// 轻量 LaTeX 渲染器：把论文源文件里的公式解析成可读的 HTML 排版。
// 不依赖外部库（DSH 客户端受 CSP 限制，无法加载 CDN 脚本），覆盖论文里最常见
// 的写法：分式、根式、上下标、大型运算符、\left/\right、矩阵/array/cases/aligned、
// 希腊字母与常用运算符、\mathbb/\mathbf/\mathcal/\mathrm/\text 等。
// 输出只由本模块拼接，所有文本都经过 HTML 转义。

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const GREEK = {
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ϵ", varepsilon: "ε",
  zeta: "ζ", eta: "η", theta: "θ", vartheta: "ϑ", iota: "ι", kappa: "κ",
  lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", omicron: "ο", pi: "π", varpi: "ϖ",
  rho: "ρ", varrho: "ϱ", sigma: "σ", varsigma: "ς", tau: "τ", upsilon: "υ",
  phi: "ϕ", varphi: "φ", chi: "χ", psi: "ψ", omega: "ω",
  Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π",
  Sigma: "Σ", Upsilon: "Υ", Phi: "Φ", Psi: "Ψ", Omega: "Ω",
};

const SYMBOLS = {
  cdot: "·", times: "×", div: "÷", pm: "±", mp: "∓", ast: "∗", star: "⋆",
  circ: "∘", bullet: "•", oplus: "⊕", otimes: "⊗", odot: "⊙",
  le: "≤", leq: "≤", ge: "≥", geq: "≥", ne: "≠", neq: "≠", approx: "≈",
  equiv: "≡", sim: "∼", simeq: "≃", cong: "≅", propto: "∝", lt: "<", gt: ">",
  ll: "≪", gg: "≫", prec: "≺", succ: "≻", perp: "⊥", parallel: "∥",
  in: "∈", notin: "∉", ni: "∋", subset: "⊂", supset: "⊃", subseteq: "⊆",
  supseteq: "⊇", cup: "∪", cap: "∩", setminus: "∖", emptyset: "∅",
  varnothing: "∅", complement: "∁",
  to: "→", rightarrow: "→", leftarrow: "←", leftrightarrow: "↔",
  Rightarrow: "⇒", Leftarrow: "⇐", Leftrightarrow: "⇔", mapsto: "↦",
  longrightarrow: "⟶", longleftarrow: "⟵", uparrow: "↑", downarrow: "↓",
  forall: "∀", exists: "∃", nexists: "∄", neg: "¬", land: "∧", lor: "∨",
  infty: "∞", partial: "∂", nabla: "∇", angle: "∠", triangle: "△",
  ell: "ℓ", hbar: "ℏ", Re: "ℜ", Im: "ℑ", aleph: "ℵ", prime: "′",
  therefore: "∴", because: "∵", mid: "|", nmid: "∤", vert: "|", Vert: "‖",
  lVert: "‖", rVert: "‖", lvert: "|", rvert: "|", langle: "⟨", rangle: "⟩",
  lbrace: "{", rbrace: "}", lfloor: "⌊", rfloor: "⌋", lceil: "⌈", rceil: "⌉",
  ldots: "…", dots: "…", cdots: "⋯", vdots: "⋮", ddots: "⋱", colon: ":",
  top: "⊤", bot: "⊥", bigoplus: "⨁", bigotimes: "⨂", bigodot: "⨀",
  bigvee: "⋁", bigwedge: "⋀",
  checkmark: "✓", Box: "□", square: "□", dagger: "†", ddagger: "‡",
  percent: "%", degree: "°", S: "§", P: "¶", copyright: "©", pounds: "£",
};

const FUNCTIONS = new Set([
  "log", "ln", "lg", "exp", "sin", "cos", "tan", "cot", "sec", "csc",
  "arcsin", "arccos", "arctan", "sinh", "cosh", "tanh", "coth",
  "max", "min", "sup", "inf", "lim", "liminf", "limsup", "arg", "det",
  "dim", "ker", "deg", "gcd", "hom", "Pr", "mod", "bmod", "pmod", "argmax", "argmin",
]);

const BIG_OPS = new Set(["sum", "prod", "coprod", "int", "iint", "iiint", "oint", "bigcup", "bigcap", "bigoplus", "bigotimes"]);

const BIG_GLYPHS = {
  sum: "∑", prod: "∏", coprod: "∐", int: "∫", iint: "∬", iiint: "∭", oint: "∮",
  bigcup: "⋃", bigcap: "⋂", bigoplus: "⨁", bigotimes: "⨂",
};

const SPACES = {
  ",": "0.17em", ":": "0.22em", ";": "0.28em", "!": "-0.17em",
  quad: "1em", qquad: "2em", enspace: "0.5em", thinspace: "0.17em", " ": "0.28em",
};

const DELIMS = {
  "(": "(", ")": ")", "[": "[", "]": "]", "|": "|", ".": "",
  "\\{": "{", "\\}": "}", "\\|": "‖", "\\lVert": "‖", "\\rVert": "‖",
  "\\langle": "⟨", "\\rangle": "⟩", "\\lfloor": "⌊", "\\rfloor": "⌋",
  "\\lceil": "⌈", "\\rceil": "⌉", "\\lbrace": "{", "\\rbrace": "}",
  "<": "⟨", ">": "⟩",
};

// 解析必须对任何输入都在有界步数内结束：坏公式宁可退化成源码文本，也不能卡死渲染。
const MAX_TEX_CHARS = 50000;
const MAX_PARSE_DEPTH = 64;

function delimChar(raw) {
  if (!raw) return "";
  if (raw === ".") return "";
  if (DELIMS[raw] !== undefined) return DELIMS[raw];
  return raw.replace(/^\\/, "");
}

// ── 词法 ───────────────────────────────────────────────────────────────
function tokenize(source) {
  const text = String(source ?? "");
  const tokens = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === "\\") {
      let j = i + 1;
      if (j >= text.length) {
        i += 1;
        continue;
      }
      if (/[a-zA-Z]/.test(text[j])) {
        while (j < text.length && /[a-zA-Z]/.test(text[j])) j += 1;
        const name = text.slice(i + 1, j);
        if (name === "\\") tokens.push({ type: "newline" });
        else tokens.push({ type: "cmd", name });
        i = j;
        continue;
      }
      const sym = text[j];
      if (sym === "\\") {
        tokens.push({ type: "newline" });
        i += 2;
        continue;
      }
      if (sym === "{" || sym === "}" || sym === "|") tokens.push({ type: "cmd", name: `\\${sym}`, raw: true });
      else if (/[,;:!]/.test(sym)) tokens.push({ type: "cmd", name: sym });
      else tokens.push({ type: "cmd", name: sym });
      i += 2;
      continue;
    }
    if (ch === "&") {
      tokens.push({ type: "amp" });
      i += 1;
      continue;
    }
    if (ch === "{") {
      tokens.push({ type: "open" });
      i += 1;
      continue;
    }
    if (ch === "}") {
      tokens.push({ type: "close" });
      i += 1;
      continue;
    }
    if (ch === "_") {
      tokens.push({ type: "sub" });
      i += 1;
      continue;
    }
    if (ch === "^") {
      tokens.push({ type: "sup" });
      i += 1;
      continue;
    }
    if (ch === "~") {
      tokens.push({ type: "space", w: "0.28em" });
      i += 1;
      continue;
    }
    if (/\s/.test(ch)) {
      // 数学模式里空白不产生间距（TeX 语义）；显式间距由 \, \quad 等命令给出。
      i += 1;
      continue;
    }
    if (ch === "'") {
      tokens.push({ type: "prime" });
      i += 1;
      continue;
    }
    tokens.push({ type: "char", value: ch });
    i += 1;
  }
  tokens.push({ type: "eof" });
  return tokens;
}

// ── 语法 ───────────────────────────────────────────────────────────────
function parse(source) {
  const tokens = tokenize(source);
  let pos = 0;
  let parseDepth = 0;
  const enterParse = () => {
    parseDepth += 1;
    if (parseDepth > MAX_PARSE_DEPTH) {
      parseDepth -= 1;
      throw new Error("TeX nesting too deep");
    }
  };
  const leaveParse = () => {
    parseDepth -= 1;
  };
  const peek = (offset = 0) => tokens[Math.min(pos + offset, tokens.length - 1)];
  const next = () => tokens[pos++];
  const atEnd = (stoppers) => {
    const token = peek();
    if (token.type === "eof" || token.type === "close" || token.type === "amp" || token.type === "newline") return true;
    if (token.type === "cmd" && (token.name === "end" || token.name === "right")) return true;
    return stoppers.includes(token.type);
  };

  function skipSpaces() {
    while (peek().type === "space") next();
  }

  function readGroup() {
    skipSpaces();
    if (peek().type !== "open") {
      const value = readAtom();
      return value ? [value] : [];
    }
    next();
    const body = parseSequence();
    if (peek().type === "close") next();
    return body;
  }

  function readRawGroupText() {
    skipSpaces();
    if (peek().type !== "open") return "";
    next();
    let depth = 1;
    let out = "";
    while (pos < tokens.length) {
      const token = next();
      if (token.type === "open") {
        depth += 1;
        out += "{";
      } else if (token.type === "close") {
        depth -= 1;
        if (depth === 0) break;
        out += "}";
      } else if (token.type === "char") out += token.value;
      else if (token.type === "cmd") out += token.raw ? token.name.replace(/^\\/, "") : `\\${token.name}`;
      else if (token.type === "sub") out += "_";
      else if (token.type === "sup") out += "^";
      else if (token.type === "space") out += " ";
      else if (token.type === "amp") out += "&";
      else if (token.type === "newline") out += " \\\\ ";
      else if (token.type === "prime") out += "'";
    }
    return out;
  }

  function readOptionalGroup() {
    if (peek().type === "open" && peek(1) && peek(1).type === "char" && peek(1).value === ".") return null;
    if (peek().type === "char" && peek().value === "[") {
      next();
      const body = [];
      while (peek().type !== "eof" && !(peek().type === "char" && peek().value === "]")) {
        const start = pos;
        const atom = readAtom();
        if (atom) body.push(atom);
        if (pos === start) break;
      }
      if (peek().type === "char" && peek().value === "]") next();
      return body;
    }
    return null;
  }

  function accent(kind, base) {
    return { type: "accent", kind, base };
  }

  function readAtom() {
    const token = peek();
    if (token.type === "open") return { type: "group", body: readGroup() };
    if (token.type === "close" || token.type === "eof") return null;
    if (token.type === "char") {
      next();
      const value = token.value === "-" ? "−" : token.value;
      return { type: "atom", value };
    }
    if (token.type === "space") {
      next();
      return { type: "space", w: token.w };
    }
    if (token.type === "prime" || token.type === "sub" || token.type === "sup") return null;
    if (token.type !== "cmd") {
      next();
      return null;
    }
    next();
    const name = token.name;
    if (GREEK[name]) return { type: "atom", value: GREEK[name], greek: true };
    if (SYMBOLS[name] && BIG_OPS.has(name) === false) {
      if (SPACES[name]) return { type: "space", w: SPACES[name] };
      return { type: "atom", value: SYMBOLS[name], symbol: true };
    }
    if (SPACES[name] && !SYMBOLS[name]) return { type: "space", w: SPACES[name] };
    switch (name) {
      case "frac":
      case "dfrac":
      case "tfrac":
      case "cfrac": {
        const numerator = readGroup();
        const denominator = readGroup();
        return { type: "frac", numerator, denominator };
      }
      case "sqrt": {
        const index = readOptionalGroup();
        const body = readGroup();
        return { type: "sqrt", index, body };
      }
      case "binom": {
        const top = readGroup();
        const bottom = readGroup();
        return { type: "binom", top, bottom };
      }
      case "underbrace":
      case "overbrace": {
        const body = readGroup();
        let label = [];
        if (peek().type === "sub" || peek().type === "sup") {
          next();
          label = readGroup();
        }
        return { type: name, body, label };
      }
      case "tag": {
        return { type: "tag", value: readRawGroupText() };
      }
      case "text":
      case "textrm":
      case "textnormal":
      case "mbox":
      case "hbox": {
        const text = readRawGroupText();
        return { type: "text", value: text };
      }
      case "mathrm":
      case "mathsf":
      case "mathtt":
      case "operatorname":
      case "mathnormal": {
        const body = readGroup();
        return { type: "upright", body };
      }
      case "mathbf":
      case "boldsymbol":
      case "bm":
      case "bm": {
        const body = readGroup();
        return { type: "bold", body };
      }
      case "mathit": {
        return { type: "group", body: readGroup() };
      }
      case "mathcal":
      case "mathscr":
      case "mathfrak": {
        return { type: "cal", body: readGroup() };
      }
      case "mathbb": {
        return { type: "bb", body: readGroup() };
      }
      case "hat":
      case "widehat": return accent("hat", readGroup());
      case "tilde":
      case "widetilde": return accent("tilde", readGroup());
      case "bar":
      case "overline": return accent("bar", readGroup());
      case "vec": return accent("vec", readGroup());
      case "dot": return accent("dot", readGroup());
      case "ddot": return accent("ddot", readGroup());
      case "check": return accent("check", readGroup());
      case "breve": return accent("breve", readGroup());
      case "underline": return accent("underline", readGroup());
      case "left": {
        const open = readDelimiter();
        const body = parseSequence();
        let close = "";
        if (peek().type === "cmd" && peek().name === "right") {
          next();
          close = readDelimiter();
        }
        return { type: "delim", open, close, body };
      }
      case "right": return { type: "atom", value: "" };
      case "middle": {
        const value = readDelimiter();
        return { type: "delimiter", value };
      }
      case "bigl":
      case "bigr":
      case "Bigl":
      case "Bigr":
      case "biggl":
      case "biggr":
      case "Biggl":
      case "Biggr":
      case "big":
      case "Big":
      case "bigg":
      case "Bigg": {
        const value = readDelimiter();
        return { type: "delimiter", value, big: true };
      }
      case "begin": {
        const envName = readRawGroupText().trim();
        return parseEnvironment(envName);
      }
      case "end": {
        readRawGroupText();
        return null;
      }
      case "limits":
      case "nolimits":
      case "displaystyle":
      case "textstyle":
      case "scriptstyle":
      case "color":
      case "hspace":
      case "vspace": {
        if (name === "color" || name === "hspace" || name === "vspace") readRawGroupText();
        return { type: "space", w: "0em" };
      }
      case "quad":
      case "qquad": return { type: "space", w: SPACES[name] };
      case "\\": return { type: "newline" };
      case "sum":
      case "prod":
      case "coprod":
      case "int":
      case "iint":
      case "iiint":
      case "oint":
      case "bigcup":
      case "bigcap":
      case "bigoplus":
      case "bigotimes":
        return { type: "bigop", glyph: BIG_GLYPHS[name], name };
      case "log":
      case "ln":
      case "lg":
      case "exp":
      case "sin":
      case "cos":
      case "tan":
      case "cot":
      case "sec":
      case "csc":
      case "arcsin":
      case "arccos":
      case "arctan":
      case "sinh":
      case "cosh":
      case "tanh":
      case "coth":
      case "max":
      case "min":
      case "sup":
      case "inf":
      case "arg":
      case "det":
      case "dim":
      case "ker":
      case "deg":
      case "gcd":
      case "hom":
      case "Pr":
      case "mod":
      case "bmod":
      case "pmod":
      case "argmax":
      case "argmin":
        return { type: "func", value: name === "argmax" ? "arg max" : name === "argmin" ? "arg min" : name };
      default: {
        if (/^[,;:!]$/.test(name)) return { type: "space", w: SPACES[name] ?? "0.17em" };
        if (GREEK[name]) return { type: "atom", value: GREEK[name], greek: true };
        if (SYMBOLS[name]) return { type: "atom", value: SYMBOLS[name], symbol: true };
        if (/^[{}|]$/.test(name.replace(/^\\/, ""))) return { type: "atom", value: name.replace(/^\\/, ""), symbol: true };
        return { type: "atom", value: name, symbol: true, unknownCommand: true };
      }
    }
  }

  function readDelimiter() {
    const token = peek();
    if (token.type === "char") {
      next();
      return delimChar(token.value);
    }
    if (token.type === "cmd") {
      next();
      return delimChar(token.raw ? token.name : `\\${token.name}`);
    }
    return "";
  }

  function attach(target, token, body) {
    const which = token.type === "prime" ? "sup" : token.type;
    const payload = token.type === "prime" ? [{ type: "atom", value: "′" }] : body;
    if (target.type === "bigop" || target.type === "func" || target.type === "scripts") {
      const nextSup = which === "sup" ? [...(target.sup ?? []), ...payload] : target.sup ?? [];
      const nextSub = which === "sub" ? [...(target.sub ?? []), ...payload] : target.sub ?? [];
      return { ...target, sup: nextSup, sub: nextSub };
    }
    return { type: "scripts", base: target, sup: which === "sup" ? payload : [], sub: which === "sub" ? payload : [] };
  }

  function lastUnitIndex(body) {
    for (let index = body.length - 1; index >= 0; index -= 1) {
      if (body[index].type !== "space") return index;
    }
    return -1;
  }

  function parseUnit() {
    let unit = readAtom();
    if (!unit) return null;
    while (peek().type === "sub" || peek().type === "sup" || peek().type === "prime" ||
      (peek().type === "cmd" && (peek().name === "limits" || peek().name === "nolimits"))) {
      const token = next();
      if (token.type === "cmd") continue;
      const body = peek().type === "open" ? readGroup() : (() => {
        const value = readAtom();
        return value ? [value] : [];
      })();
      unit = attach(unit, token, body);
    }
    return unit;
  }

  function parseSequence() {
    enterParse();
    try {
      const body = [];
      while (!atEnd([])) {
        const start = pos;
        if (peek().type === "newline") {
          next();
          body.push({ type: "space", w: "0.35em" });
          continue;
        }
        if (peek().type === "sub" || peek().type === "sup" || peek().type === "prime") {
          const token = next();
          const index = lastUnitIndex(body);
          if (index === -1) continue;
          const payload = peek().type === "open" ? readGroup() : (() => {
            const value = readAtom();
            return value ? [value] : [];
          })();
          body[index] = attach(body[index], token, payload);
          continue;
        }
        const unit = parseUnit();
        if (unit) body.push(unit);
        if (peek().type === "close") break;
        // 防御性进展检查：任何无法消费 token 的分支都不能让循环原地打转。
        if (pos === start) next();
      }
      return body;
    } finally {
      leaveParse();
    }
  }

  function parseEnvironment(name) {
    enterParse();
    try {
      const spec = name === "array" || name.startsWith("array") ? readRawGroupText() : "";
      const alignments = spec.replace(/[^lcr]/g, "").split("");
      const rows = [];
      let row = [];
      let cell = [];
      const flushCell = () => {
        if (cell.length) row.push(cell);
        cell = [];
      };
      const flushRow = () => {
        flushCell();
        if (row.length) rows.push(row);
        row = [];
      };
      while (pos < tokens.length) {
        const token = peek();
        if (token.type === "eof" || token.type === "close") break;
        if (token.type === "cmd" && token.name === "end") {
          next();
          readRawGroupText();
          break;
        }
        if (token.type === "amp") {
          next();
          flushCell();
          continue;
        }
        if (token.type === "newline") {
          next();
          flushRow();
          continue;
        }
        const start = pos;
        const unit = parseUnit();
        if (unit) cell.push(unit);
        // 环境里遇到裸露的 }、_、^ 等不可消费 token 时，跳过而不是死循环。
        if (pos === start) next();
      }
      flushRow();
      return { type: "matrix", rows, alignments, env: name };
    } finally {
      leaveParse();
    }
  }

  const body = parseSequence();
  return body;
}

// ── 渲染 ───────────────────────────────────────────────────────────────
const LETTER = /^[A-Za-z]$/;

function renderNodes(nodes, ctx) {
  return (nodes ?? []).map((node) => renderNode(node, ctx)).join("");
}

function renderScripts(node, ctx) {
  const base = node.base ? renderNode(node.base, ctx) : "";
  const sup = node.sup?.length ? `<span class="tex-sup">${renderNodes(node.sup, ctx)}</span>` : "";
  const sub = node.sub?.length ? `<span class="tex-sub">${renderNodes(node.sub, ctx)}</span>` : "";
  return `<span class="tex-scripts"><span class="tex-base">${base}</span>${sup}${sub}</span>`;
}

function renderAccent(node, ctx) {
  const body = renderNodes(node.base, ctx);
  const mark = { hat: "ˆ", tilde: "˜", bar: "¯", vec: "→", dot: "˙", ddot: "¨", check: "ˇ", breve: "˘", underline: "_" }[node.kind] ?? "";
  return `<span class="tex-accent is-${node.kind}"><span class="tex-accent-body">${body}</span><span class="tex-accent-mark" aria-hidden="true">${esc(mark)}</span></span>`;
}

function renderMatrix(node, ctx) {
  const align = node.alignments && node.alignments.length ? node.alignments : [];
  const cells = (row) =>
    row
      .map((cell, index) => {
        const a = align[index] ?? "c";
        return `<td style="text-align:${a === "l" ? "left" : a === "r" ? "right" : "center"}">${renderNodes(cell, ctx)}</td>`;
      })
      .join("");
  const rows = node.rows.map((row) => `<tr>${cells(row)}</tr>`).join("");
  const table = `<table class="tex-array"><tbody>${rows}</tbody></table>`;
  if (node.env === "cases") return `<span class="tex-cases"><span class="tex-lbrace" aria-hidden="true">{</span>${table}</span>`;
  if (node.env === "pmatrix") return `<span class="tex-paren" aria-hidden="true">(</span>${table}<span class="tex-paren" aria-hidden="true">)</span>`;
  if (node.env === "bmatrix") return `<span class="tex-paren" aria-hidden="true">[</span>${table}<span class="tex-paren" aria-hidden="true">]</span>`;
  if (node.env === "vmatrix") return `<span class="tex-paren" aria-hidden="true">|</span>${table}<span class="tex-paren" aria-hidden="true">|</span>`;
  return table;
}

function renderBigOp(node, ctx) {
  const glyph = `<span class="tex-op-glyph">${esc(node.glyph)}</span>`;
  const sup = node.sup?.length ? renderNodes(node.sup, ctx) : "";
  const sub = node.sub?.length ? renderNodes(node.sub, ctx) : "";
  if (!ctx.display) {
    return `<span class="tex-bigop-inline">${glyph}${sub}${sup}</span>`;
  }
  return `<span class="tex-bigop is-limits">${sup ? `<span class="tex-lim-sup">${sup}</span>` : ""}${glyph}${sub ? `<span class="tex-lim-sub">${sub}</span>` : ""}</span>`;
}

const BLACKBOARD = {
  A: "𝔸", B: "𝔹", C: "ℂ", D: "𝔻", E: "𝔼", F: "𝔽", G: "𝔾", H: "ℍ", I: "𝕀",
  J: "𝕁", K: "𝕂", L: "𝕃", M: "𝕄", N: "ℕ", O: "𝕆", P: "ℙ", Q: "ℚ", R: "ℝ",
  S: "𝕊", T: "𝕋", U: "𝕌", V: "𝕍", W: "𝕎", X: "𝕏", Y: "𝕐", Z: "ℤ",
  a: "𝕒", b: "𝕓", c: "𝕔", d: "𝕕", e: "𝕖", f: "𝕗", g: "𝕘", h: "𝕙", i: "𝕚",
  j: "𝕛", k: "𝕜", l: "𝕝", m: "𝕞", n: "𝕟", o: "𝕠", p: "𝕡", q: "𝕢", r: "𝕣",
  s: "𝕤", t: "𝕥", u: "𝕦", v: "𝕧", w: "𝕨", x: "𝕩", y: "𝕪", z: "𝕫",
  "0": "𝟘", "1": "𝟙", "2": "𝟚", "3": "𝟛", "4": "𝟜", "5": "𝟝", "6": "𝟞", "7": "𝟟", "8": "𝟠", "9": "𝟡",
};

function walkText(nodes, fn) {
  return (nodes ?? []).map((node) => {
    if (node.type === "atom" && !node.symbol) return { ...node, value: fn(node.value) };
    if (node.type === "text") return { ...node, value: fn(node.value) };
    return node;
  });
}

function renderNode(node, ctx) {
  switch (node.type) {
    case "atom": {
      const value = esc(node.value);
      if (!node.value) return "";
      if (LETTER.test(node.value) && !node.symbol) return `<i class="tex-mi">${value}</i>`;
      return `<span class="tex-mn">${value}</span>`;
    }
    case "space":
      return `<span class="tex-space" style="width:${esc(node.w)}"></span>`;
    case "text":
      return `<span class="tex-text">${esc(node.value)}</span>`;
    case "func":
      return `<span class="tex-func">${esc(node.value)}</span>`;
    case "group":
      return renderNodes(node.body, ctx);
    case "upright":
      return `<span class="tex-upright">${renderNodes(node.body, ctx)}</span>`;
    case "bold":
      return `<span class="tex-bold">${renderNodes(node.body, ctx)}</span>`;
    case "cal":
      return `<span class="tex-cal">${renderNodes(node.body, ctx)}</span>`;
    case "bb":
      return `<span class="tex-bb">${renderNodes(walkText(node.body, (text) => text.replace(/[A-Za-z]/g, (ch) => BLACKBOARD[ch] ?? ch)), ctx)}</span>`;
    case "frac":
      return `<span class="tex-frac"><span class="tex-num">${renderNodes(node.numerator, ctx)}</span><span class="tex-den">${renderNodes(node.denominator, ctx)}</span></span>`;
    case "binom":
      return `<span class="tex-binom"><span class="tex-paren" aria-hidden="true">(</span><span class="tex-frac"><span class="tex-num">${renderNodes(node.top, ctx)}</span><span class="tex-den">${renderNodes(node.bottom, ctx)}</span></span><span class="tex-paren" aria-hidden="true">)</span></span>`;
    case "sqrt": {
      const index = node.index?.length ? `<span class="tex-root-index">${renderNodes(node.index, ctx)}</span>` : "";
      return `<span class="tex-sqrt">${index}<span class="tex-radical" aria-hidden="true">√</span><span class="tex-radicand">${renderNodes(node.body, ctx)}</span></span>`;
    }
    case "scripts":
      return renderScripts(node, ctx);
    case "accent":
      return renderAccent(node, ctx);
    case "underbrace":
    case "overbrace": {
      const mark = node.type === "underbrace" ? "⏟" : "⏞";
      const label = node.label?.length ? `<span class="tex-brace-label">${renderNodes(node.label, ctx)}</span>` : "";
      const body = `<span class="tex-brace-body">${renderNodes(node.body, ctx)}</span>`;
      return node.type === "underbrace"
        ? `<span class="tex-underbrace">${body}<span class="tex-brace-mark" aria-hidden="true">${mark}</span>${label}</span>`
        : `<span class="tex-underbrace is-over">${label}<span class="tex-brace-mark" aria-hidden="true">${mark}</span>${body}</span>`;
    }
    case "tag":
      return `<span class="tex-tag">(${esc(node.value)})</span>`;
    case "matrix":
      return renderMatrix(node, ctx);
    case "bigop":
      return renderBigOp(node, ctx);
    case "delim": {
      const open = node.open ? `<span class="tex-delim" aria-hidden="true">${esc(node.open)}</span>` : "";
      const close = node.close ? `<span class="tex-delim" aria-hidden="true">${esc(node.close)}</span>` : "";
      return `<span class="tex-delim-pair">${open}${renderNodes(node.body, ctx)}${close}</span>`;
    }
    case "delimiter":
      return `<span class="tex-delim${node.big ? " is-big" : ""}" aria-hidden="true">${esc(node.value)}</span>`;
    default:
      return "";
  }
}

export function renderTex(source, options = {}) {
  const display = Boolean(options.display);
  const raw = String(source ?? "");
  if (raw.length > MAX_TEX_CHARS) return `<code class="tex-fallback">${esc(raw)}</code>`;
  try {
    const body = parse(raw);
    const html = renderNodes(body, { display });
    return `<span class="tex ${display ? "tex-display" : "tex-inline"}">${html}</span>`;
  } catch (error) {
    return `<code class="tex-fallback">${esc(raw)}</code>`;
  }
}
