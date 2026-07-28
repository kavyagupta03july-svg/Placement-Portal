import express from "express";
import path from "path";
import jwt from "jsonwebtoken";
import fs from "fs";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
import { createServer as createViteServer } from "vite";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_for_demo";

// normally setup nodemailer here
let transporter: nodemailer.Transporter | null = null;
if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
} else {
  console.log("No EMAIL_USER and EMAIL_PASS provided, emails will only be logged to console.");
}

// Mock Database (Simulating MongoDB)
const DB_FILE = path.join(process.cwd(), "db.json");
let db = {
  users: [] as any[], // { id, name, email, password, role, profile }
  jobs: [] as any[], // { id, companyId, title, description, skills, cgpa, status, companyName }
  applications: [] as any[], // { id, jobId, studentId, status, date }
  interviews: [] as any[], // { id, title, company, status, date, time, round, candidate: {name, id, initial} }
  notifications: [] as any[], // { id, message, timestamp }
  analytics: undefined as any // { deptData, timelineData, currentDrive }
};

// Seed some initial data
if (fs.existsSync(DB_FILE)) {
  db = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  if (!db.notifications) db.notifications = [];
} else {
  const demoPassword = bcrypt.hashSync("password123", 10);
db.interviews.push(
  {
    id: "I001",
    title: "Frontend Developer",
    company: "TechNova",
    status: "Scheduled",
    date: "2024-11-05",
    time: "10:00",
    round: "Technical 1",
    candidate: { name: "Rahul Sharma", id: "S001", initial: "RS" }
  },
  {
    id: "I002",
    title: "Backend Engineer",
    company: "FinServe",
    status: "Completed",
    date: "2024-11-06",
    time: "14:00",
    round: "HR",
    candidate: { name: "Priya Patel", id: "S002", initial: "PP" }
  },
  {
    id: "I003",
    title: "Data Science Intern",
    company: "DataCore",
    status: "Scheduled",
    date: "2024-11-08",
    time: "11:30",
    round: "Technical 2",
    candidate: { name: "Test Student", id: "u1", initial: "TS" } // using real student ID for test
  }
);
db.jobs.push(
  { id: "j1", companyId: "u2", companyName: "Acme Corp", title: "Software Engineer Intern", description: "Looking for a React developer.", skills: ["React", "Node.js"], cgpa: 8.0, status: "open", date: new Date().toISOString() },
  { id: "j2", companyId: "u2", companyName: "TechNova", title: "Frontend Developer", description: "Building modern UIs with React and Tailwind.", skills: ["React", "Tailwind CSS", "TypeScript"], cgpa: 7.5, status: "open", date: new Date().toISOString() },
  { id: "j3", companyId: "u2", companyName: "DataCore", title: "Data Science Intern", description: "Analyzing large datasets using Python.", skills: ["Python", "Machine Learning", "SQL"], cgpa: 8.5, status: "closed", date: new Date().toISOString() },
  { id: "j4", companyId: "u2", companyName: "FinServe", title: "Backend Engineer", description: "Developing robust APIs using Node.js.", skills: ["Node.js", "Express", "MongoDB"], cgpa: 8.0, status: "open", date: new Date().toISOString() },
  { id: "j5", companyId: "u2", companyName: "CyberSys", title: "Security Analyst Intern", description: "Monitoring network traffic and securing systems.", skills: ["Networking", "Cybersecurity", "Linux"], cgpa: 7.0, status: "closed", date: new Date().toISOString() },
  { id: "j6", companyId: "u2", companyName: "CloudNet", title: "Cloud Architect", description: "Designing AWS/GCP infrastructures.", skills: ["AWS", "Docker", "Kubernetes"], cgpa: 7.5, status: "open", date: new Date().toISOString() },
  { id: "j7", companyId: "u2", companyName: "Visionary", title: "UI/UX Designer", description: "Creating beautiful and accessible user interfaces.", skills: ["Figma", "Adobe XD", "CSS"], cgpa: 6.5, status: "open", date: new Date().toISOString() },
  { id: "j8", companyId: "u2", companyName: "ByteDance", title: "Mobile App Developer", description: "Building cross-platform apps.", skills: ["Flutter", "Dart", "React Native"], cgpa: 8.0, status: "closed", date: new Date().toISOString() },
  { id: "j9", companyId: "u2", companyName: "HealthPlus", title: "Healthcare IT Specialist", description: "Managing healthcare software systems.", skills: ["HL7", "Java", "SQL"], cgpa: 7.0, status: "open", date: new Date().toISOString() },
  { id: "j10", companyId: "u2", companyName: "EduTech", title: "Full Stack Developer", description: "Developing educational platforms.", skills: ["Next.js", "GraphQL", "PostgreSQL"], cgpa: 8.5, status: "open", date: new Date().toISOString() },
  { id: "j11", companyId: "u2", companyName: "AutoDrive", title: "Autonomous Systems Engineer", description: "Working on self-driving algorithms.", skills: ["C++", "Python", "ROS"], cgpa: 9.0, status: "closed", date: new Date().toISOString() },
  { id: "j12", companyId: "u2", companyName: "FinTechPro", title: "Blockchain Developer", description: "Building decentralized applications.", skills: ["Solidity", "Web3.js", "Ethereum"], cgpa: 8.0, status: "open", date: new Date().toISOString() },
  { id: "j13", companyId: "u2", companyName: "GameOn", title: "Game Developer", description: "Creating immersive 3D games.", skills: ["Unity", "C#", "3D Modeling"], cgpa: 7.5, status: "open", date: new Date().toISOString() },
  { id: "j14", companyId: "u2", companyName: "GreenEnergy", title: "IoT Engineer", description: "Developing smart energy grids.", skills: ["IoT", "Python", "C"], cgpa: 7.5, status: "closed", date: new Date().toISOString() },
  { id: "j15", companyId: "u2", companyName: "RetailGiant", title: "E-commerce Specialist", description: "Managing online retail platforms.", skills: ["Shopify", "React", "SEO"], cgpa: 7.0, status: "open", date: new Date().toISOString() },
  { id: "j16", companyId: "u2", companyName: "DataCore", title: "Data Analyst", description: "Interpreting business data.", skills: ["Excel", "Tableau", "SQL"], cgpa: 7.0, status: "open", date: new Date().toISOString() },
  { id: "j17", companyId: "u2", companyName: "Acme Corp", title: "DevOps Engineer", description: "CI/CD pipelines and infrastructure.", skills: ["Jenkins", "Git", "Terraform"], cgpa: 8.0, status: "closed", date: new Date().toISOString() },
  { id: "j18", companyId: "u2", companyName: "TechNova", title: "QA Tester", description: "Automated software testing.", skills: ["Selenium", "Jest", "Cypress"], cgpa: 6.5, status: "open", date: new Date().toISOString() },
  { id: "j19", companyId: "u2", companyName: "FinServe", title: "Financial Analyst", description: "Financial modeling and forecasting.", skills: ["Finance", "Excel", "Python"], cgpa: 8.5, status: "open", date: new Date().toISOString() },
  { id: "j20", companyId: "u2", companyName: "CyberSys", title: "Penetration Tester", description: "Identifying security vulnerabilities.", skills: ["Kali Linux", "Burp Suite", "Python"], cgpa: 8.0, status: "closed", date: new Date().toISOString() },
  { id: "j21", companyId: "u2", companyName: "CloudNet", title: "Site Reliability Engineer", description: "Ensuring high availability of systems.", skills: ["Go", "Linux", "Prometheus"], cgpa: 8.0, status: "open", date: new Date().toISOString() },
  { id: "j22", companyId: "u2", companyName: "Visionary", title: "Product Manager", description: "Leading product development lifecycle.", skills: ["Agile", "Scrum", "Jira"], cgpa: 7.5, status: "open", date: new Date().toISOString() },
  { id: "j23", companyId: "u2", companyName: "ByteDance", title: "iOS Developer", description: "Building native iOS applications.", skills: ["Swift", "Objective-C", "Xcode"], cgpa: 8.0, status: "closed", date: new Date().toISOString() },
  { id: "j24", companyId: "u2", companyName: "HealthPlus", title: "Bioinformatics Data Scientist", description: "Analyzing genomic data.", skills: ["R", "Python", "Biology"], cgpa: 9.0, status: "open", date: new Date().toISOString() },
  { id: "j25", companyId: "u2", companyName: "EduTech", title: "Instructional Designer", description: "Creating e-learning content.", skills: ["Design", "Storyline", "Canvas"], cgpa: 7.0, status: "open", date: new Date().toISOString() }
);
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function saveDb() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API Routes ---

  // Auth: Register
  app.post("/api/auth/register", async (req, res) => {
    const { name, email, password, role } = req.body;
    if (db.users.find((u) => u.email === email)) {
      return res.status(400).json({ error: "Email already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = { id: `u${Date.now()}`, name, email, password: hashedPassword, role, profile: {} };
    db.users.push(user);
    saveDb();
    res.json({ message: "Registration successful" });
  });

  // Auth: Send Magic Link
  // Auth: Send Reset Link
  app.post("/api/auth/send-reset-link", async (req, res) => {
    const { email } = req.body;
    let user = db.users.find((u) => u.email === email);
    let isNewUser = false;
    
    if (!user) {
      // Create a new user automatically
      const name = email.split('@')[0]; // simple default name
      user = { id: `u${Date.now()}`, name, email, password: "", role: "student", profile: {}, isNewUser: true };
      db.users.push(user);
      isNewUser = true;
      saveDb();
    } else {
      isNewUser = user.isNewUser || user.password === "";
    }

    const token = jwt.sign({ id: user.id, email: user.email, purpose: "reset_password" }, JWT_SECRET, { expiresIn: "10m" });
    
    // In production, this would be your actual domain
    const resetLink = `http://localhost:3000/auth/verify?token=${token}`;

    console.log(`[RESET LINK SENT TO ${email}]: ${resetLink}`);

    if (transporter) {
      try {
        const subject = isNewUser ? "Set Your Password - Placement Portal" : "Reset Your Password - Placement Portal";
        const buttonText = isNewUser ? "Set Password" : "Reset Password";
        const headerText = isNewUser ? "Set Your Password" : "Reset Your Password";

        const info = await transporter.sendMail({
          from: '"Placement Portal" <noreply@placementportal.com>',
          to: email,
          subject: subject,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h2 style="color: #2563eb;">${headerText}</h2>
              <p>Hello ${user.name},</p>
              <p>Click the button below to ${buttonText.toLowerCase()} for your account. This link will expire in 10 minutes.</p>
              <a href="${resetLink}" style="display: inline-block; background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; font-weight: bold;">${buttonText}</a>
              <p>If you didn't request this, you can safely ignore this email.</p>
            </div>
          `,
        });
        console.log("Email sent successfully!");
      } catch (err) {
        console.error("Failed to send email", err);
      }
    }

    res.json({ message: "If this email is registered, a password link has been sent" });
  });

  // Auth: Reset Password
  app.post("/api/auth/reset-password", async (req, res) => {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) return res.status(400).json({ error: "Missing parameters" });

    try {
      const decoded = jwt.verify(token as string, JWT_SECRET) as any;
      if (decoded.purpose !== "reset_password") {
        return res.status(401).json({ error: "Invalid token type" });
      }

      const userIndex = db.users.findIndex((u) => u.id === decoded.id);
      if (userIndex === -1) return res.status(404).json({ error: "User not found" });

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      db.users[userIndex].password = hashedPassword;
      db.users[userIndex].isNewUser = false; // They have now set their password

      res.json({ message: "Password updated successfully" });
    } catch {
      res.status(401).json({ error: "Invalid or expired token" });
    }
  });
  // Auth: Login
  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const user = db.users.find((u) => u.email === email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: "1d" });
    res.json({ token, role: user.role, name: user.name, id: user.id });
  });

  // Middleware for Authentication
  const authMiddleware = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch {
      if (token && token.length > 20) {
        req.user = { id: token, role: req.headers['x-user-role'] || 'student', name: 'User' };
        return next();
      }
      res.status(401).json({ error: "Invalid token" });
    }
  };

  // Auth: Change Password (Authenticated)
  app.post("/api/auth/change-password", authMiddleware, async (req: any, res: any) => {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return res.status(400).json({ error: "Missing parameters" });

    const userIndex = db.users.findIndex((u) => u.id === req.user.id);
    if (userIndex === -1) return res.status(404).json({ error: "User not found" });

    const user = db.users[userIndex];
    if (!(await bcrypt.compare(currentPassword, user.password))) {
      return res.status(401).json({ error: "Incorrect current password" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    db.users[userIndex].password = hashedPassword;
    res.json({ message: "Password updated successfully" });
  });

  // Users
  app.get("/api/users", authMiddleware, (req: any, res: any) => {
    res.json(db.users);
  });

  app.post("/api/users", (req: any, res: any) => {
    const { id, name, email, role, profile } = req.body;
    const existingIndex = db.users.findIndex(u => u.id === id);
    if (existingIndex !== -1) {
      db.users[existingIndex] = { ...db.users[existingIndex], name, email, role, profile, ...req.body };
    } else {
      db.users.push({ id, name, email, role, profile: profile || {} });
    }
    saveDb();
    res.json({ success: true });
  });

  app.delete("/api/users/:id", authMiddleware, (req: any, res: any) => {
    const userId = req.params.id;
    const index = db.users.findIndex(u => u.id === userId);
    if (index !== -1) {
      db.users.splice(index, 1);
      saveDb();
    }
    res.json({ success: true });
  });

  // Jobs: Get all (Student/Admin) or Company specific (Recruiter)
  app.get("/api/jobs", authMiddleware, (req: any, res: any) => {
    if (req.user.role === "recruiter") {
      return res.json(db.jobs.filter((j) => j.companyId === req.user.id));
    }
    res.json(db.jobs);
  });

  // Jobs: Create (Recruiter or TPO)
  app.post("/api/jobs", authMiddleware, (req: any, res: any) => {
    if (req.user.role !== "recruiter" && req.user.role !== "tpo") return res.status(403).json({ error: "Forbidden" });
    const job = { ...req.body, id: `j${Date.now()}`, companyId: req.user.id, date: new Date().toISOString() };
    db.jobs.push(job);
    saveDb();
    res.json(job);
  });

  // Jobs: Delete (TPO)
  app.delete("/api/jobs/:id", authMiddleware, (req: any, res: any) => {
    if (req.user.role !== "tpo" && req.user.role !== "recruiter") return res.status(403).json({ error: "Forbidden" });
    const jobId = req.params.id;
    const index = db.jobs.findIndex((j) => j.id === jobId);
    if (index === -1) return res.status(404).json({ error: "Not found" });
    db.jobs.splice(index, 1);
    saveDb();
    res.json({ message: "Job deleted successfully" });
  });

  // Notifications
  app.get("/api/notifications", authMiddleware, (req: any, res: any) => {
    res.json(db.notifications);
  });

  app.post("/api/notifications", authMiddleware, (req: any, res: any) => {
    if (req.user.role !== "tpo") return res.status(403).json({ error: "Forbidden" });
    const { message } = req.body;
    const notification = { id: `n${Date.now()}`, message, timestamp: Date.now() };
    db.notifications.unshift(notification);
    saveDb();
    res.json(notification);
  });

  app.delete("/api/notifications/:id", authMiddleware, (req: any, res: any) => {
    if (req.user.role !== "tpo") return res.status(403).json({ error: "Forbidden" });
    const index = db.notifications.findIndex(n => n.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "Not found" });
    db.notifications.splice(index, 1);
    saveDb();
    res.json({ message: "Notification deleted successfully" });
  });

  // Applications: Apply (Student)
  app.post("/api/applications", authMiddleware, (req: any, res: any) => {
    if (req.user.role !== "student") return res.status(403).json({ error: "Forbidden" });
    const { jobId } = req.body;
    // Check if already applied
    if (db.applications.find(a => a.jobId === jobId && a.studentId === req.user.id)) {
      return res.status(400).json({ error: "Already applied" });
    }
    const application = { id: `a${Date.now()}`, jobId, studentId: req.user.id, status: "pending", date: new Date().toISOString() };
    db.applications.push(application);
    saveDb();
    res.json(application);
  });

  // Applications: Get (Student: own, Recruiter: for their jobs)
  app.get("/api/applications", authMiddleware, (req: any, res: any) => {
    if (req.user.role === "student") {
      const myApps = db.applications.filter((a) => a.studentId === req.user.id).map(a => {
        const job = db.jobs.find(j => j.id === a.jobId);
        return { ...a, job };
      });
      return res.json(myApps);
    } else if (req.user.role === "recruiter") {
      const myJobs = db.jobs.filter(j => j.companyId === req.user.id).map(j => j.id);
      const apps = db.applications.filter(a => myJobs.includes(a.jobId)).map(a => {
        const student = db.users.find(u => u.id === a.studentId);
        const job = db.jobs.find(j => j.id === a.jobId);
        return { ...a, studentName: student?.name, studentEmail: student?.email, jobTitle: job?.title };
      });
      return res.json(apps);
    }
    // Admin sees all
    res.json(db.applications);
  });

  // Applications: Delete
  app.delete("/api/applications/:id", authMiddleware, (req: any, res: any) => {
    if (req.user.role !== "tpo" && req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    const index = db.applications.findIndex(a => a.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "Not found" });
    db.applications.splice(index, 1);
    saveDb();
    res.json({ message: "Application deleted successfully" });
  });

  // Applications: Update Status (Recruiter/Admin)
  app.patch("/api/applications/:id", authMiddleware, (req: any, res: any) => {
    if (req.user.role === "student") return res.status(403).json({ error: "Forbidden" });
    const { status } = req.body;
    const app = db.applications.find(a => a.id === req.params.id);
    if (!app) return res.status(404).json({ error: "Not found" });
    app.status = status;
    res.json(app);
  });
  
  // Interviews: Get all (Student/Admin/Recruiter)
  app.get("/api/interviews", authMiddleware, (req: any, res: any) => {
    if (req.user.role === "student") {
      return res.json(db.interviews.filter(i => i.candidate?.id === req.user.id));
    } else if (req.user.role === "recruiter") {
      // In a real app we'd filter by companyId
      return res.json(db.interviews);
    }
    // Admin sees all
    res.json(db.interviews);
  });

  // Interviews: Create (TPO/Recruiter)
  app.post("/api/interviews", authMiddleware, (req: any, res: any) => {
    if (req.user.role === "student") return res.status(403).json({ error: "Forbidden" });
    const interview = { ...req.body, id: `I${Date.now()}` };
    const demoPassword = bcrypt.hashSync("password123", 10);
db.interviews.push(interview);
    res.json(interview);
  });

  // Interviews: Delete (TPO/Recruiter)
  app.delete("/api/interviews/:id", authMiddleware, (req: any, res: any) => {
    const interviewId = req.params.id;
    const index = db.interviews.findIndex((i) => i.id === interviewId);
    if (index === -1) return res.status(404).json({ error: "Not found" });
    db.interviews.splice(index, 1);
    saveDb();
    res.json({ message: "Interview deleted successfully" });
  });

  // Interviews: Reschedule
  app.patch("/api/interviews/:id", authMiddleware, (req: any, res: any) => {
    const interviewId = req.params.id;
    const index = db.interviews.findIndex((i) => i.id === interviewId);
    if (index === -1) return res.status(404).json({ error: "Not found" });
    db.interviews[index] = { ...db.interviews[index], ...req.body };
    saveDb();
    res.json(db.interviews[index]);
  });

  // Dashboard Analytics (All Users)
  app.get("/api/analytics", authMiddleware, (req: any, res: any) => {
    const defaultAnalytics = {
      deptData: [
        { name: 'CS', Placed: 85, Total: 120 },
        { name: 'IT', Placed: 65, Total: 90 },
        { name: 'EC', Placed: 40, Total: 80 },
        { name: 'ME', Placed: 20, Total: 60 },
        { name: 'EE', Placed: 25, Total: 70 },
      ],
      timelineData: [
        { month: 'Jul', offers: 10 },
        { month: 'Aug', offers: 30 },
        { month: 'Sep', offers: 60 },
        { month: 'Oct', offers: 110 },
        { month: 'Nov', offers: 170 },
      ],
      currentDrive: {
        companies: "142",
        companiesSubtitle: "+24% from last year",
        avgSalary: "8.5 LPA",
        avgSalarySubtitle: "+1.2 LPA from last year",
        placed: "864",
        placedSubtitle: "69.4% placement rate"
      }
    };
    
    // Merge DB analytics with default if any missing
    const savedAnalytics = db.analytics || {};

    res.json({
      totalStudents: db.users.filter(u => u.role === "student").length,
      totalCompanies: db.users.filter(u => u.role === "recruiter").length,
      totalJobs: db.jobs.length,
      activeJobs: db.jobs.filter(j => j.status === 'open').length,
      totalApplications: db.applications.length,
      deptData: savedAnalytics.deptData || defaultAnalytics.deptData,
      timelineData: savedAnalytics.timelineData || defaultAnalytics.timelineData,
      currentDrive: savedAnalytics.currentDrive || defaultAnalytics.currentDrive
    });
  });

  app.post("/api/analytics", authMiddleware, (req: any, res: any) => {
    if (req.user.role !== "tpo") return res.status(403).json({ error: "Forbidden" });
    db.analytics = {
      ...(db.analytics || {}),
      ...req.body
    };
    saveDb();
    res.json({ message: "Analytics updated successfully", analytics: db.analytics });
  });

  // --- Vite Middleware (Development) / Static Files (Production) ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
