import { TreeNode } from '../utils/treeUtils';

export const afterTenthData: TreeNode = {
  title: "After 10th",
  options: [
    {
      title: "Higher Education",
      options: [
        {
          title: "Academic / Theory-Oriented",
          options: [
            {
              title: "Intermediate (10+2)",
              options: [
                {
                  title: "MPC",
                  outcome: "Engineering, Tech, Research"
                },
                {
                  title: "BiPC",
                  outcome: "Medical, Life Sciences"
                },
                {
                  title: "CEC",
                  outcome: "Law, Civil Services, Commerce"
                },
                {
                  title: "MEC",
                  outcome: "Finance, Accounting, Management"
                },
                {
                  title: "HEC / Arts",
                  outcome: "Humanities, Govt Exams, Teaching"
                }
              ]
            },
            {
              title: "Open Intermediate",
              outcome: "Flexible study, gap years, parallel job or skill"
            }
          ]
        },
        {
          title: "Technical / Skill + Education",
          options: [
            {
              title: "Diploma (Polytechnic)",
              options: [
                { title: "Mechanical" },
                { title: "Civil" },
                { title: "EEE" },
                { title: "ECE" },
                { title: "CSE" },
                {
                  title: "Automobile",
                  outcome: "Lateral entry to BTech, core jobs"
                }
              ]
            },
            {
              title: "Vocational Intermediate",
              options: [
                { title: "Healthcare" },
                { title: "Agriculture" },
                { title: "IT" },
                { title: "Retail" },
                { title: "Tourism" }
              ]
            },
            {
              title: "ITI",
              options: [
                { title: "Electrician" },
                { title: "Fitter" },
                { title: "Welder" },
                { title: "Mechanic" },
                { title: "COPA" }
              ]
            }
          ]
        }
      ]
    },
    {
      title: "Job-Oriented Paths",
      options: [
        {
          title: "Government Jobs",
          options: [
            { title: "Army (GD)" },
            { title: "Police Constable" },
            { title: "SSC MTS" },
            { title: "Railway Group D" },
            { title: "Post Office GDS" },
            { title: "Forest Watcher" },
            { title: "Home Guard" }
          ]
        },
        {
          title: "Private Jobs",
          options: [
            { title: "Data Entry Operator" },
            { title: "Helper / Technician" },
            { title: "Factory Worker" },
            { title: "Delivery Executive" },
            { title: "Office Assistant" },
            { title: "Retail Sales Associate" },
            { title: "Warehouse Executive" }
          ]
        }
      ]
    },
    {
      title: "Competitive / Uniformed Services",
      options: [
        {
          title: "Defence",
          options: [
            { title: "NDA (after Intermediate)" },
            { title: "Army Soldier Trades" },
            { title: "Navy SSR / MR" },
            { title: "Airforce Group X & Y" }
          ]
        },
        {
          title: "Paramilitary",
          options: [
            { title: "BSF" },
            { title: "CRPF" },
            { title: "CISF" }
          ]
        }
      ]
    },
    {
      title: "Skill-Based / Short-Term Courses",
      options: [
        {
          title: "Tech & Digital",
          options: [
            { title: "Computer Basics" },
            { title: "Tally + GST" },
            { title: "Web Design" },
            { title: "Graphic Design" },
            { title: "Video Editing" },
            { title: "MS Office + Data Entry" }
          ]
        },
        {
          title: "Creative",
          options: [
            { title: "Animation" },
            { title: "VFX" },
            { title: "Photography" },
            { title: "Fashion Designing" },
            { title: "Makeup Artist" }
          ]
        },
        {
          title: "Service & Trade",
          options: [
            { title: "Electrician" },
            { title: "Plumber" },
            { title: "AC / Refrigerator Repair" },
            { title: "Automobile Mechanic" },
            { title: "Mobile Repair" }
          ]
        }
      ]
    },
    {
      title: "Business / Self-Employment",
      options: [
        { title: "Small Shop / Retail" },
        { title: "Online Reselling" },
        { title: "YouTube / Content Creation" },
        { title: "Freelancing" },
        { title: "Repair & Service Center" },
        { title: "Agriculture / Dairy / Poultry" }
      ]
    },
    {
      title: "Alternative & Flexible Paths",
      options: [
        { title: "Open Schooling + Job" },
        { title: "ITI + Diploma" },
        { title: "Skill Course + Competitive Exam Prep" },
        { title: "Early Job + Night / Distance Studies" }
      ]
    }
  ]
};
