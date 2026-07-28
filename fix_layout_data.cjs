const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  /const \[studentsData, setStudentsData\] = useState<any\[\]>\(\[\]\);/,
  `const [studentsData, setStudentsData] = useState<any[]>([]);\n  const [interviewsData, setInterviewsData] = useState<any[]>([]);`
);

const oldFetchStudents = `const fetchStudentsData = async () => {
      if (role !== 'student') {
        try {
          const snapshot = await getDocs(collection(db, "users"));
          const students = snapshot.docs
            .map(doc => ({ id: doc.id, ...(doc.data() as any) }))
            .filter(u => u.role === 'student')
            .map(u => ({
              id: u.id,
              name: u.name || "Student",
              email: u.email,
              dept: "Unknown",
              initial: (u.name || "S").substring(0, 2).toUpperCase()
            }));
          setStudentsData(students);
        } catch (err) {
          console.error("Error fetching students:", err);
        }
      }
    };

    fetchStudentsData();`;

const newFetchStudents = `const fetchStudentsData = async () => {
      if (role !== 'student') {
        try {
          const snapshot = await getDocs(collection(db, "users"));
          const students = snapshot.docs
            .map(doc => ({ id: doc.id, ...(doc.data() as any) }))
            .filter(u => u.role === 'student')
            .map(u => ({
              id: u.id,
              name: u.name || "Student",
              email: u.email,
              dept: "Unknown",
              initial: (u.name || "S").substring(0, 2).toUpperCase()
            }));
          setStudentsData(students);
        } catch (err) {
          console.error("Error fetching students:", err);
        }
      }
    };

    const fetchInterviewsData = async () => {
      try {
        const snapshot = await getDocs(collection(db, "interviews"));
        setInterviewsData(snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) })));
      } catch (err) {
        console.error("Error fetching interviews:", err);
      }
    };

    fetchStudentsData();
    fetchInterviewsData();`;

content = content.replace(oldFetchStudents, newFetchStudents);

const oldInterviewsDataArray = `const interviewsData = [
    { id: "I001", title: "Frontend Developer", company: "TechNova", candidateName: "Rahul Sharma", date: "Nov 5" },
    { id: "I002", title: "Backend Engineer", company: "FinServe", candidateName: "Priya Patel", date: "Nov 6" },
    { id: "I003", title: "Data Science Intern", company: "DataCore", candidateName: "Amit Singh", date: "Nov 8" },
  ];`;

content = content.replace(oldInterviewsDataArray, '');

fs.writeFileSync('src/App.tsx', content);
