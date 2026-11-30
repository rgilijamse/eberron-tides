// Kustplaatsen. Voeg hier een plaats toe om hem in de pagina te krijgen.
//
// amp  : halve getijslag in meters voor Zarantyr alleen, bij magiefactor 1.
//        De slag bij springtij is ongeveer 3,2 x amp, bij doodtij ongeveer 1 x amp.
// lag  : uren tussen de doorgang van een maan (of de zon) en hoogwater ter plaatse.
// note : korte toelichting voor de DM.
//
// Alle waarden zijn verzonnen op basis van de geografie: een trechtervormige baai
// versterkt het getij, een open kust geeft een gewoon getij, een meer bijna niets.

window.LOCATIONS = [
  {
    id: "passage",
    name: "Passage",
    region: "Aundair · Lake Galifar",
    amp: 0.04,
    lag: 3.0,
    note: "Een zoetwatermeer: het getij is hier een fluistering van een paar centimeter. Wind en Lyrandar-weermagie verplaatsen meer water dan de manen. Parity Lake ademt via het Stanfield Canal gedempt mee."
  },
  {
    id: "sharn",
    name: "Sharn",
    region: "Breland · The Hilt, monding van de Dagger River",
    amp: 1.10,
    lag: 1.8,
    note: "The Hilt is een brede baai die het getij van de Thunder Sea opstuwt. Bij springtij staat het water hoog tegen de kades van Cliffside en Grayflood."
  },
  {
    id: "korranberg",
    name: "Korranberg",
    region: "Zilargo · Thunder Sea, aan de voet van de Seawall Mountains",
    amp: 0.55,
    lag: 1.2,
    note: "Een open kust aan de Thunder Sea met een gewoon, regelmatig getij."
  },
  {
    id: "pylas-maradal",
    name: "Pylas Maradal",
    region: "Valenar · zuidkust",
    amp: 0.65,
    lag: 0.6,
    note: "Het vroegere Southport. Open kust; het getij komt hier vroeg, kort na de doorgang van Zarantyr."
  },
  {
    id: "cliffscrape",
    name: "Cliffscrape",
    region: "Lhazaar · zuidpunt van het vasteland",
    amp: 0.85,
    lag: 4.0,
    note: "Tussen de eilanden van de Lhazaar wringt het getij zich door nauwe zeegaten: verwacht sterke stroming rond halftij."
  },
  {
    id: "stormhome",
    name: "Stormhome",
    region: "Aundair · monding van de Scions Sound, Bitter Sea",
    amp: 0.75,
    lag: 5.2,
    note: "Tidewash, de laagste wijk, ligt pal aan het water. Lyrandar houdt de stormen weg, maar het getij laat zich niet temmen."
  },
  {
    id: "thaliost",
    name: "Thaliost",
    region: "Thrane · Scions Sound",
    amp: 0.45,
    lag: 9.5,
    note: "De getijgolf doet uren over de tocht de Sound op, dus hoogwater komt hier laat. Het water is brak tot zoet."
  },
  {
    id: "crescent-bay",
    name: "Crescent Bay (Yrlag)",
    region: "Shadow Marches · westkust",
    amp: 1.30,
    lag: 2.6,
    note: "Een wijde baai aan de westkust, vol onnatuurlijke rovers. Bij springtij valt een brede strook droog. Geen plek om te wandelen."
  }
];
