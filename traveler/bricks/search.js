// Search brick: links that open a travel site already filled in with the route, dates and travelers.
// Every link shape here was opened and checked on the live site (Dec 24, 2026). No account or key is needed.
// place = { n name, cc country code, st state, land country name }; dates are YYYY-MM-DD; airports are 3-letter codes.
const q = o => Object.entries(o).filter(([, v]) => v !== "" && v != null).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
const short = d => d.slice(2).replaceAll("-", ""), slug = s => encodeURIComponent(String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, ""));
const adults = n => Math.max(1, Math.min(8, n || 1));
export const skyscanner = ({ from, to, date, back, people }) => `https://www.skyscanner.com/transport/flights/${from.toLowerCase()}/${to.toLowerCase()}/${short(date)}/${back ? short(back) + "/" : ""}?adultsv2=${adults(people)}`;
export const kiwi = ({ from, to, date, back, people }) => `https://www.kiwi.com/deep?${q({ from, to, departure: date, return: back, passengers: adults(people) })}`;
export const rome2rio = (a, b) => { const s = p => slug([p.n, p.st, p.land].filter(Boolean).join(" ")); return `https://www.rome2rio.com/s/${s(a)}/${s(b)}`; };
export const booking = ({ place, from, to, people, rooms }) => `https://www.booking.com/searchresults.html?${q({ ss: [place.n, place.st, place.land].filter(Boolean).join(", "), checkin: from, checkout: to, group_adults: Math.max(1, Math.min(30, people || 1)), no_rooms: Math.max(1, rooms || 1) })}`;
export const hoteltonight = (page, from) => `https://www.hoteltonight.com/${page || ""}${page ? `?startDate=${from}` : ""}`; // it opens on one night; the last night is set there
