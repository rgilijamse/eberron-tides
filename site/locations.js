// Kustplaatsen. Voeg hier een plaats toe om hem in de pagina te krijgen.
//
// amp    : halve getijslag in meters voor Zarantyr alleen, bij magiefactor 1.
//          De slag bij springtij is ongeveer 3,2 x amp, bij doodtij ongeveer 1 x amp.
// lag    : uren tussen de doorgang van een maan (of de zon) en hoogwater ter plaatse.
// map    : positie op de schematische kaart (x 0-200, y 0-140), niet op schaal;
//          label (optioneel): "left", "right" (standaard), "above" of "below".
// region : ligging, per taal (nl, en).
// note   : korte toelichting voor de DM, per taal (nl, en).
//
// Alle waarden zijn verzonnen op basis van de geografie: een trechtervormige baai
// versterkt het getij, een open kust geeft een gewoon getij, een meer bijna niets.
//
// Samenhang van lag: langs de zuidkust (Thunder Sea) loopt de getijgolf van west naar oost,
// dus Sharn (1,8) -> Korranberg (2,2) -> Pylas Maradal (4,1) -> kop van Kraken Bay (4,5).
// In een opslingerende baai valt hoogwater overal ongeveer tegelijk. In de Scions Sound
// doet de golf zo'n vier uur over de geul van Stormhome (5,2) naar Thaliost (9,5).
// De Bitter Sea, Lhazaar Sea en Barren Sea zijn aparte bekkens met hun eigen tijden.

