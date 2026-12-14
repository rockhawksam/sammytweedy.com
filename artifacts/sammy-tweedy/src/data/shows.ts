export interface Show {
  id: number;
  date: string; // YYYY-MM-DD
  venue: string;
  city: string;
  ticketUrl?: string;
  isSoldOut?: boolean;
}

// Add upcoming shows here and push to GitHub — Render will rebuild automatically.
export const SHOWS: Show[] = [];
