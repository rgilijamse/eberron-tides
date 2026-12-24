// Kustplaatsen. Voeg hier een plaats toe om hem in de pagina te krijgen.
//
// lat, lon  : breedtegraad (noord positief) en lengtegraad (oost positief). Passage ligt op
//             lengtegraad 0. De maanstanden gelden voor die meridiaan.
// tide      : het getij van Zarantyr alleen, bij magiefactor 1, uit de simulatie in simulation/.
//             Er zijn drie golven, die twee-, een- en driemaal per dag komen. Per golf:
//             [halve slag in meters, vertraging van hoogwater na de doorgang van de maan, in uren van
//             15 graden uurhoek].
//             Voor een nieuwe plaats: python3 simulation/lookup.py <lat> <lon>
// map       : positie op de schematische kaart (x 0-200, y 0-130), niet op schaal;
//             label (optioneel): "left", "right" (standaard), "above" of "below".
//             Een plaats zonder map staat wel in de lijst en niet op de kaart.
// region    : ligging, per taal (nl, en).
// note      : korte toelichting voor de DM, per taal (nl, en).
//
// De ligging is afgelezen van de wereldkaart op eberronmap.johnarcadian.com. Die kaart heeft geen
// gradennet. Aangenomen is dat de volle breedte 360 graden is, dat de projectie Mercator is, en dat
// de evenaar door Stormreach loopt (An Adventurer's Guide to Eberron: "almost directly on
// Eberron's equator"). In pixels op zoomniveau 7 van die kaart:
//   lon = (x - 13653) / 24250 * 360
//   lat = atan(sinh((17777 - y) / 24250 * 2 * pi))

