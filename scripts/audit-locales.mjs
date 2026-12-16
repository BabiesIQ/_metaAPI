import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import ts from "typescript";

const project = fileURLToPath(new URL("../", import.meta.url));
const src = path.join(project, "src");
const read = name => fs.readFileSync(path.join(src, name), "utf8");
const parse = (name, text) => ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true);
const locales = JSON.parse(read("lib/platform-locales.json"));

function readDictionary(name, identifier) {
  const file = parse(name, read(name));
  const declaration = file.statements
    .filter(ts.isVariableStatement)
    .flatMap(statement => [...statement.declarationList.declarations])
    .find(item => item.name.getText(file) === identifier);
  function readValue(node) {
    if (ts.isAsExpression(node)) return readValue(node.expression);
    if (ts.isStringLiteralLike(node)) return node.text;
    if (!ts.isObjectLiteralExpression(node)) throw new Error("Expected an object or string in " + identifier);
    return Object.fromEntries(node.properties.filter(ts.isPropertyAssignment).map(property => [
      property.name.text,
      readValue(property.initializer),
    ]));
  }
  return readValue(declaration.initializer);
}

const resources = readDictionary("lib/i18n.ts", "originalResources");
const completion = readDictionary("lib/locale-completion.ts", "localeCompletion");
for (const [code, additions] of Object.entries(completion)) {
  const translation = resources[code].translation;
  for (const [group, entries] of Object.entries(additions)) {
    translation[group] = { ...translation[group], ...entries };
  }
}

const keyed = new Set();
const copy = new Set();
for (const name of fs.readdirSync(src, { recursive: true }).filter(name => name.endsWith(".tsx"))) {
  const file = parse(name, read(name));
  function visit(node) {
    if (ts.isCallExpression(node) && node.expression.getText(file) === "t" && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) {
      const key = node.arguments[0].text;
      const options = node.arguments[1];
      if (options && ts.isObjectLiteralExpression(options) &&
          options.properties.some(property => ts.isPropertyAssignment(property) && property.name.getText(file) === "ns" && property.initializer.getText(file).includes("copy"))) {
        copy.add(key);
      } else {
        keyed.add(key);
      }
    }
    if (ts.isJsxExpression(node) && ts.isJsxElement(node.parent) &&
        node.parent.openingElement.tagName.getText(file) === "UiCopy" &&
        node.expression && ts.isStringLiteral(node.expression)) copy.add(node.expression.text);
    ts.forEachChild(node, visit);
  }
  visit(file);
}

function flat(dictionary = {}) {
  return Object.fromEntries(Object.entries(dictionary).flatMap(([group, entries]) =>
    Object.entries(entries).map(([key, value]) => [group + "." + key, value]),
  ));
}

const english = flat(resources.en.translation);
const unknownKeys = [...keyed].filter(key => !(key in english) && !(key + "_other" in english));
if (unknownKeys.length) {
  console.error("Missing English keys", unknownKeys);
  process.exitCode = 1;
}
for (const [code, { words }] of Object.entries(locales)) {
  if (code === "en") continue;
  const localized = { ...flat(resources[code.split("-")[0]]?.translation), ...flat(resources[code]?.translation) };
  const translated = key => words[english[key]] || localized[key] || localized[key + "_other"];
  const mapped = new Set(Object.keys(english).filter(translated).map(key => english[key]));
  const missingKeys = [...keyed].filter(key => !translated(key)).sort();
  const missingCopy = [...copy].filter(source => !words[source] && !mapped.has(source)).sort();
  console.log(JSON.stringify({
    locale: code,
    keyed: keyed.size,
    copy: copy.size,
    missingKeys: process.argv.includes("--details") ? missingKeys : missingKeys.length,
    missingCopy: process.argv.includes("--details") ? missingCopy : missingCopy.length,
  }));
}
