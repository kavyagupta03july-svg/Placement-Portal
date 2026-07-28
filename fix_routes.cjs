const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /<Route path="\/" element=\{auth\.currentUser \? <Navigate to="\/dashboard" replace \/> : <Login \/>\} \/>\s*<Route path="\/login" element=\{auth\.currentUser \? <Navigate to="\/dashboard" replace \/> : <Login \/>\} \/>/;

const newRoutes = `<Route path="/" element={(auth.currentUser && localStorage.getItem("role")) ? <Navigate to="/dashboard" replace /> : <Login />} />
        <Route path="/login" element={(auth.currentUser && localStorage.getItem("role")) ? <Navigate to="/dashboard" replace /> : <Login />} />`;

content = content.replace(regex, newRoutes);
fs.writeFileSync('src/App.tsx', content);
