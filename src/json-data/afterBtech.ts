import { TreeNode } from '../utils/treeUtils';

export const afterBtechData: TreeNode = {
  title: "After BTech",
  options: [
    {
      title: "Higher Education",
      options: [
        {
          title: "Post-Graduation",
          options: [
            {
              title: "MTech / ME",
              options: [
                { title: "CSE / AI / Data Science" },
                { title: "ECE" },
                { title: "EEE" },
                { title: "Mechanical" },
                { title: "Civil", outcome: "Via GATE" }
              ]
            },
            {
              title: "MBA",
              options: [
                { title: "Finance" },
                { title: "HR" },
                { title: "Marketing" },
                { title: "Operations" },
                { title: "Business Analytics" }
              ]
            },
            {
              title: "MS (Abroad)",
              options: [
                { title: "USA" },
                { title: "UK" },
                { title: "Canada" },
                { title: "Germany" }
              ]
            }
          ]
        },
        {
          title: "Research & Academia",
          options: [
            { title: "PhD" },
            { title: "Research Assistant" },
            { title: "Teaching", outcome: "After MTech / PhD" }
          ]
        }
      ]
    },
    {
      title: "Job-Oriented Paths",
      options: [
        {
          title: "Private Sector Jobs",
          options: [
            { title: "Software Engineer" },
            { title: "Web / App Developer" },
            { title: "Data Analyst / Engineer" },
            { title: "AI / ML Engineer" },
            { title: "QA / Testing Engineer" },
            { title: "DevOps / Cloud Engineer" },
            {
              title: "Core Engineer",
              options: [
                { title: "Mechanical" },
                { title: "Civil" },
                { title: "EEE" },
                { title: "ECE" }
              ]
            },
            { title: "IT Support / Systems Engineer" }
          ]
        },
        {
          title: "Government Jobs",
          options: [
            {
              title: "PSU Jobs",
              outcome: "Via GATE",
              options: [
                { title: "BHEL" },
                { title: "NTPC" },
                { title: "ONGC" },
                { title: "DRDO" }
              ]
            },
            { title: "SSC JE / CGL" },
            { title: "APPSC Group-1 / 2" },
            { title: "Engineering Services (ESE)" },
            { title: "Banking (PO)" },
            { title: "State Electricity Boards" }
          ]
        }
      ]
    },
    {
      title: "Competitive Exams",
      options: [
        {
          title: "Engineering",
          options: [
            { title: "GATE" },
            { title: "ESE" },
            { title: "ISRO / BARC" }
          ]
        },
        {
          title: "Civil Services",
          options: [
            { title: "UPSC" },
            { title: "State PSC" }
          ]
        },
        {
          title: "Defence",
          options: [
            { title: "CDS" },
            { title: "AFCAT" },
            { title: "Technical Entry" }
          ]
        }
      ]
    },
    {
      title: "Skill-Based / Specialization Paths",
      options: [
        {
          title: "IT & Software",
          options: [
            { title: "Full-Stack Development" },
            { title: "Data Science" },
            { title: "Cyber Security" },
            { title: "Cloud (AWS / Azure)" },
            { title: "Blockchain" }
          ]
        },
        {
          title: "Core Engineering Skills",
          options: [
            { title: "AutoCAD / Revit" },
            { title: "Embedded Systems" },
            { title: "PLC / SCADA" },
            { title: "Industrial Automation" }
          ]
        },
        {
          title: "Management & Business",
          options: [
            { title: "Product Management" },
            { title: "Business Analytics" },
            { title: "Project Management" }
          ]
        }
      ]
    },
    {
      title: "Business / Entrepreneurship",
      options: [
        { title: "Startup" },
        { title: "SaaS / App Business" },
        { title: "Freelancing" },
        { title: "Consultancy" },
        { title: "Family Business Expansion" }
      ]
    },
    {
      title: "Alternative & Flexible Paths",
      options: [
        { title: "Job + GATE / UPSC Prep" },
        { title: "Job + MBA (Later)" },
        { title: "Remote / Overseas Jobs" },
        { title: "Career Switch via Skills" }
      ]
    }
  ]
};
