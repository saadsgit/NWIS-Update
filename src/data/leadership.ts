import type { ImageMetadata } from 'astro';
import shobha from '@/assets/leadership/shobha-anand.png';
import anisha from '@/assets/leadership/anisha-anand.png';
import priyanka from '@/assets/leadership/priyanka-anand.png';
import farida from '@/assets/leadership/farida-samman.png';
import mubarak from '@/assets/leadership/mubarak-bubshait.jpg';
import azra from '@/assets/leadership/azra-nayeem.jpg';
import zubeida from '@/assets/leadership/zubeida-bahraq.png';

export type Leader = { id: string; name: string; role: string; photo: ImageMetadata };
export type Message = { id: string; title: string; short: string; author?: string; greeting: string; body: string[] };

export const leaders: Leader[] = [
  { id: 'ceo', name: 'Mrs. Shobha Anand', role: 'Chief Executive Officer', photo: shobha },
  { id: 'director-anisha', name: 'Ms. Anisha Anand', role: 'Director', photo: anisha },
  { id: 'director-priyanka', name: 'Ms. Priyanka Anand', role: 'Director', photo: priyanka },
  { id: 'principal-girls', name: 'Mrs. Farida Samman', role: 'Principal, Girls Section', photo: farida },
  { id: 'principal-boys', name: 'Mr. Mubarak H.K. Bubshait', role: 'Principal, Boys Section', photo: mubarak },
  { id: 'academic-director', name: 'Mrs. Azra Nayeem', role: 'Academic Director', photo: azra },
  { id: 'administration-director', name: 'Mrs. Zubeida Bahraq', role: 'Administration Director', photo: zubeida },
];

