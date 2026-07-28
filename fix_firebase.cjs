const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// 121: fetchApi("/api/jobs").then(setGlobalJobs).catch(console.error);
content = content.replace(
  /fetchApi\("\/api\/jobs"\)\.then\(setGlobalJobs\)\.catch\(console\.error\);/,
  `getDocs(collection(db, "jobs")).then(snap => setGlobalJobs(snap.docs.map(d => ({id: d.id, ...d.data()}))))`
);

// 126: const usersList = await fetchApi("/api/users");
content = content.replace(
  /const usersList = await fetchApi\("\/api\/users"\);/,
  `const usersSnap = await getDocs(collection(db, "users"));\n          const usersList = usersSnap.docs.map(d => ({id: d.id, ...d.data()}));`
);

// 145: fetchApi("/api/notifications")
content = content.replace(
  /fetchApi\("\/api\/notifications"\)[\s\S]*?\.then\(data => {/,
  `getDocs(collection(db, "notifications")).then(snap => {\n          const data = snap.docs.map(d => ({id: d.id, ...d.data()})).sort((a: any, b: any) => b.timestamp - a.timestamp);`
);

// 420: await fetchApi(`/api/notifications/${notif.id}`, { method: "DELETE" });
content = content.replace(
  /await fetchApi\(`\/api\/notifications\/\$\{notif\.id\}`,\s*\{\s*method:\s*"DELETE"\s*\}\);/,
  `await deleteDoc(doc(db, "notifications", notif.id));`
);

// Login and Google Sign In
content = content.replace(
  /let userRole = role;\s*try \{\s*const usersRes = await fetchApi\("\/api\/users"\);\s*const userDoc = usersRes\.find\(\(u: any\) => u\.id === userCredential\.user\.uid\);\s*if \(userDoc\) userRole = userDoc\.role;\s*\} catch\(e\) \{\}/,
  `const userDoc = await getDoc(doc(db, "users", userCredential.user.uid));\n        const userRole = userDoc.exists() ? userDoc.data().role : role;`
);

content = content.replace(
  /await fetchApi\("\/api\/users", \{\s*method: "POST",\s*body: JSON\.stringify\(\{ id: userCredential\.user\.uid, name, email, role \}\)\s*\}\);/,
  `await setDoc(doc(db, "users", userCredential.user.uid), { name, email, role });`
);

content = content.replace(
  /let userRole = role;\s*let exists = false;\s*try \{\s*const usersRes = await fetchApi\("\/api\/users"\);\s*const userDoc = usersRes\.find\(\(u: any\) => u\.id === result\.user\.uid\);\s*if \(userDoc\) \{\s*userRole = userDoc\.role;\s*exists = true;\s*\}\s*\} catch\(e\) \{\}\s*if \(!exists\) \{\s*await fetchApi\("\/api\/users", \{\s*method: "POST",\s*body: JSON\.stringify\(\{ id: result\.user\.uid, name: result\.user\.displayName \|\| "Google User", email: result\.user\.email, role \}\)\s*\}\);\s*\}/,
  `const userDoc = await getDoc(doc(db, "users", result.user.uid));\n      let userRole = role;\n      if (!userDoc.exists()) {\n        await setDoc(doc(db, "users", result.user.uid), {\n          name: result.user.displayName || "Google User",\n          email: result.user.email,\n          role: role\n        });\n      } else {\n        userRole = userDoc.data().role;\n      }`
);

// 849: fetchApi("/api/analytics")
content = content.replace(
  /const fetchStats = \(\) => \{\s*fetchApi\("\/api\/analytics"\)\s*\.then\(setStats\)\s*\.catch\(console\.error\)\s*\.finally\(\(\) => setLoading\(false\)\);\s*\};\s*useEffect\(\(\) => \{\s*fetchStats\(\);\s*const interval = setInterval\(fetchStats, 10000\);\s*return \(\) => clearInterval\(interval\);\s*\}, \[role\]\);/,
  `useEffect(() => {
    setLoading(true);
    let unsubscribeUsers: any;
    let unsubscribeJobs: any;
    let unsubscribeApps: any;
    let unsubscribeAnalytics: any;

    const loadData = () => {
      let currentStats: any = {
        totalStudents: 0,
        totalCompanies: 0,
        totalJobs: 0,
        activeJobs: 0,
        totalApplications: 0,
        deptData: [
          { name: "CS", Total: 120, Placed: 90 },
          { name: "IT", Total: 80, Placed: 65 },
          { name: "ECE", Total: 95, Placed: 60 },
          { name: "Mech", Total: 60, Placed: 30 }
        ],
        timelineData: [
          { month: "Aug", offers: 15 },
          { month: "Sep", offers: 45 },
          { month: "Oct", offers: 85 },
          { month: "Nov", offers: 120 },
          { month: "Dec", offers: 165 },
          { month: "Jan", offers: 190 },
          { month: "Feb", offers: 245 }
        ],
        currentDrive: {
          companiesSubtitle: "Top Tier",
          avgSalary: "8.5",
          avgSalarySubtitle: "LPA",
          placed: "245",
          placedSubtitle: "Students"
        }
      };

      unsubscribeUsers = onSnapshot(collection(db, "users"), (snapshot) => {
        let students = 0;
        let companies = 0;
        snapshot.forEach(doc => {
          const data = doc.data();
          if (data.role === 'student') students++;
          if (data.role === 'recruiter') companies++;
        });
        currentStats.totalStudents = students;
        currentStats.totalCompanies = companies;
        setStats({...currentStats});
      });

      unsubscribeJobs = onSnapshot(collection(db, "jobs"), (snapshot) => {
        currentStats.totalJobs = snapshot.size;
        currentStats.activeJobs = snapshot.docs.filter(doc => doc.data().status === 'open').length;
        setStats({...currentStats});
      });

      unsubscribeApps = onSnapshot(collection(db, "applications"), (snapshot) => {
        currentStats.totalApplications = snapshot.size;
        setStats({...currentStats});
      });

      unsubscribeAnalytics = onSnapshot(doc(db, "analytics", "dashboard"), (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          currentStats.deptData = data.deptData || currentStats.deptData;
          currentStats.timelineData = data.timelineData || currentStats.timelineData;
          currentStats.currentDrive = data.currentDrive || currentStats.currentDrive;
        }
        setStats({...currentStats});
        setLoading(false);
      });
    };

    loadData();

    return () => {
      if (unsubscribeUsers) unsubscribeUsers();
      if (unsubscribeJobs) unsubscribeJobs();
      if (unsubscribeApps) unsubscribeApps();
      if (unsubscribeAnalytics) unsubscribeAnalytics();
    };
  }, [role]);`
);

content = content.replace(
  /await fetchApi\("\/api\/analytics", \{\s*method: "POST",\s*body: JSON\.stringify\(editData\),\s*\}\);\s*setShowEditModal\(false\);\s*fetchStats\(\);/,
  `await setDoc(doc(db, "analytics", "dashboard"), {
        deptData: editData.deptData,
        timelineData: editData.timelineData,
        currentDrive: editData.currentDrive
      });
      setShowEditModal(false);`
);

fs.writeFileSync('src/App.tsx', content);
