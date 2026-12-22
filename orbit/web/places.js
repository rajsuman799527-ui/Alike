// City -> country code and timezone, for the flag and local time on profiles.
const P = { IN: ['Asia/Kolkata', 'Mumbai,Delhi,New Delhi,Bengaluru,Bangalore,Hyderabad,Ahmedabad,Chennai,Kolkata,Pune,Jaipur,Surat,Lucknow,Kanpur,Nagpur,Indore,Bhopal,Patna,Vadodara,Ludhiana,Agra,Nashik,Ranchi,Chandigarh,Guwahati,Kochi,Noida,Gurugram,Varanasi,Amritsar,Dehradun,Raipur,Rajkot'],
  PK: ['Asia/Karachi', 'Karachi,Lahore,Islamabad'], BD: ['Asia/Dhaka', 'Dhaka'], NP: ['Asia/Kathmandu', 'Kathmandu'], LK: ['Asia/Colombo', 'Colombo'], AE: ['Asia/Dubai', 'Dubai,Abu Dhabi'], SA: ['Asia/Riyadh', 'Riyadh'], SG: ['Asia/Singapore', 'Singapore'], JP: ['Asia/Tokyo', 'Tokyo'], GB: ['Europe/London', 'London'], DE: ['Europe/Berlin', 'Berlin'], FR: ['Europe/Paris', 'Paris'], AU: ['Australia/Sydney', 'Sydney'] };
const ALL = new Map();
for (const [cc, [tz, names]] of Object.entries(P)) for (const n of names.split(',')) ALL.set(n.toLowerCase(), { n, cc, tz });
for (const [n, cc, tz] of [['New York', 'US', 'America/New_York'], ['San Francisco', 'US', 'America/Los_Angeles'], ['Toronto', 'CA', 'America/Toronto']]) ALL.set(n.toLowerCase(), { n, cc, tz });
export const cityOptions = () => [...ALL.values()].map((c) => `<option value="${c.n}">`).join('');
export function placeInfo(city) { // null when the city is not in the list
  const c = ALL.get(String(city || '').trim().toLowerCase());
  if (!c) return null;
  const flag = String.fromCodePoint(...[...c.cc].map((x) => 127397 + x.charCodeAt(0)));
  return { flag, time: new Intl.DateTimeFormat([], { timeZone: c.tz, hour: 'numeric', minute: '2-digit' }).format(new Date()) };
}
export const placeText = (city, esc) => { const p = placeInfo(city); return p ? `${p.flag} ${esc(city)} · ${p.time}` : esc(city); };
