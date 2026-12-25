// A made-up trip so anyone can look around. Invented people, no real bookings.
const P = (n, cc, tz) => ({ n, cc, tz });
const denver = { ...P("Denver", "US", "America/Denver"), st: "Colorado" }, lisbon = P("Lisbon", "PT", "Europe/Lisbon"), seville = P("Seville", "ES", "Europe/Madrid"), nice = P("Nice", "FR", "Europe/Paris"), florence = P("Florence", "IT", "Europe/Rome"), athens = P("Athens", "GR", "Europe/Athens");
export const sample = () => ({
  id: "sample", sample: true, done: true, step: 9, name: "Big Loop", people: ["Maya", "Theo", "June"], home: denver, start: "2027-05-08", end: "2027-05-21",
  stops: [
    { id: "s1", ...lisbon, type: "city", from: "2027-05-09", to: "2027-05-11", stay: "The Tiled House", demo: true, note: "" },
    { id: "s2", ...seville, type: "city", from: "2027-05-11", to: "2027-05-13", stay: "", note: "" },
    { id: "s3", ...nice, type: "beach", from: "2027-05-13", to: "2027-05-15", stay: "", note: "" },
    { id: "s4", ...florence, type: "city", from: "2027-05-15", to: "2027-05-17", stay: "", note: "" },
    { id: "s5", ...P("Dubrovnik", "HR", "Europe/Zagreb"), type: "port", from: "2027-05-18", to: "2027-05-18", arr: "08:00", board: "17:00", stay: "", note: "" },
    { id: "s6", ...P("Santorini", "GR", "Europe/Athens"), type: "port", from: "2027-05-20", to: "2027-05-20", arr: "09:00", board: "19:30", stay: "", note: "" },
    { id: "s7", ...athens, type: "city", from: "2027-05-21", to: "2027-05-21", stay: "", note: "" }
  ],
  legs: [
    { id: "l1", by: "flight", a: denver, b: lisbon, date: "2027-05-08", dep: "15:40", date2: "2027-05-09", arr: "10:55", no: "", who: [] },
    { id: "l2", by: "drive", a: lisbon, b: seville, date: "2027-05-11", dep: "09:30", date2: "2027-05-11", arr: "15:30", no: "", who: [] },
    { id: "l4", by: "train", a: nice, b: florence, date: "2027-05-15", dep: "08:00", date2: "2027-05-15", arr: "15:10", no: "", who: [] },
    { id: "l5", by: "flight", a: athens, b: denver, date: "2027-05-21", dep: "12:30", date2: "2027-05-21", arr: "20:45", no: "", who: [] }
  ],
  plans: [
    { id: "p1", name: "Tile painting class", stop: "s1", date: "2027-05-10", time: "10:00", mins: 120, who: ["Maya", "June"], note: "Bring an apron" },
    { id: "p2", name: "Bike ride by the river", stop: "s1", date: "2027-05-10", time: "11:00", mins: 150, who: ["Theo"], note: "" },
    { id: "p3", name: "Dinner together", stop: "s1", date: "2027-05-10", time: "19:30", mins: 120, who: [], note: "" },
    { id: "p4", name: "Flamenco night", stop: "s2", date: "2027-05-12", time: "20:00", mins: 90, who: [], note: "" },
    { id: "p5", name: "Beach morning", stop: "s3", date: "2027-05-14", time: "09:00", mins: 180, who: [], note: "" },
    { id: "p6", name: "Pasta class", stop: "s4", date: "2027-05-16", time: "16:00", mins: 180, who: ["Maya", "Theo"], note: "" },
    { id: "p7", name: "Kayak tour", stop: "s5", date: "2027-05-18", time: "10:30", mins: 150, who: ["Theo", "June"], note: "" },
    { id: "p8", name: "Sunset sail", stop: "s6", date: "2027-05-20", time: "15:30", mins: 120, who: [], note: "" }
  ]
});
