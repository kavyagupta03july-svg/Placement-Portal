const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  /const handleLogout = \(\) => \{\s*localStorage\.clear\(\);\s*navigate\("\/login"\);\s*\};/,
  `const handleLogout = async () => {
    try {
      await auth.signOut();
    } catch (err) {
      console.error(err);
    }
    localStorage.clear();
    navigate("/login");
  };`
);

fs.writeFileSync('src/App.tsx', content);
