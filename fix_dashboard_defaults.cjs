const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const oldCurrentStats = `let currentStats: any = {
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
      };`;

const newCurrentStats = `let currentStats: any = {
        totalStudents: 0,
        totalCompanies: 0,
        totalJobs: 0,
        activeJobs: 0,
        totalApplications: 0,
        deptData: [
          { name: "CS", Total: 0, Placed: 0 },
          { name: "IT", Total: 0, Placed: 0 },
          { name: "ECE", Total: 0, Placed: 0 },
          { name: "Mech", Total: 0, Placed: 0 }
        ],
        timelineData: [
          { month: "Aug", offers: 0 }
        ],
        currentDrive: {
          companiesSubtitle: "Top Tier",
          avgSalary: "0",
          avgSalarySubtitle: "LPA",
          placed: "0",
          placedSubtitle: "Students"
        }
      };`;

content = content.replace(oldCurrentStats, newCurrentStats);
fs.writeFileSync('src/App.tsx', content);
