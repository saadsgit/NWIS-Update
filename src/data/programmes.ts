import type { ImageMetadata } from 'astro';
import kgCard from '@/assets/photos/kg-numbers.jpg';
import kgBanner from '@/assets/photos/kg-art.jpg';
import kgExtra from '@/assets/photos/kg-playground.jpg';
import primaryCard from '@/assets/photos/primary-readers.jpg';
import primaryBanner from '@/assets/photos/computer-lab-boys.jpg';
import primaryExtra from '@/assets/photos/primary-presentation.jpg';
import middleCard from '@/assets/photos/middle-science-project.jpg';
import middleBanner from '@/assets/photos/computer-lab-teacher.jpg';
import middleExtra from '@/assets/photos/classroom-girls.jpg';
import highCard from '@/assets/photos/high-smartboard.jpg';
import highBanner from '@/assets/photos/high-school-tutoring.jpg';
import highExtra from '@/assets/photos/mun-winners.jpg';

export type Programme = {
  slug: 'kindergarten' | 'primary' | 'middle' | 'high';
  title: string;
  stage: string;
  summary: string;
  card: ImageMetadata;
  /** CSS object-position for the card photo where the default centre crop misses the subject. */
  cardPosition?: string;
  banner: ImageMetadata;
  extra: ImageMetadata;
  extraAlt: string;
  intro: string[];
  highlightsTitle: string;
  highlights: { icon: string; title: string; text: string }[];
};

