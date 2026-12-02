/**
 * School calendar, 2026–2027.
 *
 * Sources
 *  - Holidays and the first/last day: the Ministry of Education calendar for
 *    1448 AH, as published by Al-Ain News on 23 August 2026
 *    (https://al-ain.com/article/saudi-school-year-2026-start).
 *  - Exam dates: Cambridge International "Key dates for June 2027 series
 *    (International)" and "Key dates for May 2027 Checkpoint test series".
 *
 * To add a school event (sports day, parent meetings, graduation...), add a
 * line with category 'event'. Dates are 'YYYY-MM-DD'; `end` is inclusive and
 * only needed for events longer than one day. Keep the list in date order.
 */
export type EventCategory = 'term' | 'holiday' | 'exam' | 'event';

export type CalendarEvent = {
  /** Unique, URL-safe. Used for anchors, calendar files and iCal UIDs. */
  id: string;
  title: string;
  start: string;
  end?: string;
  category: EventCategory;
  note?: string;
};

export const categories: Record<EventCategory, { label: string; plural: string; icon: string }> = {
  term: { label: 'Term date', plural: 'Term dates', icon: 'school' },
  holiday: { label: 'Holiday', plural: 'Holidays', icon: 'sun' },
  exam: { label: 'Exam', plural: 'Exams', icon: 'pen-line' },
  event: { label: 'School event', plural: 'School events', icon: 'party-popper' },
};

export const schoolYear = {
  label: '2026–2027',
  hijri: '1448 AH',
  start: '2026-08-23',
  end: '2027-06-23',
};

export const calendarEvents: CalendarEvent[] = [
  {
    id: 'first-day',
    title: 'First day of school',
    start: '2026-08-23',
    category: 'term',
    note: 'Students return for the 2026–2027 school year.',
  },
  {
    id: 'national-day',
    title: 'Saudi National Day holiday',
    start: '2026-09-23',
    end: '2026-09-26',
    category: 'holiday',
    note: 'The 96th Saudi National Day falls on Wednesday 23 September.',
  },
  {
    id: 'autumn-break',
    title: 'Autumn break',
    start: '2026-11-20',
    end: '2026-11-28',
    category: 'holiday',
  },
  {
    id: 'mid-year-break',
    title: 'Mid-year break',
    start: '2027-01-08',
    end: '2027-01-16',
    category: 'holiday',
  },
  {
    id: 'ramadan',
    title: 'Ramadan begins (expected)',
    start: '2027-02-08',
    category: 'term',
    note: 'The start of Ramadan depends on the moon sighting. Ramadan school hours apply.',
  },
  {
    id: 'founding-day',
    title: 'Founding Day holiday',
    start: '2027-02-19',
    end: '2027-02-22',
    category: 'holiday',
    note: 'Founding Day is Monday 22 February.',
  },
  {
    id: 'cambridge-entries',
    title: 'Cambridge final entries deadline',
    start: '2027-02-21',
    category: 'exam',
    note: 'Deadline for the June 2027 series and May 2027 Checkpoint. Students register through the school in January.',
  },
  {
    id: 'eid-al-fitr',
    title: 'Eid al-Fitr holiday',
    start: '2027-02-26',
    end: '2027-03-13',
    category: 'holiday',
  },
  {
    id: 'cambridge-june-series',
    title: 'Cambridge June 2027 exams',
    start: '2027-04-26',
    end: '2027-06-11',
    category: 'exam',
    note: 'Timetabled exam period for Cambridge IGCSE, O Level and AS & A Level.',
  },
  {
    id: 'eid-al-adha',
    title: 'Eid al-Adha holiday',
    start: '2027-05-07',
    end: '2027-05-22',
    category: 'holiday',
  },
  {
    id: 'checkpoint',
    title: 'Cambridge Checkpoint tests',
    start: '2027-05-24',
    end: '2027-06-03',
    category: 'exam',
    note: 'May series for Cambridge Primary Checkpoint and Lower Secondary Checkpoint.',
  },
  {
    id: 'summer-holiday',
    title: 'Summer holiday begins',
    start: '2027-06-24',
    category: 'holiday',
    note: 'The last day of school is Wednesday 23 June.',
  },
  {
    id: 'a-level-results',
    title: 'AS & A Level results',
    start: '2027-07-28',
    category: 'exam',
    note: 'Cambridge releases June 2027 AS & A Level results about two weeks earlier than in past years.',
  },
  {
    id: 'igcse-results',
    title: 'IGCSE & O Level results',
    start: '2027-08-17',
    category: 'exam',
    note: 'Cambridge IGCSE and O Level results for the June 2027 series.',
  },
];

/** Holiday blocks shown on the year strip (multi-day holidays inside the school year). */
export const yearBreaks = calendarEvents.filter((e) => e.category === 'holiday' && e.end && e.start <= schoolYear.end);
