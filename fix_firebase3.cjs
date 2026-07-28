const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Applications (TPO view)
content = content.replace(
  /const fetchApplications = \(\) => \{\s*setLoading\(true\);\s*fetchApi\("\/api\/applications"\)\s*\.then\(setApplications\)\s*\.catch\(console\.error\)\s*\.finally\(\(\) => setLoading\(false\)\);\s*\};\s*useEffect\(\(\) => \{\s*fetchApplications\(\);\s*\}, \[\]\);/g,
  `useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "applications"), (snapshot) => {
      const apps = snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) }));
      setApplications(apps);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching applications: ", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);`
);

content = content.replace(
  /await fetchApi\(`\/api\/applications\/\$\{id\}`,\s*\{\s*method: "PATCH",\s*body: JSON\.stringify\(\{ status \}\)\s*\}\);\s*fetchApplications\(\);/,
  `await setDoc(doc(db, "applications", id), { status }, { merge: true });`
);

content = content.replace(
  /await fetchApi\("\/api\/users", \{\s*method: "POST",\s*body: JSON\.stringify\(\{ id: user\.uid, offerLetterUrl: downloadURL \}\)\s*\}\);/,
  `await setDoc(doc(db, "users", user.uid), {\n        offerLetterUrl: downloadURL\n      }, { merge: true });`
);

// ApplyPlacement
content = content.replace(
  /await fetchApi\("\/api\/applications", \{\s*method: "POST",\s*body: JSON\.stringify\(\{\s*\.\.\.formData,\s*userId: localStorage\.getItem\("token"\),\s*timestamp: new Date\(\)\.toISOString\(\)\s*\}\)\s*\}\);/,
  `await addDoc(collection(db, "applications"), {
        ...formData,
        userId: auth.currentUser?.uid || localStorage.getItem("token"),
        timestamp: new Date().toISOString()
      });`
);

// AppliedPlacements specific
content = content.replace(
  /await fetchApi\(`\/api\/applications\/\$\{id\}`,\s*\{\s*method:\s*"DELETE"\s*\}\);\s*const newSelected = new Set\(selectedIds\);\s*newSelected\.delete\(id\);\s*setSelectedIds\(newSelected\);\s*fetchApplications\(\);/,
  `await deleteDoc(doc(db, "applications", id));
      const newSelected = new Set(selectedIds);
      newSelected.delete(id);
      setSelectedIds(newSelected);`
);

content = content.replace(
  /await Promise\.all\(Array\.from\(selectedIds\)\.map\(\(id: string\) => fetchApi\(`\/api\/applications\/\$\{id\}`,\s*\{\s*method:\s*"DELETE"\s*\}\)\)\);\s*setSelectedIds\(new Set\(\)\);\s*fetchApplications\(\);/,
  `await Promise.all(Array.from(selectedIds).map((id: string) => deleteDoc(doc(db, "applications", id))));
      setSelectedIds(new Set());`
);

content = content.replace(
  /await fetchApi\(`\/api\/applications\/\$\{appId\}`,\s*\{\s*method:\s*"PATCH",\s*body:\s*JSON\.stringify\(\{ resumePdfUrl: url \}\)\s*\}\);/,
  `await setDoc(doc(db, "applications", appId), { resumePdfUrl: url }, { merge: true });`
);

// UploadNotifications
content = content.replace(
  /const fetchNotifications = \(\) => \{\s*setLoading\(true\);\s*fetchApi\("\/api\/notifications"\)\s*\.then\(data => \{\s*setNotifications\(data\.sort\(\(a: any, b: any\) => b\.timestamp - a\.timestamp\)\);\s*setLoading\(false\);\s*\}\)\s*\.catch\(error => \{\s*console\.error\("Error fetching notifications: ", error\);\s*setLoading\(false\);\s*\}\);\s*\};\s*useEffect\(\(\) => \{\s*fetchNotifications\(\);\s*\}, \[\]\);/,
  `useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "notifications"), (snapshot) => {
      const notifList = snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) })).sort((a: any, b: any) => b.timestamp - a.timestamp);
      setNotifications(notifList);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching notifications: ", error);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);`
);

content = content.replace(
  /await fetchApi\("\/api\/notifications", \{\s*method: "POST",\s*body: JSON\.stringify\(\{ message: newMessage, timestamp: Date\.now\(\) \}\)\s*\}\);\s*setNewMessage\(""\);\s*fetchNotifications\(\);/,
  `await addDoc(collection(db, "notifications"), {
        message: newMessage,
        timestamp: Date.now()
      });
      setNewMessage("");`
);

content = content.replace(
  /await fetchApi\(`\/api\/notifications\/\$\{id\}`,\s*\{\s*method:\s*"DELETE"\s*\}\);\s*fetchNotifications\(\);/,
  `await deleteDoc(doc(db, "notifications", id));`
);

fs.writeFileSync('src/App.tsx', content);
