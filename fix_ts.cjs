const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  /const data = snap\.docs\.map\(d => \(\{id: d\.id, \.\.\.d\.data\(\)\}\)\)\.sort\(\(a: any, b: any\) => b\.timestamp - a\.timestamp\);/,
  `const data = snap.docs.map(d => ({id: d.id, ...(d.data() as any)})).sort((a: any, b: any) => b.timestamp - a.timestamp);`
);

fs.writeFileSync('src/App.tsx', content);
