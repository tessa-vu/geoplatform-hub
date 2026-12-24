export interface Theme {
  slug: string;
  name: string;
  status: 'live' | 'coming-soon';
  url?: string;
  leadAgency?: string;
  summary?: string;
}