window.LOCATIONS = [
  {
    id: "passage",
    name: "Passage",
    amp: 0.04,
    lag: 3.0,
    map: { x: 71.8, y: 57.2 },
    region: {
      nl: "Aundair · Lake Galifar",
      en: "Aundair · Lake Galifar"
    },
    note: {
      nl: "Een zoetwatermeer: het getij is hier een fluistering van een paar centimeter. Wind en Lyrandar-weermagie verplaatsen meer water dan de manen. Parity Lake ademt via het Stanfield Canal gedempt mee.",
      en: "A freshwater lake: the tide here is a whisper of a few centimeters. Wind and Lyrandar weather magic move more water than the moons do. Parity Lake breathes along, muffled, through the Stanfield Canal."
    }
  },
  {
    id: "sharn",
    name: "Sharn",
    amp: 1.10,
    lag: 1.8,
    map: { x: 46.3, y: 108.1, label: "left" },
    region: {
      nl: "Breland · The Hilt, monding van de Dagger River",
      en: "Breland · The Hilt, mouth of the Dagger River"
    },
    note: {
      nl: "The Hilt is een brede baai die het getij van de Thunder Sea opstuwt. Bij springtij staat het water hoog tegen de kades van Cliffside en Grayflood.",
      en: "The Hilt is a broad bay that piles up the tide of the Thunder Sea. At spring tide the water stands high against the quays of Cliffside and Grayflood."
    }
  },
  {
    id: "korranberg",
    name: "Korranberg",
    amp: 0.55,
    lag: 2.2,
    map: { x: 84.8, y: 115.3, label: "below" },
    region: {
      nl: "Zilargo · Thunder Sea, aan de voet van de Seawall Mountains",
      en: "Zilargo · Thunder Sea, at the foot of the Seawall Mountains"
    },
    note: {
      nl: "Een open kust aan de Thunder Sea met een gewoon, regelmatig getij.",
      en: "An open coast on the Thunder Sea with an ordinary, regular tide."
    }
  },
  {
    id: "pylas-maradal",
    name: "Pylas Maradal",
    amp: 2.10,
    lag: 4.1,
    map: { x: 125.9, y: 106.6 },
    region: {
      nl: "Valenar · oostoever van Kraken Bay",
      en: "Valenar · eastern shore of Kraken Bay"
    },
    note: {
      nl: "Het vroegere Southport, halverwege Kraken Bay. Het opslingerende getij van de baai is hier al flink, zo'n zes tot zeven meter bij springtij, en hoogwater valt kort voor dat aan de kop van de baai.",
      en: "Formerly Southport, halfway up Kraken Bay. The bay's resonating tide is already strong here, some six to seven meters at spring tide, and high water comes shortly before it does at the head of the bay."
    }
  },
  {
    id: "kraken-bay",
    name: "Kraken Bay",
    amp: 3.20,
    lag: 4.5,
    map: { x: 117.1, y: 97.6, label: "below" },
    region: {
      nl: "Thunder Sea · voormalige vlootbasis van Cyre",
      en: "Thunder Sea · former base of Cyre's fleets"
    },
    note: {
      nl: "Een trechtervormige baai van precies de verkeerde lengte: het getij slingert hier op zoals in de Bay of Fundy, tot ruim tien meter bij springtij. Bij laagwater ligt de halve baai droog, en wat er dan tussen de wrakken rondkruipt, is bijna net zo vreemd als de Mournland.",
      en: "A funnel-shaped bay of exactly the wrong length: the tide resonates here as in the Bay of Fundy, rising more than ten meters at spring tide. At low water half the bay runs dry, and what crawls among the wrecks then is nearly as strange as the Mournland."
    }
  },
  {
    id: "cliffscrape",
    name: "Cliffscrape",
    amp: 2.40,
    lag: 4.0,
    map: { x: 169.0, y: 60.2, label: "left" },
    region: {
      nl: "Lhazaar · oostkust, ten oosten van de Mror Holds",
      en: "Lhazaar · eastern coast, east of the Mror Holds"
    },
    note: {
      nl: "Tussen de eilanden van de Lhazaar wordt het getij opgestuwd en door nauwe geulen geperst, zoals rond de Kanaaleilanden op aarde: bij springtij zo'n zeven tot acht meter verschil, met razende stroming rond halftij. Wie de geulen niet kent, vaart op het verkeerde uur.",
      en: "Among the Lhazaar islands the tide piles up and is forced through narrow channels, as around the Channel Islands on Earth: seven to eight meters at spring tide, with racing currents around half tide. Those who don't know the channels sail at the wrong hour."
    }
  },
  {
    id: "stormhome",
    name: "Stormhome",
    amp: 0.75,
    lag: 5.2,
    map: { x: 97.4, y: 27.8, label: "above" },
    region: {
      nl: "Aundair · monding van de Scions Sound, Bitter Sea",
      en: "Aundair · mouth of the Scions Sound, Bitter Sea"
    },
    note: {
      nl: "Tidewash, de laagste wijk, ligt pal aan het water. Lyrandar houdt de stormen weg, maar het getij laat zich niet temmen.",
      en: "Tidewash, the lowest ward, lies right at the water's edge. Lyrandar keeps the storms away, but the tide will not be tamed."
    }
  },
  {
    id: "thaliost",
    name: "Thaliost",
    amp: 0.45,
    lag: 9.5,
    map: { x: 97.7, y: 45.9, label: "left" },
    region: {
      nl: "Thrane · Scions Sound",
      en: "Thrane · Scions Sound"
    },
    note: {
      nl: "De getijgolf doet uren over de tocht de Sound op, dus hoogwater komt hier laat. Het water is brak tot zoet.",
      en: "The tidal wave takes hours to travel up the Sound, so high water comes late here. The water is brackish to fresh."
    }
  },
  {
    id: "crescent-bay",
    name: "Crescent Bay (Yrlag)",
    amp: 1.30,
    lag: 2.6,
    map: { x: 21.8, y: 52.9, label: "right" },
    region: {
      nl: "Shadow Marches · westkust",
      en: "Shadow Marches · western coast"
    },
    note: {
      nl: "Een wijde baai aan de westkust, vol onnatuurlijke rovers. Bij springtij valt een brede strook droog. Geen plek om te wandelen.",
      en: "A wide bay on the western coast, full of unnatural predators. At spring tide a broad strip falls dry. Not a place for a stroll."
    }
  }
];
