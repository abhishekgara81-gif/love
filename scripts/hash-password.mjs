// Zero-dependency helper to generate scrypt password hashes and SESSION_SECRET for .env.local / Vercel.
// Usage: node scripts/hash-password.mjs "your-password"
// Never commits or prints passwords into source files.

import crypto from "node:crypto";
import readline from "node:readline";

function createScryptHash(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

async function readPassword() {
  const arg = process.argv[2];
  if (arg) return arg;

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question("Enter password to hash (will not be saved): ", (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

const pwd = (await readPassword()).trim();
if (!pwd) {
  console.error("Password cannot be empty.");
  process.exit(1);
}

console.log("\n=== Paste these values into .env.local or Vercel Environment Variables ===\n");
console.log(`PASSWORD_HASH=${createScryptHash(pwd)}`);
console.log(`SESSION_SECRET=${crypto.randomBytes(32).toString("hex")}`);
console.log("\nStore the main user hash as APP_PASSWORD_HASH and a separate strong admin hash as ADMIN_PASSWORD_HASH.\n");
