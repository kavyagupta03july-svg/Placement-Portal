const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /function AppliedPlacements\(\) \{[\s\S]*?if \(loading\) return <Spinner className="h-\[60vh\]" \/>;/;

const replacement = `function AppliedPlacements() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const role = localStorage.getItem("role");

  useEffect(() => {
    let appsUnsub;
    let usersUnsub;
    let jobsUnsub;
    let appsList = [];
    let usersList = [];
    let jobsList = [];

    const combineData = () => {
      const combined = appsList.map(app => {
        const user = usersList.find(u => u.id === app.userId || u.id === app.studentId);
        const job = jobsList.find(j => j.id === app.jobId);
        return {
          ...app,
          resolvedName: app.fullName || user?.name || 'Unknown Student',
          resolvedStudentId: user?.profile?.studentId || app.studentId || user?.id || 'N/A',
          resolvedDept: app.department || user?.profile?.department || 'Unknown',
          resolvedCgpa: app.cgpa || user?.profile?.cgpa || 'N/A',
          jobTitle: job?.title || 'General Application'
        };
      });
      setApplications(combined);
      setLoading(false);
    };

    appsUnsub = onSnapshot(collection(db, "applications"), (snapshot) => {
      appsList = snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) }));
      combineData();
    });

    usersUnsub = onSnapshot(collection(db, "users"), (snapshot) => {
      usersList = snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) }));
      combineData();
    });
    
    jobsUnsub = onSnapshot(collection(db, "jobs"), (snapshot) => {
      jobsList = snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) }));
      combineData();
    });

    return () => {
      if (appsUnsub) appsUnsub();
      if (usersUnsub) usersUnsub();
      if (jobsUnsub) jobsUnsub();
    };
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, "applications", id));
      const newSelected = new Set(selectedIds);
      newSelected.delete(id);
      setSelectedIds(newSelected);
    } catch (err) {
      console.error("Error deleting application:", err);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    try {
      await Promise.all(Array.from(selectedIds).map((id: string) => deleteDoc(doc(db, "applications", id))));
      setSelectedIds(new Set());
    } catch (err) {
      console.error("Error deleting applications:", err);
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>, appId: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      const fileRef = ref(storage, \`resumes/\${appId}_\${file.name}\`);
      await uploadBytes(fileRef, file);
      const url = await getDownloadURL(fileRef);
      await setDoc(doc(db, "applications", appId), { resumePdfUrl: url }, { merge: true });
      alert("Resume uploaded successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to upload resume.");
    }
  };

  const toggleSelection = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const toggleAll = () => {
    if (selectedIds.size === applications.length && applications.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(applications.map(app => app.id)));
    }
  };

  if (loading) return <Spinner className="h-[60vh]" />;`;

content = content.replace(regex, replacement);

content = content.replace(/<td className="p-4 font-medium text-gray-900 dark:text-white">\{app\.fullName\}<\/td>/, '<td className="p-4 font-medium text-gray-900 dark:text-white">{app.resolvedName}</td>');
content = content.replace(/<td className="p-4 text-gray-600 dark:text-gray-300">\{app\.studentId\}<\/td>/, '<td className="p-4 text-gray-600 dark:text-gray-300">{app.resolvedStudentId.length > 20 ? "ID: "+app.resolvedStudentId.substring(0,8)+"..." : app.resolvedStudentId}</td>');
content = content.replace(/<td className="p-4 text-gray-600 dark:text-gray-300">\{app\.department\}<\/td>/, '<td className="p-4 text-gray-600 dark:text-gray-300">{app.resolvedDept}</td>');
content = content.replace(/<td className="p-4 text-gray-600 dark:text-gray-300">\{app\.cgpa\}<\/td>/, '<td className="p-4 text-gray-600 dark:text-gray-300">{app.resolvedCgpa}</td>');

content = content.replace(
  /<th className="p-4 font-medium text-gray-500 dark:text-gray-400">Department<\/th>/,
  `<th className="p-4 font-medium text-gray-500 dark:text-gray-400">Job Title</th>
                <th className="p-4 font-medium text-gray-500 dark:text-gray-400">Department</th>`
);
content = content.replace(
  /<td className="p-4 text-gray-600 dark:text-gray-300">\{app\.resolvedDept\}<\/td>/,
  `<td className="p-4 text-gray-600 dark:text-gray-300">{app.jobTitle}</td>
                  <td className="p-4 text-gray-600 dark:text-gray-300">{app.resolvedDept}</td>`
);

fs.writeFileSync('src/App.tsx', content);
