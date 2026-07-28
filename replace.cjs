const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /const unsubscribe = onSnapshot\(collection\(db, "users"\)[\s\S]*?return \(\) => unsubscribe\(\);\n  \}, \[\]\);/;

const replacement = `fetchApi("/api/users")
      .then(usersList => {
        const students = usersList
          .filter((u: any) => u.role === "student")
          .map((u: any, i: number) => ({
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
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);`;

content = content.replace(regex, replacement);
fs.writeFileSync('src/App.tsx', content);
console.log("Replaced");
