import { initializeApp } from "./app-layout.mjs";

const [target] = process.argv.slice(2);

try {
  if (!target || process.argv.length !== 3) {
    throw new Error("Usage: node init.mjs <existing-project-root>");
  }
  console.log(initializeApp(target));
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
}
