// Phrases for getting around, by language. Each line: [local words, English].
// Every line has a recorded clip in audio/, so it plays on iPhone with the silent switch on.
// To add a language: write its lines here, record the clips, and list its countries in tools/build-world.mjs.
const es = {
  lang: "es-ES", tl: "es", name: "Spanish",
  cats: {
    Basics: [["Hola", "Hello"], ["Gracias", "Thank you"], ["Por favor", "Please"], ["Perdón", "Sorry / excuse me"], ["¿Habla inglés?", "Do you speak English?"]],
    Directions: [["¿Dónde está…?", "Where is…?"], ["¿Dónde está el baño?", "Where's the bathroom?"], ["A la derecha", "To the right"], ["A la izquierda", "To the left"], ["Todo recto", "Straight ahead"]],
    Taxi: [["Al puerto, por favor", "To the port, please"], ["¿Cuánto cuesta?", "How much is it?"], ["Pare aquí, por favor", "Stop here, please"]],
    Food: [["Agua, por favor", "Water, please"], ["La cuenta, por favor", "The check, please"]],
    Pay: [["¿Puedo pagar con tarjeta?", "Can I pay by card?"], ["¿Cuánto es?", "How much?"]],
    Help: [["¡Ayuda!", "Help!"], ["Necesito un médico", "I need a doctor"], ["Llame a la policía", "Call the police"]]
  }
};
const fr = {
  lang: "fr-FR", tl: "fr", name: "French",
  cats: {
    Basics: [["Bonjour", "Hello"], ["Merci", "Thank you"], ["S'il vous plaît", "Please"], ["Pardon", "Sorry / excuse me"], ["Parlez-vous anglais ?", "Do you speak English?"]],
    Directions: [["Où est… ?", "Where is…?"], ["Où sont les toilettes ?", "Where's the bathroom?"], ["À droite", "To the right"], ["À gauche", "To the left"], ["Tout droit", "Straight ahead"]],
    Taxi: [["Au port, s'il vous plaît", "To the port, please"], ["C'est combien ?", "How much is it?"], ["Arrêtez-vous ici, s'il vous plaît", "Stop here, please"]],
    Food: [["Une carafe d'eau, s'il vous plaît", "Tap water, please"], ["L'addition, s'il vous plaît", "The check, please"]],
    Pay: [["Je peux payer par carte ?", "Can I pay by card?"], ["Combien ça coûte ?", "How much does it cost?"]],
    Help: [["Au secours !", "Help!"], ["J'ai besoin d'un médecin", "I need a doctor"], ["Appelez la police !", "Call the police!"]]
  }
};
const it = {
  lang: "it-IT", tl: "it", name: "Italian",
  cats: {
    Basics: [["Buongiorno", "Good morning"], ["Grazie", "Thank you"], ["Per favore", "Please"], ["Scusi", "Excuse me"], ["Parla inglese?", "Do you speak English?"]],
    Directions: [["Dov'è…?", "Where is…?"], ["Dov'è il bagno?", "Where's the bathroom?"], ["A destra", "To the right"], ["A sinistra", "To the left"], ["Sempre dritto", "Straight ahead"]],
    Taxi: [["Al porto, per favore", "To the port, please"], ["Quanto costa?", "How much is it?"], ["Si fermi qui, per favore", "Stop here, please"]],
    Food: [["Acqua naturale, per favore", "Still water, please"], ["Il conto, per favore", "The check, please"]],
    Pay: [["Posso pagare con la carta?", "Can I pay by card?"], ["Quant'è?", "How much?"]],
    Help: [["Aiuto!", "Help!"], ["Ho bisogno di un medico", "I need a doctor"], ["Chiami la polizia!", "Call the police!"]]
  }
};
export const langs = { es, fr, it };
// Lines that only make sense at a cruise port.
export const portOnly = new Set(["Al puerto, por favor", "Au port, s'il vous plaît", "Al porto, per favore"]);
