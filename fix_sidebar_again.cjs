const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const overlayRegex = /\{\/\* Drawer Overlay \*\/\}\s*\{isMobileMenuOpen && \(\s*<div\s*className="fixed inset-0 bg-black\/50 z-40"\s*onClick=\{\(\) => setIsMobileMenuOpen\(false\)\}\s*\/>\s*\)\}/;
const newOverlay = `{/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}`;
content = content.replace(overlayRegex, newOverlay);

const sidebarRegex = /\{\/\* Sidebar \*\/\}\s*<aside className=\{\`fixed inset-y-0 left-0 z-50 w-\[260px\] bg-\[#0f172a\] text-gray-300 flex flex-col shrink-0 overflow-y-auto transition-transform duration-300 ease-in-out \$\{isMobileMenuOpen \? 'translate-x-0' : '-translate-x-full'\}\`\}>/;
const newSidebar = `{/* Sidebar */}
      <aside className={\`fixed lg:static inset-y-0 left-0 z-50 w-[260px] bg-[#0f172a] text-gray-300 flex flex-col shrink-0 overflow-y-auto transition-transform duration-300 ease-in-out \${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}\`}>`;
content = content.replace(sidebarRegex, newSidebar);

const headerMenuRegex = /<button onClick=\{\(\) => setIsMobileMenuOpen\(true\)\} className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white shrink-0">/;
const newHeaderMenu = `<button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white shrink-0">`;
content = content.replace(headerMenuRegex, newHeaderMenu);

const sidebarCloseRegex = /<button onClick=\{\(\) => setIsMobileMenuOpen\(false\)\} className="text-gray-400 hover:text-white ml-2">/;
const newSidebarClose = `<button onClick={() => setIsMobileMenuOpen(false)} className="lg:hidden text-gray-400 hover:text-white ml-2">`;
content = content.replace(sidebarCloseRegex, newSidebarClose);


// Now to fix the routing.
const routerRegex = /<Routes>[\s\S]*?<Route path="\/login" element=\{<Login \/>\} \/>[\s\S]*?<Route path="\/" element=\{<ProtectedRoute><Dashboard \/><\/ProtectedRoute>\} \/>/;
const newRouter = `<Routes>
        <Route path="/" element={auth.currentUser ? <Navigate to="/dashboard" replace /> : <Login />} />
        <Route path="/login" element={auth.currentUser ? <Navigate to="/dashboard" replace /> : <Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/auth/verify" element={<ResetPassword />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />`;
content = content.replace(routerRegex, newRouter);

const protectedRouteNavigate = /return <Navigate to="\/login" replace \/>;/g;
// actually that doesn't need to change, it redirects to /login which is fine (or it can redirect to /). Let's leave it as /login for explicitness.

// update Layout navItems
const navItemsRegex = /\{ path: "\/", icon: LayoutDashboard, label: "Dashboard" \},/;
content = content.replace(navItemsRegex, `{ path: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },`);

// update App.tsx Dashboard Route location.pathname check
const pathnameRegex = /location\.pathname === '\/' \? 'Dashboard Overview'/;
content = content.replace(pathnameRegex, `location.pathname === '/dashboard' ? 'Dashboard Overview'`);

// update navigate("/")
content = content.replace(/navigate\("\/"\);/g, `navigate("/dashboard");`);

fs.writeFileSync('src/App.tsx', content);
