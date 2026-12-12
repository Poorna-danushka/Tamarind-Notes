/* global __dirname */
const fs = require('node:fs');
const path = require('node:path');

const exampleEnvPath = path.join(__dirname, '.env.example');
const exampleEnv = fs.readFileSync(exampleEnvPath, 'utf8');

for (const line of exampleEnv.split(/\r?\n/)) {
  const separator = line.indexOf('=');
  if (separator < 1 || line.trimStart().startsWith('#')) continue;

  const key = line.slice(0, separator).trim();
  const value = line.slice(separator + 1).trim();
  if (process.env[key] === undefined) process.env[key] = value;
}
