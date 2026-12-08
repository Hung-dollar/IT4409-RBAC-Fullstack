const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");

function assertNoThenChains(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  assert.equal(/\.then\s*\(/.test(content), false, `Found .then() in ${filePath}`);
}

const filesToCheck = [
  "backend/server.js",
  "backend/seed.js",
  "backend/middleware/auth.js",
  "backend/utils/http.js",
  "backend/utils/rbac.js",
  "backend/routes/auth.js",
  "backend/routes/users.js",
  "backend/routes/roles.js",
  "backend/routes/permissions.js",
  "frontend/index.html",
];

for (const rel of filesToCheck) {
  assertNoThenChains(path.join(root, rel));
}

const postman = JSON.parse(
  fs.readFileSync(path.join(root, "postman/RBAC_Fullstack.postman_collection.json"), "utf8")
);
assert.equal(postman.item.length, 3);
assert.ok(postman.item[1].item.length >= 24);

console.log("Static checks passed: no .then() chains, valid Postman collection.");
