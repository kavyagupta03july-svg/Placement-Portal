const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /if \(\!auth\.currentUser \|\| \!role\) \{[\s\S]*?return <Navigate to="\/login" replace \/>;\s*\}/;

const newBlock = `if (!auth.currentUser || !role) {
    if (auth.currentUser) auth.signOut().catch(console.error);
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("name");
    return <Navigate to="/login" replace />;
  }`;

content = content.replace(regex, newBlock);
fs.writeFileSync('src/App.tsx', content);
