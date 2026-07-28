const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regexDef = /function RightSidebar\(\) \{[\s\S]*?\/\/ --- Layout Component ---/;
content = content.replace(regexDef, '// --- Layout Component ---');

const regexUsage = /\{\/\* Right Sidebar - matches GitHub changelog area \*\/\}\s*<aside className="hidden xl:flex w-\[300px\] bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex-col overflow-y-auto shrink-0 transition-colors duration-200">\s*<RightSidebar \/>\s*<\/aside>/;
content = content.replace(regexUsage, '');

fs.writeFileSync('src/App.tsx', content);
