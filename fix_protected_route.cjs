const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /const ProtectedRoute = \(\{ children \}: \{ children: React\.ReactNode \}\) => \{[\s\S]*?return <Layout>\{children\}<\/Layout>;\s*\};/;

const newRoute = `const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  if (!auth.currentUser && !token) return <Navigate to="/login" replace />;
  if (!auth.currentUser || !role) {
    // If token exists but Firebase auth is not signed in (e.g. they cleared cookies but kept local storage)
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("name");
    return <Navigate to="/login" replace />;
  }
  return <Layout>{children}</Layout>;
};`;

content = content.replace(regex, newRoute);
fs.writeFileSync('src/App.tsx', content);
