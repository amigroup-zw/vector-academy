// Runner facade for in-platform code playgrounds.
//
// Web and JavaScript code runs only inside a sandboxed iframe. Python and Java
// code runs in the documented teaching interpreters under src/engine. No
// learner code is ever evaluated in the parent document.

import type { CodePlaygroundBlock, CodePlaygroundLanguage } from "../../schemas/content";
import { runJava } from "../engine/javaSubset";
import { runPython } from "../engine/pythonSubset";

export interface ConsoleLine {
  stream: "log" | "warn" | "error" | "result";
  text: string;
}

export interface PlaygroundFiles {
  html: string;
  css: string;
  javascript: string;
  python: string;
  java: string;
}

export const PLAYGROUND_MESSAGE_SOURCE = "vector-code-playground";

export function filesForBlock(block: CodePlaygroundBlock): PlaygroundFiles {
  return {
    html: block.starterHtml,
    css: block.starterCss,
    javascript: block.starterJavaScript,
    python: block.starterPython,
    java: block.starterJava,
  };
}

/** Editors shown for a language, in display order. */
export function editorLanguages(language: CodePlaygroundLanguage): CodePlaygroundLanguage[] {
  if (language === "web") return ["web"];
  return [language];
}

function jsonForInline(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function javaScriptForInline(source: string): string {
  return source.replace(/<\/script/gi, "<\\/script");
}

/**
 * Builds the complete sandboxed document for the web/JavaScript runner.
 * `token` ties messages from a run to the iframe that produced them.
 */
export function buildWebSrcDoc(files: PlaygroundFiles, token: string, runImmediately = true): string {
  const bootstrap = `
(function () {
  var token = ${jsonForInline(token)};
  function serialise(value) {
    if (typeof value === "string") return value;
    if (value === undefined) return "undefined";
    if (value === null) return "null";
    if (value instanceof Error) return value.name + ": " + value.message;
    try { return JSON.stringify(value); } catch (error) { return String(value); }
  }
  function send(stream, values) {
    var text = Array.prototype.map.call(values, serialise).join(" ");
    parent.postMessage({
      source: ${jsonForInline(PLAYGROUND_MESSAGE_SOURCE)},
      token: token,
      stream: stream,
      text: text
    }, "*");
  }
  ["log", "info", "warn", "error"].forEach(function (level) {
    var original = console[level];
    console[level] = function () {
      send(level === "info" ? "log" : level, arguments);
      if (original) original.apply(console, arguments);
    };
  });
  window.addEventListener("error", function (event) {
    send("error", [event.message || "Unknown script error"]);
  });
  window.addEventListener("unhandledrejection", function (event) {
    send("error", ["Unhandled promise rejection: " + serialise(event.reason)]);
  });
})();`;

  const script = runImmediately ? `<script>${javaScriptForInline(files.javascript)}</script>` : "";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none';">
<style>
  html, body { margin: 0; padding: 0; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
  body { padding: 12px; color: #17202a; background: #ffffff; line-height: 1.5; }
  *, *::before, *::after { box-sizing: border-box; max-width: 100%; }
</style>
<style>${files.css}</style>
<script>${bootstrap}</script>
</head>
<body>
${files.html}
${script}
</body>
</html>`;
}

function splitOutput(output: string): ConsoleLine[] {
  if (!output) return [];
  const lines = output.replace(/\r\n/g, "\n").split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  return lines.map((text) => ({ stream: "result" as const, text }));
}

/**
 * Runs non-browser languages and returns lines ready for the console panel.
 */
export function runInterpreter(
  language: CodePlaygroundLanguage,
  files: PlaygroundFiles,
): ConsoleLine[] {
  if (language === "python") {
    const result = runPython(files.python);
    return [
      ...splitOutput(result.output),
      ...(result.error ? [{ stream: "error" as const, text: result.error }] : []),
    ];
  }
  if (language === "java") {
    const result = runJava(files.java);
    return [
      ...splitOutput(result.output),
      ...(result.error ? [{ stream: "error" as const, text: result.error }] : []),
    ];
  }
  return [];
}
