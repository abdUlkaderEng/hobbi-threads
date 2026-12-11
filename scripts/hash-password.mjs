// Prints the ADMIN_PASSWORD_HASH line to paste into .env.local.
//
//   npm run admin:hash -- "your password"     (ends up in shell history)
//   echo "your password" | npm run admin:hash (does not)
//
// Imports the app's own hashing module, so the CLI and the login path can
// never disagree about the stored format.
import { hashPassword } from "../src/lib/password.ts";

async function readPassword() {
  const fromArgv = process.argv[2];
  if (fromArgv) return fromArgv;

  if (process.stdin.isTTY) return "";

  let piped = "";
  for await (const chunk of process.stdin) piped += chunk;
  return piped.trim();
}

const password = await readPassword();

if (!password) {
  console.error('Usage: npm run admin:hash -- "your password"');
  console.error('   or: echo "your password" | npm run admin:hash');
  process.exit(1);
}

console.log(`ADMIN_PASSWORD_HASH=${await hashPassword(password)}`);
