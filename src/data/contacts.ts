export type Contact = {
  name: string;
  role: string;
  phone?: string;
  email?: string;
  /** Links the person to their leadership portrait (id in leadership.ts). */
  leaderId?: string;
};
export type ContactGroup = { id: string; title: string; people: Contact[] };

const MAIN = '+966 13 814 4801';

export const contactGroups: ContactGroup[] = [
  {
    id: 'management',
    title: 'School Management',
    people: [
      { name: 'Ms. Shobha Anand', role: 'CEO', phone: MAIN, email: 'shobha@newworldschool.com.sa', leaderId: 'ceo' },
      { name: 'Ms. Anisha Anand', role: 'Director', phone: MAIN, email: 'anisha@newworldschool.com.sa', leaderId: 'director-anisha' },
      { name: 'Ms. Priyanka Anand', role: 'Director', phone: MAIN, email: 'priyanka@newworldschool.com.sa', leaderId: 'director-priyanka' },
    ],
  },
  {
    id: 'administration',
    title: 'School Administration',
    people: [
      { name: 'Mr. Mubarak Bubshait', role: 'Principal, Boys Section', phone: MAIN, email: 'mubarak@newworldschool.com.sa', leaderId: 'principal-boys' },
      { name: 'Ms. Farida Samman', role: 'Principal, Girls Section', phone: MAIN, email: 'farida@newworldschool.com.sa', leaderId: 'principal-girls' },
      { name: 'Ms. Alaa AlAbdulqader', role: 'Principal, KG / Girls Section', phone: MAIN, email: 'alaa@newworldschool.com.sa' },
      { name: 'Ms. Azra Nayeem', role: 'Academic Director', phone: MAIN, email: 'azra@newworldschool.com.sa', leaderId: 'academic-director' },
      { name: 'Ms. Zubeida Bahraq', role: 'Administration Director', phone: '+966 50 883 1447', email: 'zubeida@newworldschool.com.sa', leaderId: 'administration-director' },
      { name: 'Ms. Sanabel AlFayez', role: 'Student Affairs Manager', phone: '+966 53 915 0180', email: 'sanabel@newworldschool.com.sa' },
      { name: 'Ms. Aisha Mohammed Al Maimany', role: 'Human Resources Manager', phone: MAIN, email: 'aisha@newworldschool.com.sa' },
    ],
  },
  {
    id: 'admissions',
    title: 'Admissions, Accounts & Transport',
    people: [
      { name: 'Ms. Maha', role: 'School Registrar', phone: '+966 53 441 6548', email: 'maha@newworldschool.com.sa' },
      { name: 'Mr. Amin', role: 'Accountant', phone: '+966 54 133 6864', email: 'amin@newworldschool.com.sa' },
      { name: 'Mr. Mark Mariano', role: 'Accountant', phone: '+966 53 889 5802', email: 'mark@newworldschool.com.sa' },
      { name: 'Mr. Sikander', role: 'School Bus Contractor', phone: '+966 56 956 0039' },
    ],
  },
];

export const allContacts = contactGroups.flatMap((g) => g.people.map((p) => ({ ...p, group: g.id })));

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
