const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  /import \{ LogOut, /,
  `import { Menu, LogOut, `
);

content = content.replace(
  /const \[hasNewNotifications, setHasNewNotifications\] = useState\(true\);/,
  `const [hasNewNotifications, setHasNewNotifications] = useState(true);\n  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);`
);

const sidebarRegex = /\{\/\* Sidebar \*\/\}[\s\S]*?<aside className="w-\[260px\] bg-\[#0f172a\] text-gray-300 flex flex-col shrink-0 overflow-y-auto">\s*<div className="p-6 flex items-center gap-3">/;
const sidebarReplacement = `{/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={\`fixed lg:static inset-y-0 left-0 z-50 w-[260px] bg-[#0f172a] text-gray-300 flex flex-col shrink-0 overflow-y-auto transition-transform duration-300 ease-in-out \${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}\`}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">`;
content = content.replace(sidebarRegex, sidebarReplacement);

content = content.replace(
  /<div className="text-\[10px\] text-blue-400 uppercase tracking-wider font-semibold">Placement Portal<\/div>\s*<\/div>/,
  `<div className="text-[10px] text-blue-400 uppercase tracking-wider font-semibold">Placement Portal</div>
          </div>
          </div>
          <button onClick={() => setIsMobileMenuOpen(false)} className="lg:hidden text-gray-400 hover:text-white ml-2">
            <X size={20} />
          </button>`
);

const headerRegex = /\{\/\* Header \*\/\}[\s\S]*?<header className="h-20 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between px-8 shrink-0 transition-colors duration-200">\s*<h1 className="text-xl font-bold text-gray-900 dark:text-white">/;
const headerReplacement = `{/* Header */}
        <header className="h-20 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between px-4 md:px-8 shrink-0 transition-colors duration-200">
          <div className="flex items-center gap-3 md:gap-4 overflow-hidden">
            <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white shrink-0">
              <Menu size={24} />
            </button>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white truncate">`;
content = content.replace(headerRegex, headerReplacement);

content = content.replace(
  /<h1 className="text-xl font-bold text-gray-900 dark:text-white truncate">\s*\{location\.pathname === '\/' \? 'Dashboard Overview' : location\.pathname === '\/students' \? 'Student Directory' : navItems\.find\(n => n\.path === location\.pathname\)\?\.label \|\| 'Dashboard'\}\s*<\/h1>\s*<div className="flex items-center gap-6">/,
  `<h1 className="text-xl font-bold text-gray-900 dark:text-white truncate">
              {location.pathname === '/' ? 'Dashboard Overview' : location.pathname === '/students' ? 'Student Directory' : navItems.find(n => n.path === location.pathname)?.label || 'Dashboard'}
            </h1>
          </div>
          
          <div className="flex items-center gap-4 md:gap-6">`
);

content = content.replace(
  /<Link\s*key=\{item\.path\}\s*to=\{item\.path\}/g,
  `<Link
              key={item.path}
              to={item.path}
              onClick={() => setIsMobileMenuOpen(false)}`
);

fs.writeFileSync('src/App.tsx', content);
