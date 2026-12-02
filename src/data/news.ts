// School news and achievements. Newest first. The first item is featured on
// the News page, and the first three appear on the home page.
// Photos are general NWIS photos chosen to suit each story; they do not
// show the students named in the stories.
import type { ImageMetadata } from 'astro';
import classroomGirls from '@/assets/photos/classroom-girls.jpg';
import chemistryLab from '@/assets/photos/chemistry-lab.jpg';
import smartboard from '@/assets/photos/high-smartboard.jpg';
import scienceExperiment from '@/assets/photos/science-experiment.jpg';
import etecAward from '@/assets/accolades/etec.jpg';
import physicsLab from '@/assets/photos/physics-lab.jpg';
import computerLabTeacher from '@/assets/photos/computer-lab-teacher.jpg';

export type NewsItem = {
  id: string;
  title: string;
  detail: string;
  tag: string;
  /** Exam series or period the story refers to, if known. */
  period?: string;
  image: ImageMetadata;
  imageAlt: string;
};

export const news: NewsItem[] = [
  {
    id: 'igcse-english-top-in-world',
    tag: 'Cambridge',
    period: 'Oct/Nov 2026',
    title: 'Top in the World: Cambridge IGCSE English',
    detail: 'Congratulations to Eshaal Arslan on achieving the outstanding distinction of Top in the World in Cambridge IGCSE English in the Oct/Nov 2026 examinations.',
    image: classroomGirls,
    imageAlt: 'Students writing at their desks in an NWIS classroom',
  },
  {
    id: 'pearson-highest-mark-world',
    tag: 'Pearson Edexcel',
    period: 'June 2026',
    title: 'Highest mark in the world',
    detail: 'Congratulations to Lily Mohamed on achieving the highest mark in the world in the June 2026 Pearson Edexcel examination.',
    image: chemistryLab,
    imageAlt: 'A student in a lab coat and goggles running a titration in the chemistry lab',
  },
  {
    id: 'cambridge-excellence-awards-2026',
    tag: 'Cambridge',
    period: 'May/June 2026',
    title: 'Cambridge Excellence Awards 2026',
    detail: 'Congratulations to every student who received the Excellence Award in the Cambridge IGCSE, AS and A Level May/June 2026 session, and thank you to the teachers who guided them.',
    image: smartboard,
    imageAlt: 'High school students following a lesson on the smart board',
  },
  {
    id: 'pearson-highest-mark-middle-east',
    tag: 'Pearson Edexcel',
    period: 'October 2025',
    title: 'Highest mark in the Middle East',
    detail: 'Congratulations to Hana Negmeldin on achieving the highest mark in the Middle East in the October 2025 Pearson Edexcel examination.',
    image: scienceExperiment,
    imageAlt: 'A student in safety goggles testing magnets in a science lesson',
  },
  {
    id: 'etec-excellence-award',
    tag: 'ETEC',
    title: 'ETEC Excellence Award in every division',
    detail: 'NWIS earned the ETEC Excellence Award across all divisions: Elementary, Middle and High School.',
    image: etecAward,
    imageAlt: 'The ETEC Excellence Award announcement with the award trophy',
  },
  {
    id: 'arssdc-runner-up',
    tag: 'Competition',
    title: 'Runner-Up at ARSSDC',
    detail: 'NWIS won Runner-Up and the Social Media Award at the Asian Regional Space Settlement Design Competition.',
    image: physicsLab,
    imageAlt: 'High school students carrying out experiments in the physics lab',
  },
  {
    id: 'research-recognised',
    tag: 'Research',
    title: 'Academic research recognised',
    detail: 'Congratulations to Shereen Farhat on her research titled "Impact of E-Learning Coursewares in Select Higher Educational Institutions of New Delhi".',
    image: computerLabTeacher,
    imageAlt: 'A teacher guiding primary students on laptops in the computer lab',
  },
];

export const newsTags = [...new Set(news.map((n) => n.tag))];
