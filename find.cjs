const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const match = content.match(/const unsubscribe = onSnapshot\(collection\(db, "users"\)[\s\S]*?return \(\) => unsubscribe\(\);\n  \}, \[\]\);/);
if (match) {
  console.log(match[0]);
} else {
  console.log("No match");
}
