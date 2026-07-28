const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /useEffect\(\(\) => \{\s*if \(role\) \{\s*getDocs\(collection\(db, "jobs"\)\)[\s\S]*?window\.removeEventListener\('notificationsUpdated', fetchNotificationsData\);\s*\};\s*\}, \[role\]\);/m;

const newEffects = `useEffect(() => {
    if (!role) return;

    const unsubJobs = onSnapshot(collection(db, "jobs"), (snap) => {
      setGlobalJobs(snap.docs.map(d => ({id: d.id, ...d.data()})));
    });

    let unsubStudents = () => {};
    if (role !== 'student') {
      unsubStudents = onSnapshot(collection(db, "users"), (snap) => {
        const usersList = snap.docs.map(d => ({id: d.id, ...d.data()}));
        const students = usersList
          .filter((u: any) => u.role === 'student')
          .map((u: any, i: number) => ({
            id: u.id,
            name: u.name || "Student",
            email: u.email,
            dept: "Unknown",
            initial: (u.name || "S").substring(0, 2).toUpperCase()
          }));
        setStudentsData(students);
      });
    }

    const unsubInterviews = onSnapshot(collection(db, "interviews"), (snap) => {
      setInterviewsData(snap.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) })));
    });

    const unsubNotifications = onSnapshot(collection(db, "notifications"), (snap) => {
      const data = snap.docs.map(d => ({id: d.id, ...(d.data() as any)})).sort((a: any, b: any) => b.timestamp - a.timestamp);
      setNotifications(data);
      const lastSeen = parseInt(localStorage.getItem("lastSeenNotification") || "0");
      if (data.length > 0 && data[0].timestamp > lastSeen) {
        setHasNewNotifications(true);
      } else {
        setHasNewNotifications(false);
      }
    });

    return () => {
      unsubJobs();
      unsubStudents();
      unsubInterviews();
      unsubNotifications();
    };
  }, [role]);`;

content = content.replace(regex, newEffects);
fs.writeFileSync('src/App.tsx', content);
