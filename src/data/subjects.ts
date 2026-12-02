// Cambridge syllabus codes offered at NWIS.
export type SubjectGroup = { level: string; subjects: { code: string; name: string }[] };

export const subjectGroups: SubjectGroup[] = [
  {
    level: 'IGCSE',
    subjects: [
      { code: '0510 / 0511', name: 'English' },
      { code: '0580', name: 'Mathematics' },
      { code: '0508', name: 'Arabic' },
      { code: '0610', name: 'Biology' },
      { code: '0620', name: 'Chemistry' },
      { code: '0625', name: 'Physics' },
      { code: '0478', name: 'Computer Science' },
      { code: '0417', name: 'Information & Communication Technology' },
      { code: '0450', name: 'Business Studies' },
      { code: '0452', name: 'Accounting' },
      { code: '0455', name: 'Economics' },
    ],
  },
  {
    level: 'AS & A Level',
    subjects: [
      { code: '9709', name: 'Mathematics' },
      { code: '9700', name: 'Biology' },
      { code: '9701', name: 'Chemistry' },
      { code: '9702', name: 'Physics' },
      { code: '9618', name: 'Computer Science' },
      { code: '9626', name: 'Information Technology' },
      { code: '9707', name: 'Business' },
      { code: '9706', name: 'Accounting' },
      { code: '9708', name: 'Economics' },
    ],
  },
  {
    level: 'O Level',
    subjects: [
      { code: '3248', name: 'Urdu' },
      { code: '2058', name: 'Islamiyat' },
      { code: '2059', name: 'Pakistan Studies' },
    ],
  },
];

export const universityNotes = [
  'Egyptian universities require eight IGCSE subjects and two A Levels (or four AS Levels), with proof of 12 years of schooling.',
  'Jordanian universities require at least six IGCSE/GCSE subjects and two A Level subjects.',
  'Egyptian and Jordanian universities require Arab students to take Arabic as a First Language.',
  'Pakistani students returning home after O Level need at least five subjects, including Islamiyat, Pakistan Studies and Urdu.',
  'Please check the requirements of your chosen universities before finalising subject choices.',
];
