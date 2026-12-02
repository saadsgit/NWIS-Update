import { url } from '@/utils/url';

export const site = {
  name: 'New World International School',
  shortName: 'NWIS',
  tagline: 'For a Brighter Future',
  description:
    'New World International School (NWIS) in Al Khobar offers a British curriculum from Kindergarten to A Level, accredited by Cognia and preparing students for Cambridge and Pearson Edexcel qualifications.',
  founded: 2002,
  licence: '520-0221',
  phone: '013 814 4801',
  phoneHref: 'tel:+966138144801',
  email: 'newworld@newworldschool.com.sa',
  careersEmail: 'academic@newworldschool.com.sa',
  address: {
    lines: ['Building No. 3779, Tariq Bin Zaid Street', '7442 Qurtabah District', 'Al Khobar 34235, Saudi Arabia'],
    mapsLink: 'https://www.google.com/maps/search/?api=1&query=New+World+International+School+Al+Khobar',
    mapsEmbed:
      'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d14301.693218961736!2d50.1902468!3d26.3451673!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x641f1d5efa48daa!2sNew+World+International+School!5e0!3m2!1sen!2ssa!4v1518418996357',
  },
  lmsUrl: 'https://nwisportal.com/',
  admissionsYear: '2026–2027',
  social: {
    facebook: 'https://www.facebook.com/nwis.official',
    instagram: 'https://www.instagram.com/nwis.official/',
  },
  // The photo gallery albums are still served by the existing PHP gallery.
  legacyGalleryAlbum: (id: number) => `https://www.newworldschool.com.sa/galview.php?functionId=${id}`,
} as const;

export const stats = [
  { value: 2725, label: 'Students', suffix: '' },
  { value: 202, label: 'Teachers', suffix: '' },
  { value: 50, label: 'Nationalities', suffix: '+' },
  { value: 17, label: 'Awards', suffix: '' },
] as const;

export type NavLink = { label: string; href: string; description?: string; icon?: string };
export type NavGroup = { label: string; href: string; children?: NavLink[] };

export const nav: NavGroup[] = [
  {
    label: 'About',
    href: url('/about/'),
    children: [
      { label: 'About NWIS', href: url('/about/'), description: 'Our story, vision and mission' },
      { label: 'Leadership', href: url('/leadership/'), description: 'Messages from the team leading our school' },
      { label: 'Our Staff', href: url('/staff/'), description: 'Leadership team and staff directory' },
      { label: 'Graduate Profile', href: url('/graduate-profile/'), description: 'The qualities every NWIS graduate develops' },
      { label: 'Accolades', href: url('/accolades/'), description: 'Awards and achievements' },
    ],
  },
  {
    label: 'Academics',
    href: url('/programmes/'),
    children: [
      { label: 'Kindergarten', href: url('/programmes/kindergarten/'), description: 'Play-based early years learning' },
      { label: 'Primary School', href: url('/programmes/primary/'), description: 'Strong foundations on the Cambridge Pathway' },
      { label: 'Middle School', href: url('/programmes/middle/'), description: 'Learners aged 11 to 14' },
      { label: 'High School', href: url('/programmes/high/'), description: 'IGCSE, AS & A Level and High School Diploma' },
      { label: 'External Exams', href: url('/external-exams/'), description: 'Checkpoint, IGCSE, AS & A Level' },
      { label: 'Teaching & Learning', href: url('/teaching-learning/'), description: 'Smart classrooms and 21st-century skills' },
    ],
  },
  {
    label: 'Admissions',
    href: url('/admissions/'),
    children: [
      { label: 'How to Apply', href: url('/admissions/'), description: 'Step-by-step admission process' },
      { label: 'Forms & Documents', href: url('/admissions/#documents'), description: 'Download registration forms' },
      { label: 'Fees & Terms', href: url('/admissions/#fees'), description: 'Tuition payment and policies' },
      { label: 'Uniform', href: url('/admissions/uniform/'), description: 'Uniform guide for every grade' },
    ],
  },
  {
    label: 'School Life',
    href: url('/campus/'),
    children: [
      { label: 'Our Campus', href: url('/campus/'), description: 'Facilities, library and safety' },
      { label: 'Students', href: url('/students/'), description: 'Student council, houses and counselling' },
      { label: 'Parents', href: url('/parents/'), description: 'EdConnect LMS and Parent Council' },
      { label: 'Alumni', href: url('/alumni/'), description: 'Our graduates and their stories' },
    ],
  },
  {
    label: 'News & Events',
    href: url('/news/'),
    children: [
      { label: 'News', href: url('/news/'), description: 'Results, awards and school stories', icon: 'newspaper' },
      { label: 'Calendar', href: url('/calendar/'), description: 'Term dates, holidays and exams', icon: 'calendar-days' },
      { label: 'Gallery', href: url('/gallery/'), description: 'Photos from school events', icon: 'images' },
    ],
  },
  { label: 'Contact', href: url('/contact/') },
];
