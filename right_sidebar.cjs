const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const rightSidebarCode = `function RightSidebar() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [interviews, setInterviews] = useState<any[]>([]);

  useEffect(() => {
    const unsubNotif = onSnapshot(collection(db, "notifications"), (snapshot) => {
      setNotifications(snapshot.docs.map(doc => ({id: doc.id, ...(doc.data() as any)})).sort((a: any, b: any) => b.timestamp - a.timestamp).slice(0, 5));
    });
    const unsubInt = onSnapshot(collection(db, "interviews"), (snapshot) => {
      setInterviews(snapshot.docs.map(doc => ({id: doc.id, ...(doc.data() as any)})).slice(0, 3));
    });
    return () => { unsubNotif(); unsubInt(); };
  }, []);

  return (
    <div className="flex flex-col h-full overflow-y-auto p-4 space-y-6">
      <div>
         <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm flex items-center gap-2"><Bell size={16}/> Latest Updates</h3>
         <div className="space-y-3">
            {notifications.length > 0 ? notifications.map(n => (
              <div key={n.id} className="p-3 bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-700/50 rounded-lg text-xs hover:border-blue-200 transition-colors">
                <p className="text-gray-800 dark:text-gray-200">{n.message}</p>
                <span className="text-gray-500 dark:text-gray-400 mt-1 block">{new Date(n.timestamp).toLocaleDateString()}</span>
              </div>
            )) : <p className="text-xs text-gray-500">No recent updates.</p>}
         </div>
      </div>
      <hr className="border-gray-200 dark:border-gray-700" />
      <div>
         <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm flex items-center gap-2"><Calendar size={16}/> Upcoming Interviews</h3>
         <div className="space-y-3">
            {interviews.length > 0 ? interviews.map(i => (
              <div key={i.id} className="p-3 bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-700/50 rounded-lg text-xs hover:border-blue-200 transition-colors">
                <p className="font-medium text-gray-900 dark:text-white">{i.company}</p>
                <p className="text-gray-600 dark:text-gray-300">{i.title}</p>
                <span className="text-blue-600 dark:text-blue-400 font-medium mt-1 block">{i.date} {i.time}</span>
              </div>
            )) : <p className="text-xs text-gray-500">No upcoming interviews.</p>}
         </div>
      </div>
    </div>
  );
}

// --- Layout Component ---`;

content = content.replace(/\/\/\s*---\s*Layout Component\s*---/, rightSidebarCode);

const layoutBodyTarget = /<div className="flex-1 overflow-auto bg-slate-50 dark:bg-gray-900 transition-colors duration-200 flex flex-col">\s*<div className="flex-1">\s*\{children\}\s*<\/div>/;

const layoutBodyReplacement = `<div className="flex-1 flex overflow-hidden bg-slate-50 dark:bg-gray-900 transition-colors duration-200">
          <div className="flex-1 overflow-auto flex flex-col">
            <div className="flex-1">
              {children}
            </div>`;

content = content.replace(layoutBodyTarget, layoutBodyReplacement);

const layoutFooterTarget = /<\/footer>\s*<\/div>\s*<\/main>/;
const layoutFooterReplacement = `</footer>
          </div>
          {/* Right Sidebar - matches GitHub changelog area */}
          <aside className="hidden xl:flex w-[300px] bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex-col overflow-y-auto shrink-0 transition-colors duration-200">
            <RightSidebar />
          </aside>
        </div>
      </main>`;

content = content.replace(layoutFooterTarget, layoutFooterReplacement);

fs.writeFileSync('src/App.tsx', content);
