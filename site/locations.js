// Kustplaatsen. Voeg hier een plaats toe om hem in de pagina te krijgen.
//
// sea       : de zee uit seas.js waar de plaats aan ligt.
// lat, lon  : breedtegraad (noord positief) en lengtegraad (oost positief). Passage ligt op
//             lengtegraad 0. De maanstanden gelden voor die meridiaan.
// gain      : opstuwing door de kust, standaard 1. Hoger in een baai die smaller wordt.
// resonance : opslingering, standaard 1. Alleen voor baaien van ongeveer een kwart golflengte;
//             versterkt het gewone getij van tweemaal per dag en niet het verschil tussen de twee.
// delay     : extra uren vertraging ten opzichte van de zee, standaard 0.
// map       : positie op de schematische kaart (x 0-200, y 0-130), niet op schaal;
//             label (optioneel): "left", "right" (standaard), "above" of "below".
//             Een plaats zonder map staat wel in de lijst en niet op de kaart.
// region    : ligging, per taal (nl, en).
// note      : korte toelichting voor de DM, per taal (nl, en).
//
// De halve getijslag voor Zarantyr is sea.amp x gain x resonance x cos(lat)^2. De slag bij
// springtij is ongeveer 3,2 keer dat getal.
//
// De ligging is afgelezen van de wereldkaart op eberronmap.johnarcadian.com. Die kaart heeft geen
// gradennet. Aangenomen is dat de volle breedte 360 graden is, dat de projectie Mercator is, en dat
// de evenaar door Stormreach loopt (An Adventurer's Guide to Eberron: "almost directly on
// Eberron's equator"). In pixels op zoomniveau 7 van die kaart:
//   lon = (x - 13653) / 23680 * 360
//   lat = atan(sinh((17777 - y) / 23680 * 2 * pi))
//
// Samenhang van de tijden: langs de zuidkust (Thunder Sea) loopt de getijgolf van west naar oost,
// dus Sharn -> Korranberg -> Pylas Maradal -> kop van Kraken Bay. In een opslingerende baai valt
// hoogwater overal ongeveer tegelijk. In de Scions Sound doet de golf ruim vijf uur over de geul
// van Stormhome naar Thaliost, op de kaart bijna 500 km.

