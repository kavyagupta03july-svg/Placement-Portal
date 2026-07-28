const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const oldFetchLayout = `useEffect(() => {
    if (role) {
      getDocs(collection(db, "jobs")).then(snap => setGlobalJobs(snap.docs.map(d => ({id: d.id, ...d.data()}))))
    }
  }, [role]);

  useEffect(() => {
    const fetchStudentsData = async () => {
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
    fetchInterviewsData();
  }, [role]);

  useEffect(() => {
    const fetchNotificationsData = () => {
      getDocs(collection(db, "notifications")).then(snap => {
          const data = snap.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) })).sort((a: any, b: any) => b.timestamp - a.timestamp);
          setNotifications(data);
          const lastSeen = Number(localStorage.getItem("lastSeenNotifications")) || 0;
          if (data.length > 0 && data[0].timestamp > lastSeen) {
            setHasNewNotifications(true);
          } else {
            setHasNewNotifications(false);
          }
        })
        .catch(err => console.error("Error fetching notifications:", err));
    };

    fetchNotificationsData();
    window.addEventListener('notificationsUpdated', fetchNotificationsData);

    return () => {
      window.removeEventListener('notificationsUpdated', fetchNotificationsData);
    };
  }, [role]);`;

const newFetchLayout = `useEffect(() => {
    if (!role) return;

    const unsubJobs = onSnapshot(collection(db, "jobs"), (snap) => {
      setGlobalJobs(snap.docs.map(d => ({id: d.id, ...d.data()})));
    });

    let unsubStudents = () => {};
    if (role !== 'student') {
      unsubStudents = onSnapshot(collection(db, "users"), (snap) => {
        const students = snap.docs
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
      });
    }

    const unsubInterviews = onSnapshot(collection(db, "interviews"), (snap) => {
      setInterviewsData(snap.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) })));
    });

    const unsubNotifications = onSnapshot(collection(db, "notifications"), (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) })).sort((a: any, b: any) => b.timestamp - a.timestamp);
      setNotifications(data);
      const lastSeen = Number(localStorage.getItem("lastSeenNotifications")) || 0;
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

content = content.replace(oldFetchLayout, newFetchLayout);

fs.writeFileSync('src/App.tsx', content);
