const fs = require("fs");
const path = require("path");

const srcDir = path.join(__dirname, "..", "..", "careinindia", "caresinindia", "src");

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      if (!fullPath.includes("node_modules") && !fullPath.includes("dist")) {
        results = results.concat(walk(fullPath));
      }
    } else if (fullPath.endsWith(".jsx") || fullPath.endsWith(".js")) {
      results.push(fullPath);
    }
  });
  return results;
}

const files = walk(srcDir);
const found = [];

files.forEach((f) => {
  const content = fs.readFileSync(f, "utf8");
  const rel = path.relative(srcDir, f).replace(/\\/g, "/");

  // Check for arrays with objects or static data
  const constArrayRegex = /const\s+([a-zA-Z0-9_]+)\s*=\s*\[([\s\S]*?)\];/g;
  let match;
  while ((match = constArrayRegex.exec(content)) !== null) {
    const varName = match[1];
    const body = match[2];
    if (body.includes("{") || body.split("\n").length > 3) {
      found.push({
        file: rel,
        variable: varName,
        hasObjects: body.includes("{"),
        preview: body.trim().slice(0, 150).replace(/\n/g, " "),
      });
    }
  }

  // Check for objects with static nested data
  const constObjRegex = /const\s+([A-Z0-9_]{4,})\s*=\s*\{([\s\S]*?)\};/g;
  while ((match = constObjRegex.exec(content)) !== null) {
    const varName = match[1];
    const body = match[2];
    if (body.split("\n").length > 4) {
      found.push({
        file: rel,
        variable: varName,
        hasObjects: true,
        preview: body.trim().slice(0, 150).replace(/\n/g, " "),
      });
    }
  }
});

console.log("=== AUDIT OF HARDCODED / LOCAL FRONTEND DATA ===");
found.forEach((item) => {
  console.log(`\nFile: ${item.file}`);
  console.log(`Variable: ${item.variable} (Objects: ${item.hasObjects})`);
  console.log(`Preview: ${item.preview}...`);
});