window.LOCATIONS = [
  {
    id: "passage",
    name: "Passage",
    lat: 50.6, lon: 0.0,
    tide: { twice: [0.016, 9.04], once: [0.002, 6.95], thrice: [0.005, 6.26] },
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
    lat: 29.3, lon: -14.6,
    tide: { twice: [0.023, 1.95], once: [0.105, 9.72], thrice: [0.062, 2.63] },
    map: { x: 46.3, y: 108.1, label: "left" },
    region: {
      nl: "Breland · The Hilt, monding van de Dagger River",
      en: "Breland · The Hilt, mouth of the Dagger River"
    },
    note: {
      nl: "Sharn heeft een zwak getij. Tussen hoog- en laagwater zit hooguit een paar decimeter. De stad ligt bij een punt waar de getijgolf van de Thunder Sea omheen draait, en daar stijgt en daalt het water nauwelijks. De twee hoogwaters van een dag zijn ongelijk van hoogte en volgen elkaar onregelmatig op, soms na acht uur en soms pas na zestien. In de havenwijken Cliffside en Grayflood merkt men meer van de Dagger River dan van de zee.",
      en: "Sharn has a weak tide. High and low water differ by a few decimeters at most. The city lies near a point around which the tide of the Thunder Sea turns, and there the water hardly rises or falls. The two high waters of a day are unequal in height and come at irregular intervals, sometimes after eight hours and sometimes only after sixteen. In the waterfront districts of Cliffside and Grayflood, people notice the Dagger River more than the sea."
    }
  },
  {
    id: "korranberg",
    name: "Korranberg",
    lat: 25.5, lon: 7.4,
    tide: { twice: [0.124, 1.31], once: [0.032, 4.56], thrice: [0.035, 3.52] },
    map: { x: 84.8, y: 115.3, label: "below" },
    region: {
      nl: "Zilargo · Thunder Sea, aan de voet van de Seawall Mountains",
      en: "Zilargo · Thunder Sea, at the foot of the Seawall Mountains"
    },
    note: {
      nl: "Korranberg ligt aan de open kust van de Thunder Sea. Het getij is hier zwak: ook bij springtij is het verschil minder dan een halve meter. Wie oudere getijtabellen zoekt, maakt een goede kans in de Library of Korranberg.",
      en: "Korranberg lies on the open coast of the Thunder Sea. The tide here is weak: even at spring tide, the difference is less than half a meter. Anyone looking for older tide tables has a good chance of finding them in the Library of Korranberg."
    }
  },
  {
    id: "pylas-maradal",
    name: "Pylas Maradal",
    lat: 29.3, lon: 31.0,
    tide: { twice: [0.691, 4.29], once: [0.038, 6.22], thrice: [0.047, 7.14] },
    map: { x: 125.9, y: 106.6 },
    region: {
      nl: "Valenar · oostoever van Kraken Bay",
      en: "Valenar · eastern shore of Kraken Bay"
    },
    note: {
      nl: "Toen dit gebied nog bij Cyre hoorde, heette de stad Southport en kwamen er vooral smokkelaars en piraten. Tegenwoordig bouwt House Lyrandar hier schepen, die bij hoogwater te water worden gelaten. De stad ligt aan de buitenkant van Kraken Bay. Het getij is hier veel minder sterk dan in de kop van de baai, en hoogwater valt er ruim twee uur eerder.",
      en: "When this region was still part of Cyre, the city was called Southport and was known for its smugglers and pirates. Today House Lyrandar builds ships here and launches them at high water. The city lies on the outer part of Kraken Bay. The tide is much weaker here than at the head of the bay, and high water comes more than two hours earlier."
    }
  },
  {
    id: "kraken-bay",
    name: "Kraken Bay",
    lat: 33.9, lon: 23.1,
    tide: { twice: [3.419, 6.82], once: [0.048, 7.03], thrice: [0.039, 4.19] },
    map: { x: 117.1, y: 97.6, label: "below" },
    region: {
      nl: "Thunder Sea · voormalige vlootbasis van Cyre",
      en: "Thunder Sea · former base of Cyre's fleets"
    },
    note: {
      nl: "Tijdens de Last War lag hier de vloot van Cyre. Het getij in de kop van de baai is het sterkste van Khorvaire, en de stroming is navenant. Bij springtij valt een groot deel van de baai droog en komen de wrakken bloot te liggen. Wie ze wil doorzoeken, heeft een paar uur voordat het water terugkomt en moet rekening houden met wezens uit de Mournland.",
      en: "Cyre kept its fleet here during the Last War. The tide at the head of the bay is the strongest in Khorvaire, and the currents match it. At spring tide, much of the bay runs dry and the wrecks are exposed. Anyone who wants to search them has a few hours before the water returns, and should be prepared for creatures from the Mournland."
    }
  },
  {
    id: "cliffscrape",
    name: "Cliffscrape",
    lat: 49.4, lon: 55.4,
    tide: { twice: [0.283, 2.05], once: [0.113, 17.14], thrice: [0.073, 4.76] },
    map: { x: 169.0, y: 60.2, label: "left" },
    region: {
      nl: "Lhazaar · oostkust, ten oosten van de Mror Holds",
      en: "Lhazaar · eastern coast, east of the Mror Holds"
    },
    note: {
      nl: "Het getij komt hier via de zeestraten tussen de eilanden van de Lhazaar Principalities. De twee hoogwaters van een dag verschillen vaak flink, dus het loont om te weten welk van de twee eraan komt. In de nauwste geulen kan de stroming sterk zijn. Lhazaar-kapiteins varen daarom uit rond de kentering. Vreemde schepen kunnen beter een loods aan boord nemen.",
      en: "The tide arrives here through the straits between the islands of the Lhazaar Principalities. The two high waters of a day often differ considerably, so it pays to know which of the two is coming. Currents can be strong in the narrowest channels. Lhazaar captains therefore set out around slack water. Foreign ships are better off taking a pilot aboard."
    }
  },
  {
    id: "stormhome",
    name: "Stormhome",
    lat: 59.8, lon: 14.6,
    tide: { twice: [0.225, 8.86], once: [0.006, 0.70], thrice: [0.021, 2.40] },
    map: { x: 97.4, y: 27.8, label: "above" },
    region: {
      nl: "Aundair · monding van de Scions Sound, Bitter Sea",
      en: "Aundair · mouth of the Scions Sound, Bitter Sea"
    },
    note: {
      nl: "House Lyrandar beheerst sinds 350 YK het weer op het eiland, maar heeft geen invloed op het getij. Dat is hier bescheiden. Alleen bij springtij merkt Tidewash, de laagste wijk van de stad, er iets van. Schepen naar Thaliost varen met de vloed mee de Scions Sound op.",
      en: "House Lyrandar has controlled the weather on the island since 350 YK, but has no influence on the tide. The tide is modest here. Only at spring tide does Tidewash, the lowest ward of the city, notice it. Ships bound for Thaliost ride the flood up the Scions Sound."
    }
  },
  {
    id: "thaliost",
    name: "Thaliost",
    lat: 54.5, lon: 15.5,
    tide: { twice: [0.372, 0.85], once: [0.002, 9.46], thrice: [0.058, 4.86] },
    map: { x: 97.7, y: 45.9, label: "left" },
    region: {
      nl: "Thrane · Scions Sound",
      en: "Thrane · Scions Sound"
    },
    note: {
      nl: "Het getij komt bij Stormhome de Scions Sound binnen en bereikt Thaliost ongeveer vier uur later. In de Sound wordt het water opgestuwd, zodat het verschil tussen hoog- en laagwater hier groter is dan in Stormhome. Schippers passeren de resten van de White Arch Bridge, de verwoeste brug naar Rekkenmark, het liefst bij hoogwater.",
      en: "The tide enters the Scions Sound at Stormhome and reaches Thaliost about four hours later. The water piles up in the Sound, so the difference between high and low water is greater here than in Stormhome. Skippers prefer to pass the remains of the White Arch Bridge, the ruined bridge to Rekkenmark, at high water."
    }
  },
  {
    id: "crescent-bay",
    name: "Crescent Bay (Yrlag)",
    lat: 52.2, lon: -28.2,
    tide: { twice: [0.855, 4.64], once: [0.033, 11.93], thrice: [0.071, 2.88] },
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
