const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  /fetchApi\("\/api\/users"\)\s*\.then\(usersList => \{\s*const students = usersList\s*\.filter\(\(u: any\) => u\.role === "student"\)\s*\.map\(\(u: any, i: number\) => \(\{\s*id: `S\$\{\(i \+ 1\)\.toString\(\)\.padStart\(3, '0'\)\}`,\s*name: u\.name \|\| "Student",\s*email: u\.email,\s*dept: u\.profile\?\.department \|\| "Unknown",\s*batch: u\.profile\?\.graduationYear \? `Class of \$\{u\.profile\.graduationYear\}` : "Class of 2024",\s*cgpa: u\.profile\?\.cgpa \|\| 0,\s*skills: u\.profile\?\.skills \|\| \[\],\s*status: "Unplaced",\s*initial: \(u\.name \|\| "S"\)\.substring\(0, 2\)\.toUpperCase\(\)\s*\}\)\);\s*setStudentsData\(students\);\s*\}\)\s*\.catch\(console\.error\)\s*\.finally\(\(\) => setLoading\(false\)\);/,
  `const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
      const usersList = snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) }));
      const students = usersList
        .filter(u => u.role === "student")
        .map((u, i) => ({
          id: \`S\${(i + 1).toString().padStart(3, '0')}\`,
          name: u.name || "Student",
          email: u.email,
          dept: u.profile?.department || "Unknown",
          batch: u.profile?.graduationYear ? \`Class of \${u.profile.graduationYear}\` : "Class of 2024",
          cgpa: u.profile?.cgpa || 0,
          skills: u.profile?.skills || [],
          status: "Unplaced",
          initial: (u.name || "S").substring(0, 2).toUpperCase()
        }));
      setStudentsData(students);
      setLoading(false);
    }, (err) => {
      console.error("Error fetching students:", err);
      setLoading(false);
    });
    return () => unsubscribe();`
);

fs.writeFileSync('src/App.tsx', content);
