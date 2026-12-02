import { cpSync, lstatSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

export function entryAt(path) {
  return lstatSync(path, { throwIfNoEntry: false });
}

export function requireDirectory(path) {
  if (!entryAt(path)?.isDirectory()) {
    throw new Error(`Expected an existing directory at ${path}.`);
  }
}

export function copyNewTree(source, destination) {
  mkdirSync(destination);
  try {
    for (const name of readdirSync(source)) {
      cpSync(join(source, name), join(destination, name), {
        recursive: true,
        force: false,
        errorOnExist: true,
      });
    }
  } catch (error) {
    rmSync(destination, { recursive: true, force: true });
    throw error;
  }
}
