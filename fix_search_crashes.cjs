const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  /i\.title\.toLowerCase\(\)\.includes\(globalSearch\.toLowerCase\(\)\) \|\| i\.company\.toLowerCase\(\)\.includes\(globalSearch\.toLowerCase\(\)\) \|\| i\.candidateName\.toLowerCase\(\)\.includes\(globalSearch\.toLowerCase\(\)\)/g,
  `(i.title || '').toLowerCase().includes(globalSearch.toLowerCase()) || (i.company || '').toLowerCase().includes(globalSearch.toLowerCase()) || (i.candidateName || '').toLowerCase().includes(globalSearch.toLowerCase())`
);

fs.writeFileSync('src/App.tsx', content);
