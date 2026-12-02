import type { ImageMetadata } from 'astro';
import { url } from '@/utils/url';
import ameera from '@/assets/alumni/ameera.jpg';
import saeeda from '@/assets/alumni/saeeda.jpg';
import arwa from '@/assets/alumni/arwa.jpg';
import fiza from '@/assets/alumni/fizakhan.jpg';
import dana from '@/assets/alumni/danalaith.jpg';
import kevser from '@/assets/alumni/kevser.jpg';
import asmatullah from '@/assets/alumni/asmatullah.jpg';
import faisal from '@/assets/alumni/faisal.jpg';

export type AlumniStory = { name: string; note?: string; photo: ImageMetadata; quote: string };

export const alumniStories: AlumniStory[] = [
  {
    name: 'Ameera Mustafa',
    note: 'Head Girl 2020–21',
    photo: ameera,
    quote:
      'I was raised in this school and was pushed to always do my best throughout my 13 years here. The true effort and belief put into the students is what makes NWIS one of the best environments for young generations. I had a great foundation built here.',
  },
  {
    name: 'Shah Faisal',
    note: 'Deputy Head Boy 2018–19',
    photo: faisal,
    quote:
      'Studying at NWIS enabled me to fit easily into university and excel in my degree. Model United Nations, sports competitions and debates developed my teamwork, communication and critical thinking. The 12 years I spent at NWIS were excellent, and I’m proud to be an alumnus.',
  },
  {
    name: 'Saeeda Arooj',
    photo: saeeda,
    quote:
      'I’ve been at NWIS since 2009 and it is my second home. It supported me to take risks and adopt divergent thinking. NWIS isn’t all about academics: it offers numerous extracurricular activities and applauds students for their achievements. I’m proud to belong to such a reputable school.',
  },
  {
    name: 'Fiza Kaleem',
    photo: fiza,
    quote:
      'New World has been a life journey. The teachers brought the best out of me. It’s not an average school: it has strong objectives towards academic excellence and lets every student find their passion, from sports and debates to science fairs and the student council.',
  },
  {
    name: 'Dana Laith',
    photo: dana,
    quote:
      'Studying at NWIS was one of the best experiences of my life. The highly trained teachers were my best friends and are still my role models. Presenting in front of the whole school helped me build confidence and overcome stage fear.',
  },
  {
    name: 'Kevser Civek',
    photo: kevser,
    quote:
      'NWIS pushes and helps IGCSE and A Level students reach their academic goals. Healthy competition, determined teachers and numerous extracurricular opportunities helped me develop speaking, teamwork, leadership, research and time-management skills.',
  },
  {
    name: 'Arwa Akif',
    photo: arwa,
    quote:
      'NWIS taught me the value of hard work, which is the essence of success. My teachers worked tirelessly to help students achieve their goals, and my time at NWIS shaped me into the person I am today.',
  },
  {
    name: 'Asmatullah',
    note: 'Class of 2019',
    photo: asmatullah,
    quote:
      'I studied at New World from Kindergarten until I graduated in 2019. It is a great school. The teachers are very supportive and fair, the staff is excellent, and the rules help keep the school safe and in order.',
  },
];

export const alumniLists = ['2023-24', '2022-23', '2021-22', '2020-21', '2019-20', '2018-19', '2017-18'].map((year) => ({
  year: year.replace('-', '–'),
  href: url(`/documents/alumni/alumni-${year}.pdf`),
}));
