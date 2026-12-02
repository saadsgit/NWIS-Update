// Content for the 3D globe in the home page hero.
// The campus position comes from the Google Maps link in site.ts. Destinations
// are the countries the site names as places our graduates go on to study
// (Alumni page: Canada, the UK, Malaysia, Australia; External Exams page:
// Egypt, Jordan, Pakistan). Each is drawn to a major city in that country.
export type GlobePlace = { name: string; lat: number; lng: number };

export const campus: GlobePlace = { name: 'Al Khobar', lat: 26.345, lng: 50.19 };

export const destinations: GlobePlace[] = [
  { name: 'Canada', lat: 43.65, lng: -79.38 },
  { name: 'United Kingdom', lat: 51.51, lng: -0.13 },
  { name: 'Malaysia', lat: 3.14, lng: 101.69 },
  { name: 'Australia', lat: -33.87, lng: 151.21 },
  { name: 'Egypt', lat: 30.04, lng: 31.24 },
  { name: 'Jordan', lat: 31.95, lng: 35.93 },
  { name: 'Pakistan', lat: 31.52, lng: 74.36 },
];

export const globeCaption = 'Our graduates go on to universities from Canada and the UK to Malaysia and Australia.';
