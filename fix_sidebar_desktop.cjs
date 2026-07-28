const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Overlay
const overlayRegex = /\{\/\* Mobile Overlay \*\/\}\s*\{isMobileMenuOpen && \(\s*<div\s*className="fixed inset-0 bg-black\/50 z-40 lg:hidden"\s*onClick=\{\(\) => setIsMobileMenuOpen\(false\)\}\s*\/>\s*\)\}/;
const newOverlay = `{/* Drawer Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}`;
content = content.replace(overlayRegex, newOverlay);

// 2. Sidebar
const sidebarRegex = /\{\/\* Sidebar \*\/\}\s*<aside className=\{\`fixed lg:static inset-y-0 left-0 z-50 w-\[260px\] bg-\[#0f172a\] text-gray-300 flex flex-col shrink-0 overflow-y-auto transition-transform duration-300 ease-in-out \$\{isMobileMenuOpen \? 'translate-x-0' : '-translate-x-full lg:translate-x-0'\}\`\}>/;
const newSidebar = `{/* Sidebar */}
      <aside className={\`fixed inset-y-0 left-0 z-50 w-[260px] bg-[#0f172a] text-gray-300 flex flex-col shrink-0 overflow-y-auto transition-transform duration-300 ease-in-out \${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}\`}>`;
content = content.replace(sidebarRegex, newSidebar);

// 3. Header button (Hamburger menu)
const headerMenuRegex = /<button onClick=\{\(\) => setIsMobileMenuOpen\(true\)\} className="lg:hidden text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white shrink-0">/;
const newHeaderMenu = `<button onClick={() => setIsMobileMenuOpen(true)} className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white shrink-0">`;
content = content.replace(headerMenuRegex, newHeaderMenu);

// 4. Sidebar close button (X)
const sidebarCloseRegex = /<button onClick=\{\(\) => setIsMobileMenuOpen\(false\)\} className="lg:hidden text-gray-400 hover:text-white ml-2">/;
const newSidebarClose = `<button onClick={() => setIsMobileMenuOpen(false)} className="text-gray-400 hover:text-white ml-2">`;
content = content.replace(sidebarCloseRegex, newSidebarClose);

fs.writeFileSync('src/App.tsx', content);