window.LOCATIONS = [
  {
    id: "passage",
    name: "Passage",
    sea: "lake-galifar", lat: 51.5, lon: 0,
    map: { x: 71.8, y: 57.2 },
    region: {
      nl: "Aundair · Lake Galifar",
      en: "Aundair · Lake Galifar"
    },
    note: {
      nl: "Het getij op Lake Galifar bedraagt maar enkele centimeters. Een stevige wind of een raincaller van House Lyrandar verplaatst meer water. Via het Stanfield Canal bereikt het getij ook Parity Lake, waar het verschil nog kleiner is. Op Pine Island letten de vissers toch op het doodtij. Volgens de verhalen komen dan bleke, geschubde wezens aan land om kippen en vee te stelen.",
      en: "The tide on Lake Galifar amounts to a few centimeters. A strong wind or a Lyrandar raincaller moves more water. The tide also reaches Parity Lake through the Stanfield Canal, where the difference is smaller still. The fishermen of Pine Island keep an eye on the neap tide all the same. According to local tales, that is when pale, scaled folk come ashore to steal chickens and livestock."
    }
  },
  {
    id: "sharn",
    name: "Sharn",
    sea: "thunder-sea", lat: 29.9, lon: -14.9, gain: 2.15,
    map: { x: 46.3, y: 108.1, label: "left" },
    region: {
      nl: "Breland · The Hilt, monding van de Dagger River",
      en: "Breland · The Hilt, mouth of the Dagger River"
    },
    note: {
      nl: "The Hilt stuwt het water van de Thunder Sea op, waardoor het getij hier hoger is dan langs de open kust. De torens van Sharn staan hoog op de kliffen. Alleen de havenwijken aan de voet, zoals Cliffside en Grayflood, hebben met het getij te maken. Bij springtij staat het water daar tot hoog tegen de kades.",
      en: "The Hilt funnels the water of the Thunder Sea, so the tide is higher here than on the open coast. The towers of Sharn stand high on the cliffs. Only the waterfront districts below, such as Cliffside and Grayflood, have to deal with the tide. At spring tide, the water reaches high up the quays."
    }
  },
  {
    id: "korranberg",
    name: "Korranberg",
    sea: "thunder-sea", lat: 26, lon: 7.6, delay: 0.4,
    map: { x: 84.8, y: 115.3, label: "below" },
    region: {
      nl: "Zilargo · Thunder Sea, aan de voet van de Seawall Mountains",
      en: "Zilargo · Thunder Sea, at the foot of the Seawall Mountains"
    },
    note: {
      nl: "Korranberg ligt aan de open kust van de Thunder Sea. Het getij is hier regelmatig en niet bijzonder hoog. Wie oudere getijtabellen zoekt, maakt een goede kans in de Library of Korranberg.",
      en: "Korranberg lies on the open coast of the Thunder Sea. The tide here is regular and not especially high. Anyone looking for older tide tables has a good chance of finding them in the Library of Korranberg."
    }
  },
  {
    id: "pylas-maradal",
    name: "Pylas Maradal",
    sea: "thunder-sea", lat: 29.9, lon: 31.8, gain: 1.35, resonance: 3.05, delay: 2.3,
    map: { x: 125.9, y: 106.6 },
    region: {
      nl: "Valenar · oostoever van Kraken Bay",
      en: "Valenar · eastern shore of Kraken Bay"
    },
    note: {
      nl: "Toen dit gebied nog bij Cyre hoorde, heette de stad Southport en kwamen er vooral smokkelaars en piraten. Tegenwoordig bouwt House Lyrandar hier schepen, die bij hoogwater te water worden gelaten. De stad ligt halverwege Kraken Bay en heeft daardoor een sterk getij. Hoogwater valt kort voor dat in de kop van de baai.",
      en: "When this region was still part of Cyre, the city was called Southport and was known for its smugglers and pirates. Today House Lyrandar builds ships here and launches them at high water. The city lies halfway up Kraken Bay and has a strong tide as a result. High water comes shortly before it does at the head of the bay."
    }
  },
  {
    id: "kraken-bay",
    name: "Kraken Bay",
    sea: "thunder-sea", lat: 34.6, lon: 23.7, gain: 1.9, resonance: 3.65, delay: 2.7,
    map: { x: 117.1, y: 97.6, label: "below" },
    region: {
      nl: "Thunder Sea · voormalige vlootbasis van Cyre",
      en: "Thunder Sea · former base of Cyre's fleets"
    },
    note: {
      nl: "Tijdens de Last War lag hier de vloot van Cyre. Het getij in de kop van de baai is het sterkste van Khorvaire. Bij springtij valt een groot deel van de baai droog en komen de wrakken bloot te liggen. Wie ze wil doorzoeken, heeft een paar uur voordat het water terugkomt en moet rekening houden met wezens uit de Mournland.",
      en: "Cyre kept its fleet here during the Last War. The tide at the head of the bay is the strongest in Khorvaire. At spring tide, much of the bay runs dry and the wrecks are exposed. Anyone who wants to search them has a few hours before the water returns, and should be prepared for creatures from the Mournland."
    }
  },
  {
    id: "cliffscrape",
    name: "Cliffscrape",
    sea: "lhazaar-sea", lat: 50.3, lon: 56.7, gain: 3.45,
    map: { x: 169.0, y: 60.2, label: "left" },
    region: {
      nl: "Lhazaar · oostkust, ten oosten van de Mror Holds",
      en: "Lhazaar · eastern coast, east of the Mror Holds"
    },
    note: {
      nl: "Het water stroomt hier door nauwe geulen tussen de eilanden van de Lhazaar Principalities. Het getij is daardoor hoog en de stroming sterk, vooral halverwege hoog- en laagwater. Lhazaar-kapiteins varen uit rond de kentering. Vreemde schepen kunnen beter een loods aan boord nemen.",
      en: "The water here runs through narrow channels between the islands of the Lhazaar Principalities. This makes for high tides and strong currents, especially midway between high and low water. Lhazaar captains set out around slack water. Foreign ships are better off taking a pilot aboard."
    }
  },
  {
    id: "stormhome",
    name: "Stormhome",
    sea: "bitter-sea", lat: 60.7, lon: 14.9, gain: 1.5,
    map: { x: 97.4, y: 27.8, label: "above" },
    region: {
      nl: "Aundair · monding van de Scions Sound, Bitter Sea",
      en: "Aundair · mouth of the Scions Sound, Bitter Sea"
    },
    note: {
      nl: "House Lyrandar beheerst sinds 350 YK het weer op het eiland, maar heeft geen invloed op het getij. Bij springtij staat het water hoog in Tidewash, de laagste wijk van de stad. Schepen naar Thaliost varen met de vloed mee de Scions Sound op.",
      en: "House Lyrandar has controlled the weather on the island since 350 YK, but has no influence on the tide. At spring tide, the water stands high in Tidewash, the lowest ward of the city. Ships bound for Thaliost ride the flood up the Scions Sound."
    }
  },
  {
    id: "thaliost",
    name: "Thaliost",
    sea: "bitter-sea", lat: 55.4, lon: 15.9, gain: 0.665, delay: 5.6,
    map: { x: 97.7, y: 45.9, label: "left" },
    region: {
      nl: "Thrane · Scions Sound",
      en: "Thrane · Scions Sound"
    },
    note: {
      nl: "Het getij komt bij Stormhome de Scions Sound binnen en bereikt Thaliost ruim vijf uur later. Het verschil tussen hoog- en laagwater is dan al flink afgenomen, en het water is brak. Schippers passeren de resten van de White Arch Bridge, de verwoeste brug naar Rekkenmark, het liefst bij hoogwater.",
      en: "The tide enters the Scions Sound at Stormhome and reaches Thaliost more than five hours later. By then the difference between high and low water is much smaller, and the water is brackish. Skippers prefer to pass the remains of the White Arch Bridge, the ruined bridge to Rekkenmark, at high water."
    }
  },
  {
    id: "crescent-bay",
    name: "Crescent Bay (Yrlag)",
    sea: "barren-sea", lat: 53.1, lon: -28.8, gain: 1.8,
    map: { x: 21.8, y: 52.9, label: "right" },
    region: {
      nl: "Shadow Marches · westkust",
      en: "Shadow Marches · western coast"
    },
    note: {
      nl: "Yrlag is een van de weinige veilige havens aan Crescent Bay. Expedities naar de Demon Wastes vertrekken meestal hiervandaan, net als de schepen met voorraden voor Blood Crescent, de voorpost van House Tharashk aan de overkant. Bij springtij valt langs de baai een brede strook droog. In de baai leven onnatuurlijke roofdieren, dus blijf daar weg.",
      en: "Yrlag is one of the few safe harbors on Crescent Bay. Most expeditions to the Demon Wastes leave from here, as do the supply ships for Blood Crescent, the House Tharashk outpost across the bay. At spring tide, a wide strip along the bay runs dry. Unnatural predators live in these waters, so stay off it."
    }
  }
];
