// Course structures checked against TU FOHSS originals. Curriculum selection is explicit;
// no automatic remapping of older user material. Electives are slots, not all compulsory.
export const CURRICULA = [
  {
    id: "tu-2018",
    name: "TU BCA · earlier syllabus",
    url: "https://portal.tu.edu.np/downloads/BCA_Syllabus-compressed_compre_2024_01_30_18_33_22.pdf",
  },
  {
    id: "tu-2025",
    name: "TU BCA · 2025 curriculum",
    url: "https://portal.tu.edu.np/downloads/2025_11_27_15_22_42.pdf",
  },
];
export const COURSE_STRUCTURES = {
  "tu-2018": {
    1: [
      "Computer Fundamentals and Applications",
      "Society and Technology",
      "English I",
      "Mathematics I",
      "Digital Logic",
    ],
    2: [
      "C Programming",
      "Financial Accounting",
      "English II",
      "Mathematics II",
      "Microprocessor and Computer Architecture",
    ],
    3: [
      "Data Structures and Algorithms",
      "Probability and Statistics",
      "System Analysis and Design",
      "Object-Oriented Programming in Java",
      "Web Technology",
    ],
    4: [
      "Operating Systems",
      "Numerical Methods",
      "Software Engineering",
      "Scripting Language",
      "Database Management Systems",
      "Project I",
    ],
    5: [
      "MIS and E-Business",
      "DotNet Technology",
      "Computer Networking",
      "Introduction to Management",
      "Computer Graphics and Animation",
    ],
    6: [
      "Mobile Programming",
      "Distributed System",
      "Applied Economics",
      "Advanced Java Programming",
      "Network Programming",
      "Project II",
    ],
    7: [
      "Cyber Law and Professional Ethics",
      "Cloud Computing",
      "Internship",
      "Elective I",
      "Elective II",
    ],
    8: ["Operations Research", "Project III", "Elective III", "Elective IV"],
  },
  "tu-2025": {
    1: [
      "Computer Fundamentals and Applications",
      "Programming in C",
      "Digital Logic",
      "Mathematics I",
      "Professional Communication and Ethics",
      "Hardware Workshop",
    ],
    2: [
      "Discrete Structure",
      "Microprocessor and Computer Architecture",
      "OOP in Java",
      "Mathematics II",
      "UX/UI Design",
      "Principles of Management",
    ],
    3: [
      "Data Structure and Algorithms",
      "Database Management System",
      "Web Technology I",
      "System Analysis and Design",
      "Probability and Statistics",
      "Applied Economics",
    ],
    4: [
      "Operating Systems",
      "Software Engineering",
      "Numerical Methods",
      "Python Programming",
      "Web Technology II",
      "Project I",
    ],
    5: [
      "Computer Network",
      "Artificial Intelligence",
      "Advance Java Programming",
      "MIS and E-Business",
      "Society and Technology",
      "Project II",
    ],
    6: [
      "Computer Graphics and Animation",
      "Mobile Programming",
      "Cryptography and Network Security",
      "Technical Writing",
      "Distributed System",
      "Project III",
    ],
    7: [
      "Cyber Security and Ethical Hacking",
      "Software Project Management",
      "Financial Accounting",
      "Project IV",
      "Elective I",
      "Elective II",
    ],
    8: ["Cloud Computing", "Internship", "Elective III", "Elective IV"],
  },
};
export const MATERIAL_KINDS = [
  ["notes", "Notes"],
  ["chapter", "Chapter PDF"],
  ["past-paper", "Past paper"],
  ["project", "Project"],
  ["slides", "Slides"],
  ["syllabus", "Syllabus"],
  ["reference", "Reference"],
];
export const curriculumOf = (doc) => doc.curriculumId || "tu-2018";
export const materialLabel = (kind) =>
  MATERIAL_KINDS.find(([id]) => id === kind)?.[1] || "Reference";
