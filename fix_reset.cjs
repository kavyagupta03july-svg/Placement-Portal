const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /const res = await fetch\("\/api\/auth\/reset-password"[\s\S]*?if \(!res\.ok\) \{[\s\S]*?return;\s*\}/;

content = content.replace(regex, `throw new Error("Invalid or expired Firebase reset link.");`);

fs.writeFileSync('src/App.tsx', content);
