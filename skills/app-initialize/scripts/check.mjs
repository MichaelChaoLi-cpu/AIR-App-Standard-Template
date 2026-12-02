import { runAppCheck } from "./app-check.mjs";

const [target] = process.argv.slice(2);

try {
  if (!target || process.argv.length !== 3) {
    throw new Error("Usage: node check.mjs <existing-project-root>");
  }
  process.exitCode = runAppCheck(target);
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
}
