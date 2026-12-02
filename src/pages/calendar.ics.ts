// The whole school calendar as an iCalendar feed (subscribe or download).
import type { APIRoute } from 'astro';
import { url } from '@/utils/url';
import { buildIcs } from '@/utils/dates';
import { calendarEvents, schoolYear } from '@/data/calendar';

export const GET: APIRoute = ({ site }) => {
  const pageUrl = new URL(url('/calendar/'), site).toString();
  const body = buildIcs(calendarEvents, { name: `NWIS School Calendar ${schoolYear.label}`, url: pageUrl });
  return new Response(body, {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
};
