import type { ImageMetadata } from 'astro';
import wessam from '@/assets/testimonials/feed.jpg';
import taimur from '@/assets/testimonials/feed-1.jpg';
import taha from '@/assets/testimonials/feed-3.jpg';
import abdullah from '@/assets/testimonials/feed-5.jpg';
import abdulrehman from '@/assets/testimonials/feed-2.jpg';
import shahzaheer from '@/assets/testimonials/feed-4.jpg';

export type Testimonial = { quote: string; name: string; role: string; photo: ImageMetadata };

export const testimonials: Testimonial[] = [
  {
    name: 'Wessam Hamadneh',
    role: 'Class of 2016 · Founder, Wessam Ace Media',
    photo: wessam,
    quote:
      'New World gave me the home I needed to grow and develop my skills. The teachers were the mentors and guidance I needed. NWIS taught me the importance of empathy, leadership and self-development. New World will forever be my second home.',
  },
  {
    name: 'Taha Nadeem',
    role: 'NWIS Graduate',
    photo: taha,
    quote:
      'The nine years that I have spent at NWIS have been the most memorable of my life so far. The immense love and support I have received makes it difficult to leave this home-like place. Today, I can proudly call myself an NWIS graduate!',
  },
  {
    name: 'Abdullah Binabdi',
    role: 'NWIS Graduate',
    photo: abdullah,
    quote:
      'All schools can teach you math, science and social studies, but only a handful teach you life lessons to make you a productive member of society, and NWIS is one of them. The wisdom of my teachers will continue to contribute to my development.',
  },
  {
    name: 'Taimur Habib',
    role: 'NWIS Graduate',
    photo: taimur,
    quote:
      'This school is equipped with great technological facilities and offers students an excellent environment to study. The library is well equipped with books for students of all ages, and the school is actively involved in inter-school extracurricular activities.',
  },
  {
    name: 'Shahzaheer Imam',
    role: 'NWIS Graduate',
    photo: shahzaheer,
    quote:
      'New World has guided and moulded me into the person I am today. My confidence comes from the interactive teaching and personality development practised at our institution.',
  },
  {
    name: 'Abdulrehman Farzat',
    role: 'NWIS Graduate',
    photo: abdulrehman,
    quote:
      'It was the intense competition in the school that encouraged me to study and evolve. I hope the school continues to improve its facilities and teaching methods to become one of the best places to learn and excel.',
  },
];
