const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  /const \[role, setRole\] = useState\("student"\);/,
  `const [role, setRole] = useState("student");\n  const [authCode, setAuthCode] = useState("");`
);

content = content.replace(
  /const handleSubmit = async \(e: React\.FormEvent\) => \{\s*e\.preventDefault\(\);\s*setError\(""\);/,
  `const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!isLogin) {
      if (role === 'student' && authCode !== '5345345') {
        setError("Invalid ID for Student.");
        return;
      }
      if (role === 'tpo' && authCode !== '3452545') {
        setError("Invalid ID for TPO.");
        return;
      }
      if (role === 'recruiter' && authCode !== '654543') {
        setError("Invalid ID for Recruiter.");
        return;
      }
    }`
);

content = content.replace(
  /const handleGoogleSignIn = async \(\) => \{\s*if \(isGoogleLoading\) return;\s*setError\(""\);\s*setIsGoogleLoading\(true\);/,
  `const handleGoogleSignIn = async () => {
    if (isGoogleLoading) return;
    setError("");
    
    if (!isLogin) {
      if (role === 'student' && authCode !== '5345345') {
        setError("Invalid ID for Student.");
        return;
      }
      if (role === 'tpo' && authCode !== '3452545') {
        setError("Invalid ID for TPO.");
        return;
      }
      if (role === 'recruiter' && authCode !== '654543') {
        setError("Invalid ID for Recruiter.");
        return;
      }
    }

    setIsGoogleLoading(true);`
);

content = content.replace(
  /\{\!isLogin && \(\s*<div>\s*<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1\.5">Full Name<\/label>[\s\S]*?<\/div>\s*\)\}/,
  `{!isLogin && (
                <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Enter ID</label>
                  <input type="text" value={authCode} onChange={e => setAuthCode(e.target.value)} required className="w-full rounded-xl border-gray-300 dark:border-gray-600 border px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white dark:placeholder-white" placeholder={\`Enter \${role === 'tpo' ? 'TPO' : role === 'student' ? 'Student' : 'Recruiter'} ID\`} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Full Name</label>
                  <input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full rounded-xl border-gray-300 dark:border-gray-600 border px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white dark:placeholder-white" placeholder="Enter your full name" />
                </div>
                </>
              )}`
);

fs.writeFileSync('src/App.tsx', content);