export const messages: Message[] = [
  {
    id: 'chairman',
    title: 'Chairman’s Message',
    short: 'Chairman',
    greeting: 'Dear Parents and Students,',
    body: [
      'Teaching children is a full-time commitment and responsibility. I have always believed that education is a combination of various aspects of life in which both teachers and parents are equal contributors. A healthy and educated child is an asset to the family, society, the community and the nation as a whole.',
      'No society in the world has emerged successfully unless a comprehensive and multi-dimensional education process has been initiated in the child’s formative years. It is important for a child to be in an environment which provides academic skills along with playful social interaction.',
      'At New World we have endeavoured to harmonise the needs of the expatriate community in the Eastern Province by providing a healthy blend of academic curriculum and extra-curricular activities, so that children develop an overall personality. Wherever possible, individual national syllabus requirements are incorporated in our curriculum.',
      'I am proud of my well-qualified and experienced staff and am confident they will take care of your specific school needs. I have always encouraged our teachers to be modern in outlook and innovative and independent in their thinking. This, to my mind, is the essence of a good school.',
      'I wish New World International School staff and parents all the best in the noble task of educating and grooming our next generation of responsible members of society.',
    ],
  },
  {
    id: 'ceo',
    title: 'Chief Executive Officer’s Message',
    short: 'CEO',
    author: 'Mrs. Shobha Anand',
    greeting: 'Dear Parents and Students,',
    body: [
      'I am delighted to welcome you to the NWIS website, an invitation for everyone to experience a snapshot of the vibrancy of our school life. As we move into a boundary-less and interconnected world, the quantum of success has grown manifold. With success comes the attitude towards winning and the spirit of achievement, and education should aim to prepare the mindset for excellence.',
      'At New World, education expands beyond the horizon of scoring high marks. We have always believed that true education contributes to the overall development of the child. With the combined efforts of our hardworking and dedicated faculty and staff, and the support of our parents and students, we are confident New World will continue to provide the finest learning environment for students to grow into successful and morally upright human beings.',
      'In this pursuit of excellence, I appreciate our parents for supporting the school in every aspect, and I laud the relentless efforts of our teachers in bringing out the best in each child.',
    ],
  },
  {
    id: 'director-anisha',
    title: 'Director’s Message',
    short: 'Director (Anisha Anand)',
    author: 'Ms. Anisha Anand',
    greeting: 'Dear Parents and Students,',
    body: [
      'It is a privilege to welcome you to New World International School. Since 2002, our school has grown into a community of families from more than 50 nationalities, united by a shared belief that every child deserves an education that opens doors to the world.',
      'A great school is never standing still. We continually invest in our classrooms, our facilities and our people, so that students learn with modern tools, in a safe environment, guided by teachers who are passionate about their subjects and devoted to their pupils.',
      'We see parents as true partners in this journey. Your trust, your feedback and your involvement in school life help us grow stronger every year, and we are grateful for the warmth and support our families show us.',
      'I look forward to working alongside you as we build on New World’s proud tradition and prepare our students to become confident, caring and capable citizens of tomorrow.',
    ],
  },
  {
    id: 'director-priyanka',
    title: 'Director’s Message',
    short: 'Director (Priyanka Anand)',
    author: 'Ms. Priyanka Anand',
    greeting: 'Dear Parents and Students,',
    body: [
      'Welcome to New World International School. I am delighted that you have taken the time to learn more about our school and the opportunities we offer every child who walks through our doors.',
      'At NWIS, we believe that learning happens everywhere: in the classroom, on the sports field, on stage, in the library and in the friendships our students form. We encourage every student to try something new, discover their strengths and take pride in their achievements, however big or small.',
      'The wellbeing of our students is at the heart of everything we do. When children feel happy, safe and valued, they become curious learners and kind members of their community. Our dedicated staff work every day to nurture exactly that.',
      'Thank you to our students, parents and staff for making New World such a vibrant place to learn and grow. I look forward to celebrating many more successes together.',
    ],
  },
  {
    id: 'principal-girls',
    title: 'Principal’s Message (Girls Section)',
    short: 'Principal (Girls)',
    author: 'Mrs. Farida Samman',
    greeting: 'Dear Parents and Students,',
    body: [
      'It is my pleasure to welcome you to our school website, and thank you for taking the time to visit. We hope to give you useful information about our school and an insight into the wealth of experiences we offer our students.',
      'Here at NWIS, the student is critically important in everything that goes on in the school. It is our aim that students know they are important, feel valued and respected, and leave here happy every day. They grow and mature in a safe, creative and holistic environment that constantly changes to meet their needs.',
      'I am immensely proud of the professionalism, commitment, dedication and teamwork of our staff, who ensure an excellent education for all students in a caring and supportive environment.',
      'NWIS is inclusive in every sense of the word. The cultural, sporting and academic successes of our students and staff are proudly celebrated together, and our students show a strong sense of pride in their school through respectful and courteous behaviour towards others.',
    ],
  },
  {
    id: 'principal-boys',
    title: 'Principal’s Message (Boys Section)',
    short: 'Principal (Boys)',
    author: 'Mr. Mubarak H.K. Bubshait',
    greeting: 'Dear Parents,',
    body: [
      'As Principal of New World International School, I would like to welcome you to the NWIS website. We hope it becomes a valuable resource for you, with school news and information, and helps everyone become familiar with our school, its policies and procedures.',
      'NWIS is above all a true community, where each member makes his or her own unique contribution and where all experience the joys and struggles of working and growing together. That is what makes NWIS a truly special place.',
      'If you would like to hear more about our school or arrange a visit, please get in touch. You will be more than welcome.',
    ],
  },
  {
    id: 'academic-director',
    title: 'Academic Director’s Message',
    short: 'Academic Director',
    author: 'Mrs. Azra Nayeem',
    greeting: 'Welcome to NWIS,',
    body: [
      'As the very proud Academic Director of a school with a well-respected history of providing exceptional educational outcomes and opportunities since 2002, I warmly welcome you.',
      'NWIS creates a supportive and inclusive environment where students explore their potential and achieve their personal best in all aspects of school life. Offering a broad range of practical and academic subjects, we provide each student with a curriculum that challenges and inspires them.',
      'We value collaborative learning, positive relationships and building capacity in our students, so they can engage with a future where problem solving, evaluating, teamwork, communication, creativity and innovation are expected skills.',
      'Our students graduate with the skills, mindsets and qualities that equip them for success. They are intelligent, resilient, creative, disciplined, dedicated to lifelong learning, respectful and ethical: the future leaders and role models of society.',
      'I would like to thank every member of our wider community, from field-trip hosts and guest speakers to parents, families, the Student Council and the school executive team, for their continued support. Together we will keep the strong tradition of excellent education alive at NWIS.',
    ],
  },
  {
    id: 'administration-director',
    title: 'Administration Director’s Message',
    short: 'Administration Director',
    author: 'Mrs. Zubeida Bahraq',
    greeting: 'Dear Parents, Students and the NWIS Community,',
    body: [
      'As Administration Director of NWIS, I am very fortunate to work with many dedicated, innovative and caring staff members, parents and students. Each day is filled with new experiences and learning for all, and many days it is the students who make my day a little brighter.',
      'NWIS administration and practices are consistently reviewed to ensure we follow the most up-to-date best practices, meet all regulations and address the future needs of our students. Our staff follow current trends and, together with the administration, bring the most appropriate ones into the classroom.',
      'I consider myself very fortunate to be a member of the NWIS family. Each day I am amazed by the little things the people of our school community do for one another. These daily reminders make our school unique and special.',
    ],
  },
];