export const programmes: Programme[] = [
  {
    slug: 'kindergarten',
    title: 'Kindergarten',
    stage: 'KG 1 – KG 3',
    summary: 'A warm, safe and playful start where curiosity, confidence and a love of learning grow.',
    card: kgCard,
    banner: kgBanner,
    extra: kgExtra,
    extraAlt: 'Kindergarten children playing on the colourful outdoor play area',
    intro: [
      'Welcome to the New World International School Kindergarten section, a warm and welcoming environment full of happy and confident children. Every week something exciting is happening, from Colour Days to International Week and Read-to-Me Week.',
      'Our Kindergarten is committed to active, reflective and creative learning in a safe, nurturing environment. Our dedicated team develops in each child a love of learning, a strong sense of belonging, compassion for others and an appreciation of the amazing world around them.',
      'We balance a rich academic environment with creative and purposeful play, following the British curriculum through a creative framework that produces academically motivated, physically active and emotionally supported children.',
    ],
    highlightsTitle: 'What makes our early years special',
    highlights: [
      { icon: 'lightbulb', title: 'STEM & STEAM from day one', text: 'Children solve problems by questioning, exploring, innovating and working together, building early critical thinking and reasoning.' },
      { icon: 'monitor-smartphone', title: 'State-of-the-art classrooms', text: 'Smart boards and up-to-date teaching aids help children build skills for lifelong learning.' },
      { icon: 'globe', title: 'A truly global classroom', text: 'Children from many nationalities learn side by side to be accepting, empathetic and responsible global citizens.' },
      { icon: 'heart-handshake', title: 'Partnership with parents', text: 'You are your child’s first educator. Our open communication policy and parent portal keep you close to every milestone.' },
    ],
  },
  {
    slug: 'primary',
    title: 'Primary School',
    stage: 'Cambridge Primary',
    summary: 'Confident, responsible, reflective, innovative and engaged learners, with excellent foundations in every subject.',
    card: primaryCard,
    cardPosition: 'center top',
    banner: primaryBanner,
    extra: primaryExtra,
    extraAlt: 'Primary students presenting their work to the class',
    intro: [
      'New World International School starts learners on an exciting educational journey in their primary years, helping them to become confident, responsible, reflective, innovative and engaged.',
      'With 10 subjects to choose from, including English, Mathematics and Science, our primary programme provides excellent foundations for the next stage of education, with plenty of opportunities to develop creativity, expression and personal wellbeing.',
      'Our primary programme is part of the Cambridge Pathway. Its four stages lead seamlessly from primary to secondary and pre-university years, with each stage building on the learner’s development from the previous one.',
    ],
    highlightsTitle: 'Our approach to primary education',
    highlights: [
      { icon: 'book-open', title: 'A broad, balanced curriculum', text: 'A range of subjects appeals to different learners and introduces new topics that prepare them for future learning.' },
      { icon: 'globe', title: 'A global learner in a local context', text: 'Learners understand their own culture, community and identity within the wider world.' },
      { icon: 'microscope', title: 'Aligned with the latest research', text: 'Curriculum, teaching, learning and assessment are aligned and informed by current research.' },
      { icon: 'clipboard-check', title: 'Cambridge Primary Checkpoint', text: 'Learners sit Cambridge Primary Checkpoint at the end of Grade 6 and receive an internationally benchmarked report.' },
    ],
  },
  {
    slug: 'middle',
    title: 'Middle School',
    stage: 'Ages 11 – 14',
    summary: 'A clear path to secondary study that builds independence, creativity and personal wellbeing.',
    card: middleCard,
    cardPosition: '50% 40%',
    banner: middleBanner,
    extra: middleExtra,
    extraAlt: 'Middle school students working in a bright classroom',
    intro: [
      'NWIS Middle School is typically for learners aged 11 to 14. We prepare students for the next step of their education, steering them to become confident, responsible, reflective, innovative and engaged.',
      'With 10 subjects to choose from, including English, Mathematics and Science, the middle school programme provides a clear path to the next stage of education, alongside opportunities to develop creativity, expression and wellbeing.',
      'Middle School is part of the Cambridge Pathway, so learners progress through it in an age-appropriate way and arrive at IGCSE well prepared.',
    ],
    highlightsTitle: 'Our approach to middle school',
    highlights: [
      { icon: 'compass', title: 'A clear path forward', text: 'Learners progress through the Cambridge Pathway with a wide range of support and optional assessments.' },
      { icon: 'palette', title: 'Creativity and expression', text: 'Core subjects sit alongside opportunities that develop creativity, expression and wellbeing.' },
      { icon: 'globe', title: 'Local roots, global outlook', text: 'We celebrate local culture while helping learners discuss global issues and develop a broad outlook.' },
      { icon: 'clipboard-check', title: 'Cambridge Secondary Checkpoint', text: 'Taken in Grade 7/8, Checkpoint gives diagnostic feedback that guides the move to IGCSE.' },
    ],
  },
  {
    slug: 'high',
    title: 'High School',
    stage: 'IGCSE · AS & A Level · HSD',
    summary: 'Internationally recognised qualifications in Science and Commerce streams that open doors to universities worldwide.',
    card: highCard,
    banner: highBanner,
    extra: highExtra,
    extraAlt: 'NWIS students holding trophies at the Model United Nations conference',
    intro: [
      'NWIS fosters your child’s growth and empowers them to fulfil their potential. Our graduates have the opportunity to change their world, so they develop the values to guide action alongside the tools to be effective.',
      'We prepare students for Cambridge IGCSE, the world’s most popular international qualification for 14 to 16 year olds, followed by Cambridge International AS and A Levels. We also offer High School Diploma courses and examinations.',
      'Teachers identify each student’s strengths and gaps, and bring in research-based interventions, technology and digital tools to help every student achieve their highest potential.',
    ],
    highlightsTitle: 'Choosing the right path',
    highlights: [
      { icon: 'flask-conical', title: 'Science stream', text: 'Physics, Chemistry, Biology, Information Technology and Computer Science.' },
      { icon: 'presentation', title: 'Commerce stream', text: 'Accounting, Business Studies and Economics alongside the core subjects.' },
      { icon: 'languages', title: 'Core subjects', text: 'English, Mathematics and Arabic or Urdu are compulsory for every student.' },
      { icon: 'graduation-cap', title: 'University guidance', text: 'Students typically take 5 to 8 IGCSE subjects. Counsellors help match choices to university entry requirements.' },
    ],
  },
];

export const getProgramme = (slug: Programme['slug']) => programmes.find((p) => p.slug === slug)!;
