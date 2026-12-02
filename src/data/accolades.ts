import type { ImageMetadata } from 'astro';
import chess from '@/assets/accolades/chess.jpg';
import pmu from '@/assets/accolades/pmu.jpg';
import mawhiba from '@/assets/accolades/mawhiba.jpg';
import etec from '@/assets/accolades/etec.jpg';
import u16 from '@/assets/accolades/u16.jpg';
import interckt from '@/assets/accolades/interckt.jpg';
import thailand from '@/assets/accolades/thailand.jpg';
import dmm from '@/assets/accolades/dmm.jpg';
import cricket from '@/assets/accolades/cricket.jpg';
import foot from '@/assets/accolades/foot.jpg';

export type Accolade = { title: string; category: 'Academic' | 'Sports' | 'Competition'; image: ImageMetadata };

export const accolades: Accolade[] = [
  { title: 'ETEC Excellence Award', category: 'Academic', image: etec },
  { title: 'First position at the PMU Youth Symposium', category: 'Competition', image: pmu },
  { title: 'Mawhiba certificate of recognition', category: 'Academic', image: mawhiba },
  { title: 'Congratulations to the NWIS Chess team', category: 'Competition', image: chess },
  { title: 'Winners of the U16 Interschool T20 Cricket Tournament 2024', category: 'Sports', image: u16 },
  { title: 'Winners of the Interschool Cricket Tournament organised by ERCA', category: 'Sports', image: interckt },
  { title: 'Man of the Match award for Ahmed Faisal in Thailand', category: 'Sports', image: thailand },
  { title: 'Dammam Private Schools League', category: 'Sports', image: dmm },
  { title: 'Zuhair Amin and Muhammad Aqeel selected for the Saudi U19 Cricket Team', category: 'Sports', image: cricket },
  { title: 'A stellar debut for the Under-19 Football team', category: 'Sports', image: foot },
];
