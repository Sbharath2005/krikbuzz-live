import bcrypt from "bcryptjs";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";

const rl = readline.createInterface({ input: stdin, output: stdout });

const password = await rl.question("Enter a NEW test password: ");

if (password.length < 8 || password.length > 72) {
  console.log("Password must contain 8–72 characters.");
  rl.close();
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);

console.log("\nGenerated password hash:\n");
console.log(hash);

rl.close();