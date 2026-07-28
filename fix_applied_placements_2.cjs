const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  /onClick=\{\(\) => app\.resumePdfUrl \? window\.open\(app\.resumePdfUrl, '_blank'\) : alert\('No resume uploaded by student'\)\}/g,
  `onClick={() => (app.resumePdfUrl || app.resumeLink) ? window.open(app.resumePdfUrl || app.resumeLink, '_blank') : alert('No resume uploaded by student')}`
);
content = content.replace(
  /disabled=\{\!app\.resumePdfUrl\}/g,
  `disabled={!(app.resumePdfUrl || app.resumeLink)}`
);
content = content.replace(
  /app\.resumePdfUrl \? 'bg-blue-50 text-blue-700 hover:bg-blue-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed'/g,
  `(app.resumePdfUrl || app.resumeLink) ? 'bg-blue-50 text-blue-700 hover:bg-blue-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed'`
);

fs.writeFileSync('src/App.tsx', content);
