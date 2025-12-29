import { TreeNode } from '../utils/treeUtils';

export const afterTwelfthData: TreeNode = {
  title: "After 12th",
  options: [
    {
      title: "Engineering & Technology",
      options: [
        {
          title: "BTech / BE",
          options: [
            { title: "Computer Science" },
            { title: "Mechanical" },
            { title: "Civil" },
            { title: "Electrical" },
            { title: "Electronics" },
            { title: "Chemical" }
          ]
        },
        {
          title: "Diploma (Direct Entry)",
          options: [
            { title: "CSE" },
            { title: "Mechanical" },
            { title: "Civil" }
          ]
        }
      ]
    },
    {
      title: "Medical & Health Sciences",
      options: [
        {
          title: "MBBS / BDS",
          outcome: "Via NEET"
        },
        {
          title: "Allied Health",
          options: [
            { title: "Nursing" },
            { title: "Pharmacy" },
            { title: "Physiotherapy" },
            { title: "Laboratory Technology" }
          ]
        }
      ]
    },
    {
      title: "Commerce & Management",
      options: [
        {
          title: "BCom / BBA",
          options: [
            { title: "Finance & Accounting" },
            { title: "Marketing" },
            { title: "HR" }
          ]
        },
        {
          title: "CA / CS / CMA",
          outcome: "Professional courses"
        }
      ]
    },
    {
      title: "Arts & Humanities",
      options: [
        { title: "BA English" },
        { title: "BA Psychology" },
        { title: "BA History" },
        { title: "Mass Communication" }
      ]
    },
    {
      title: "Law",
      options: [
        { title: "BA LLB (5 years)" },
        { title: "BBA LLB (5 years)" }
      ]
    },
    {
      title: "Design & Creative",
      options: [
        { title: "Fashion Designing" },
        { title: "Graphic Design" },
        { title: "Interior Design" },
        { title: "Animation & VFX" }
      ]
    }
  ]
};
