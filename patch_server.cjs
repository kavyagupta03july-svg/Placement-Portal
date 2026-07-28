const fs = require('fs');

let server = fs.readFileSync('server.ts', 'utf8');

// Add fs import and DB file handling
server = server.replace('import bcrypt from "bcryptjs";', 'import fs from "fs";\nimport bcrypt from "bcryptjs";');

server = server.replace('const db = {', 'const DB_FILE = path.join(process.cwd(), "db.json");\nlet db = {');

server = server.replace('const demoPassword = bcrypt.hashSync("password123", 10);', `if (fs.existsSync(DB_FILE)) {
  db = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
} else {
  const demoPassword = bcrypt.hashSync("password123", 10);`);

server = server.replace('  { id: "j25", companyId: "u2", companyName: "EduTech", title: "Instructional Designer", description: "Creating e-learning content.", skills: ["Design", "Storyline", "Canvas"], cgpa: 7.0, status: "open", date: new Date().toISOString() }\n);', '  { id: "j25", companyId: "u2", companyName: "EduTech", title: "Instructional Designer", description: "Creating e-learning content.", skills: ["Design", "Storyline", "Canvas"], cgpa: 7.0, status: "open", date: new Date().toISOString() }\n);\n  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));\n}\n\nfunction saveDb() {\n  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));\n}');

server = server.replace('db.users.push(user);\n    res.json({ message: "Registration successful" });', 'db.users.push(user);\n    saveDb();\n    res.json({ message: "Registration successful" });');
server = server.replace('isNewUser = true;\n    }', 'isNewUser = true;\n      saveDb();\n    }');
server = server.replace('db.users[index].profile = { ...db.users[index].profile, ...profileData };\n    }', 'db.users[index].profile = { ...db.users[index].profile, ...profileData };\n      saveDb();\n    }');
server = server.replace('db.jobs.push(job);\n    res.json(job);', 'db.jobs.push(job);\n    saveDb();\n    res.json(job);');
server = server.replace('db.jobs.splice(index, 1);\n    res.json({ message: "Job deleted successfully" });', 'db.jobs.splice(index, 1);\n    saveDb();\n    res.json({ message: "Job deleted successfully" });');
server = server.replace('db.applications.push(application);\n    res.json(application);', 'db.applications.push(application);\n    saveDb();\n    res.json(application);');

fs.writeFileSync('server.ts', server);
console.log('patched');
