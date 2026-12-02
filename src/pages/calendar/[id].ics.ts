// One .ics file per calendar date, for "Add to calendar" buttons.
import type { APIRoute, GetStaticPaths } from 'astro';
import { url } from '@/utils/url';
import { buildIcs } from '@/utils/dates';
import { calendarEvents, type CalendarEvent } from '@/data/calendar';

export const getStaticPaths = (() => calendarEvents.map((event) => ({ params: { id: event.id }, props: { event } }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ event: CalendarEvent }> = ({ props, site }) => {
  const pageUrl = new URL(url('/calendar/'), site).toString();
  const body = buildIcs([props.event], { name: `NWIS: ${props.event.title}`, url: pageUrl });
  return new Response(body, {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
};
