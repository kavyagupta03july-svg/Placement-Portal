const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Jobs
content = content.replace(
  /const fetchJobs = \(\) => \{\s*setLoading\(true\);\s*fetchApi\("\/api\/jobs"\)\s*\.then\(setJobs\)\s*\.catch\(console\.error\)\s*\.finally\(\(\) => setLoading\(false\)\);\s*\};\s*useEffect\(\(\) => \{\s*fetchJobs\(\);\s*\}, \[\]\);/,
  `useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "jobs"), (snapshot) => {
      const jobsList = snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) }));
      setJobs(jobsList);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching jobs: ", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);`
);

content = content.replace(
  /await fetchApi\("\/api\/jobs", \{\s*method: "POST",\s*body: JSON\.stringify\(\{\s*title: newJobData\.title,\s*companyName: newJobData\.companyName,\s*locationType: newJobData\.locationType,\s*salary: newJobData\.salary,\s*eligibility: newJobData\.eligibility,\s*deadline: newJobData\.deadline,\s*status: "open",\s*\}\)\s*\}\);\s*setShowNewJobModal\(false\);\s*setNewJobData\(\{ title: "", companyName: "", locationType: "", salary: "", eligibility: "", deadline: "" \}\);\s*fetchJobs\(\);/,
  `await addDoc(collection(db, "jobs"), {
        title: newJobData.title,
        companyName: newJobData.companyName,
        locationType: newJobData.locationType,
        salary: newJobData.salary,
        eligibility: newJobData.eligibility,
        deadline: newJobData.deadline,
        status: "open",
        createdAt: new Date().toISOString()
      });
      setShowNewJobModal(false);
      setNewJobData({ title: "", companyName: "", locationType: "", salary: "", eligibility: "", deadline: "" });`
);

content = content.replace(
  /await fetchApi\(`\/api\/jobs\/\$\{jobId\}`,\s*\{\s*method:\s*"DELETE"\s*\}\);\s*fetchJobs\(\);/,
  `await deleteDoc(doc(db, "jobs", jobId));`
);

content = content.replace(
  /await fetchApi\("\/api\/applications", \{\s*method:\s*"POST",\s*body:\s*JSON\.stringify\(\{ jobId \}\)\s*\}\);/,
  `await addDoc(collection(db, "applications"), {
        jobId,
        userId: auth.currentUser?.uid || localStorage.getItem("token"),
        timestamp: new Date().toISOString(),
        status: "Applied"
      });`
);

// Interviews
content = content.replace(
  /const fetchInterviews = \(\) => \{\s*setLoading\(true\);\s*fetchApi\("\/api\/interviews"\)\s*\.then\(setInterviews\)\s*\.catch\(console\.error\)\s*\.finally\(\(\) => setLoading\(false\)\);\s*\};\s*useEffect\(\(\) => \{\s*fetchInterviews\(\);\s*\}, \[\]\);/,
  `useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "interviews"), (snapshot) => {
      const interviewsList = snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) }));
      setInterviews(interviewsList);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching interviews: ", error);
      setLoading(false);
    });
    
    return () => unsubscribe();
  }, []);`
);

content = content.replace(
  /await fetchApi\("\/api\/interviews", \{\s*method: "POST",\s*body: JSON\.stringify\(newInterview\)\s*\}\);\s*setShowScheduleModal\(false\);\s*fetchInterviews\(\);/,
  `await addDoc(collection(db, "interviews"), newInterview);
      setShowScheduleModal(false);`
);

content = content.replace(
  /await fetchApi\(`\/api\/interviews\/\$\{id\}`,\s*\{\s*method:\s*"DELETE"\s*\}\);\s*fetchInterviews\(\);/,
  `await deleteDoc(doc(db, "interviews", id));`
);

content = content.replace(
  /await fetchApi\(`\/api\/interviews\/\$\{rescheduleModal\}`, \{\s*method: "PATCH",\s*body: JSON\.stringify\(\{ date: newDate, time: newTime \}\)\s*\}\);\s*fetchInterviews\(\);/,
  `await setDoc(doc(db, "interviews", rescheduleModal), { date: newDate, time: newTime }, { merge: true });`
);

// Settings - delete user
content = content.replace(
  /await fetchApi\(`\/api\/users\/\$\{auth\.currentUser\.uid\}`,\s*\{\s*method:\s*"DELETE"\s*\}\);/,
  `await deleteDoc(doc(db, "users", auth.currentUser.uid));`
);

fs.writeFileSync('src/App.tsx', content);
