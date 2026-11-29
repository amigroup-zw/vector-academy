import { describe, it, expect } from "vitest";

import { CodePlaygroundBlockSchema } from "../schemas/content";
import { renderBlock } from "../src/ui/lessonBlocks";
import {
  buildWebSrcDoc,
  filesForBlock,
  runInterpreter,
} from "../src/ui/codePlaygroundRunner";
import { runPython } from "../src/engine/pythonSubset";
import { runJava } from "../src/engine/javaSubset";

const webBlock = CodePlaygroundBlockSchema.parse({
  id: "py-l2-b01",
  type: "codePlayground",
  heading: "Decide with if",
  prompt: "Edit the threshold and run the code.",
  language: "web",
  starterHtml: '<h1 id="title">Hello</h1>',
  starterCss: "h1 { color: teal; }",
  starterJavaScript: 'document.getElementById("title").textContent = "Hi";',
  task: "Change the heading text.",
  expectedOutput: "Hi",
  hints: ["Look for textContent."],
});

describe("code playground schema and renderer", () => {
  it("parses a fully featured playground block with schema defaults", () => {
    expect(webBlock.language).toBe("web");
    expect(webBlock.editorRows).toBe(12);
    expect(webBlock.showPreview).toBe(true);
    expect(webBlock.showConsole).toBe(true);
    expect(webBlock.hints).toEqual(["Look for textContent."]);
  });

  it("renders an editable, sandboxed playground with Run and Reset controls", () => {
    const html = renderBlock(webBlock);
    expect(html).toContain('data-code-playground="py-l2-b01"');
    expect(html).toContain('data-cp-editor="py-l2-b01-html"');
    expect(html).toContain('data-cp-editor="py-l2-b01-css"');
    expect(html).toContain('data-cp-editor="py-l2-b01-javascript"');
    expect(html).toContain('sandbox="allow-scripts"');
    expect(html).not.toContain("allow-same-origin");
    expect(html).toContain("data-cp-run");
    expect(html).toContain("data-cp-reset");
    expect(html).toContain('&lt;h1 id=&quot;title&quot;&gt;');
  });

  it("builds a sandboxed document with a scoped run token and no network access", () => {
    const srcDoc = buildWebSrcDoc(filesForBlock(webBlock), "cp-test-token");
    expect(srcDoc).toContain("cp-test-token");
    expect(srcDoc).toContain("default-src 'none'");
    expect(srcDoc).toContain("connect-src 'none'");
    expect(srcDoc).toContain("parent.postMessage");
    expect(srcDoc).toContain('<h1 id="title">Hello</h1>');
  });

  it("prevents learner JavaScript from escaping its script tag", () => {
    const srcDoc = buildWebSrcDoc(
      { ...filesForBlock(webBlock), javascript: 'console.log("</script><script>bad()</script>")' },
      "cp-token-2",
    );
    expect(srcDoc).not.toContain('<script>bad()</script>');
    expect(srcDoc).toContain("<\\/script>");
  });
});

describe("Python teaching interpreter", () => {
  it("runs variables, f-strings, conditionals and loops", () => {
    const result = runPython(
      `score = 78
if score >= 70:
    grade = "Pass"
else:
    grade = "Retry"
for topic in ["loops", "functions"]:
    print(f"{topic}: {grade}")`,
    );
    expect(result.error).toBeUndefined();
    expect(result.output).toBe("loops: Pass\nfunctions: Pass\n");
  });

  it("runs functions, lists and dictionaries", () => {
    const result = runPython(
      `def total(items):
    result = 0
    for item in items:
        result += item
    return result

prices = {"pen": 2, "book": 9}
print(total([1, 2, 3]), prices.get("book"))`,
    );
    expect(result.error).toBeUndefined();
    expect(result.output).toBe("6 9\n");
  });

  it("runs classes with constructors and methods", () => {
    const result = runPython(
      `class Counter:
    def __init__(self, start):
        self.value = start
    def add(self, amount):
        self.value += amount
        return self.value

c = Counter(4)
print(c.add(3))`,
    );
    expect(result.error).toBeUndefined();
    expect(result.output).toBe("7\n");
  });

  it("runs string methods on literal values", () => {
    const result = runPython(
      `print(", ".join(["a", "b"]))
print("  Hi ".strip().lower())`,
    );
    expect(result.error).toBeUndefined();
    expect(result.output).toBe("a, b\nhi\n");
  });

  it("reports a clear error for unsupported syntax", () => {
    const result = runPython("await something()");
    expect(result.error).toBeTruthy();
  });
});

describe("Java teaching interpreter", () => {
  it("runs main, loops, arrays and methods", () => {
    const result = runJava(
      `class Main {
  public static void main(String[] args) {
    int[] values = new int[3];
    values[0] = 4;
    values[1] = 6;
    values[2] = 8;
    int sum = 0;
    for (int i = 0; i < values.length; i++) {
      sum += values[i];
    }
    System.out.println("Total: " + sum);
  }
}`,
    );
    expect(result.error).toBeUndefined();
    expect(result.output).toBe("Total: 18\n");
  });

  it("runs objects, constructors and encapsulation", () => {
    const result = runJava(
      `class Account {
  private double balance;
  public Account(double opening) {
    balance = opening;
  }
  public void deposit(double amount) {
    balance = balance + amount;
  }
  public double getBalance() {
    return balance;
  }
}
class Main {
  public static void main(String[] args) {
    Account account = new Account(50);
    account.deposit(25);
    System.out.println(account.getBalance());
  }
}`,
    );
    expect(result.error).toBeUndefined();
    expect(result.output).toBe("75\n");
  });

  it("returns console lines through the runner facade", () => {
    const lines = runInterpreter("java", {
      ...filesForBlock(webBlock),
      java: "class Main { public static void main(String[] args) { System.out.println(\"OK\"); } }",
    });
    expect(lines).toEqual([{ stream: "result", text: "OK" }]);
  });
});
