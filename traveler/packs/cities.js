// Written extras for a few places: things to see and a trivia quiz. Everywhere else the app uses facts from data/world.json.
// To add a place: copy a block. `at` lists the names (lower case, no accents) that should match, with the country code.
export const packs = [
  { id: "barcelona", cc: "ES", at: ["barcelona"], title: "Barcelona",
    see: ["Sagrada Família, Gaudí's church, begun in 1882", "Gothic Quarter, built over the Roman town of Barcino", "Columbus Monument at the foot of La Rambla"],
    qs: [["Who designed the Sagrada Família?", ["Antoni Gaudí", "Pablo Picasso", "Salvador Dalí"], 0], ["Barcelona hosted the Summer Olympics in…", ["1988", "1992", "1996"], 1], ["Besides Spanish, Barcelona speaks…", ["Basque", "Portuguese", "Catalan"], 2], ["The Romans called the city…", ["Barcino", "Lutetia", "Londinium"], 0]] },
  { id: "sete", cc: "FR", at: ["sete"], title: "Sète",
    see: ["Canals and fishing boats in the old port", "Mont Saint-Clair for the view", "Thau lagoon, famous for oysters and mussels"],
    qs: [["Sète's nickname is the Venice of…", ["Provence", "Languedoc", "Brittany"], 1], ["Sète's famous summer sport on the canals?", ["Water jousting", "Gondola races", "Ice skating"], 0], ["Which singer-songwriter was born in Sète?", ["Édith Piaf", "Charles Aznavour", "Georges Brassens"], 2], ["Sète is where this famous canal begins:", ["Suez Canal", "Canal du Midi", "Panama Canal"], 1]] },
  { id: "marseille", cc: "FR", at: ["marseille"], title: "Marseille",
    see: ["Le Panier, the oldest part of town", "Vieux-Port, the old harbor", "Notre-Dame de la Garde on the hill"],
    qs: [["Marseille was founded around 600 BC by…", ["Greeks", "Romans", "Vikings"], 0], ["Le Panier is…", ["A fish soup", "The oldest neighborhood", "A football club"], 1], ["Marseille's famous fish stew:", ["Paella", "Bouillabaisse", "Goulash"], 1], ["France's anthem is named for Marseille because…", ["It was written there", "A king from Marseille ordered it", "Marseille volunteers sang it marching to Paris"], 2]] },
  { id: "riviera", cc: "FR", at: ["nice", "villefranche sur mer", "villefranche", "cannes", "monte carlo", "monaco"], also: ["MC"], title: "Riviera",
    see: ["Jean Cocteau's fishermen's chapel in Villefranche", "Nice's old town and seafront promenade", "Monaco, right next door"],
    qs: [["Monaco is the world's ___ smallest country.", ["2nd", "5th", "10th"], 0], ["Which family has ruled Monaco since 1297?", ["Medici", "Grimaldi", "Bourbon"], 1], ["Which Hollywood star became Princess of Monaco in 1956?", ["Grace Kelly", "Audrey Hepburn", "Marilyn Monroe"], 0], ["Who painted the murals in Villefranche's fishermen's chapel?", ["Henri Matisse", "Marc Chagall", "Jean Cocteau"], 2]] },
  { id: "pisa", cc: "IT", at: ["pisa", "florence", "firenze", "livorno"], title: "Pisa & Florence",
    see: ["Leaning Tower and cathedral square in Pisa", "Florence, home of Michelangelo's David", "Livorno's seafront"],
    qs: [["The Leaning Tower is the bell tower of…", ["Pisa's cathedral", "A castle", "The town hall"], 0], ["Work on the tower began in…", ["1173", "1492", "1776"], 0], ["Which scientist was born in Pisa?", ["Isaac Newton", "Galileo Galilei", "Leonardo da Vinci"], 1], ["Florence's famous Michelangelo statue:", ["David", "The Thinker", "Venus de Milo"], 0]] },
  { id: "rome", cc: "IT", at: ["rome", "roma", "civitavecchia"], title: "Rome",
    qs: [["Which emperor built the harbor at Civitavecchia?", ["Nero", "Trajan", "Julius Caesar"], 1], ["Toss a coin in the Trevi Fountain and legend says…", ["You'll get rich", "You'll return to Rome", "You'll marry soon"], 1], ["Legend says Rome was founded by…", ["Romulus", "Hercules", "Caesar"], 0]] }
];
const norm = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
export const packFor = p => p && packs.find(k => (k.cc === p.cc || k.also?.includes(p.cc)) && k.at.includes(norm(p.n)));
