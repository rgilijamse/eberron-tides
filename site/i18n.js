// Teksten in het Nederlands en Engels. Eigennamen uit Eberron blijven in beide talen canoniek.
// Texts in Dutch and English. Eberron proper names stay canon in both languages.

window.I18N = {
  nl: {
    locale: "nl-NL",
    title: "Getijden van Khorvaire",
    tagline: "Twaalf manen, één zee. Een getijdenwijzer voor de havens van Eberron.",
    place: "Plaats",
    day: "Dag",
    month: "Maand",
    year: "Jaar (YK)",
    prevDay: "Vorige dag",
    nextDay: "Volgende dag",
    magic: "Magiefactor",
    magic1: "1× realistisch",
    magic5: "5× sprookjesachtig",
    magic10: "10× legendarisch",
    print: "Afdrukken",
    curveLabel: "Getijdencurve",
    mapTitle: "Kaart",
    mapSub: "Schematisch, niet op schaal. Klik op een plaats.",
    moonsTitle: "De manen",
    moonsSub: "Stand om middernacht. Het percentage is het aandeel van die maan in het maangetij.",
    monthSub: "Klik op een dag om hem te openen. De balk toont de getijslag van die dag.",
    range: "Slag",
    high: "HOOGWATER",
    low: "LAAGWATER",
    hw: "HW",
    lw: "LW",
    fullToday: "vol vandaag",
    cycle: (d) => `Cyclus ${d} dagen`,
    spring: "springtij",
    neap: "doodtij",
    mirrorMoon: "Night of the Mirror Moon",
    phases: {
      new: "nieuw", waxingCrescent: "wassende sikkel", firstQuarter: "eerste kwartier",
      waxingGibbous: "wassend", full: "vol", waningGibbous: "afnemend",
      lastQuarter: "laatste kwartier", waningCrescent: "afnemende sikkel"
    },
    aboutTitle: "Over dit model",
    about: [
      "De getijkracht van een maan groeit met haar massa en neemt af met de derde macht van haar afstand. Bij gelijke dichtheid komt dat neer op haar schijnbare grootte aan de hemel tot de derde macht. Met de canonieke diameters en afstanden levert Zarantyr ruim 80% van het getij en Olarune ongeveer 9%. Therendor, Dravago en Eyre doen samen zo'n 7%, de zeven verre manen nog geen procent. Het getij van Eberron is vooral het lied van de Storm Moon, met Olarune als tweede stem.",
      "Zouden de manen zo dicht zijn als onze eigen maan, dan trok Zarantyr zo'n 900 keer harder: getijden van honderden meters. Keith Baker oppert dat de manen misschien helemaal geen massa hebben. Dit model kiest het midden: bij magiefactor 1 trekt Zarantyr ongeveer zo hard als onze maan. De zon telt mee zoals op aarde.",
      "De maanstanden volgen de Eberron Cosmology / Calendar Tool van Wizards of the Coast: elke maan heeft een cyclus van een vast aantal weken, en alle manen waren tegelijk vol op 1 Zarantyr −2202. Daardoor is Rhaan vol op 15 Therendor 1000, de Night of the Mirror Moon in Passage.",
      "Hoe hoog het water per plaats komt en hoe laat hoogwater valt, is verzonnen op basis van de kust: een trechtervormige baai versterkt het getij, een open kust geeft een gewoon getij, een meer bijna niets. Een baai van ongeveer een kwart golflengte, rond de 250 km bij een getij van ruim twaalf uur, gaat bovendien meeslingeren: daarom komt het water in Kraken Bay ruim tien meter op, zoals in de Bay of Fundy, en worden de geulen van de Lhazaar wild. De manen draaien in dit model boven de evenaar, dus elke dag kent twee bijna gelijke hoogwaters. Tijden zijn plaatselijke zonnetijd. Wind, stormen en Lyrandar-weermagie kunnen het water nog flink verschuiven."
    ],
    footer: "Fanwerk voor een Eberron-campagne. Eberron is van Wizards of the Coast."
  },

  en: {
    locale: "en-GB",
    title: "Tides of Khorvaire",
    tagline: "Twelve moons, one sea. A tide guide for the harbors of Eberron.",
    place: "Place",
    day: "Day",
    month: "Month",
    year: "Year (YK)",
    prevDay: "Previous day",
    nextDay: "Next day",
    magic: "Magic factor",
    magic1: "1× realistic",
    magic5: "5× fairy-tale",
    magic10: "10× legendary",
    print: "Print",
    curveLabel: "Tide curve",
    mapTitle: "Map",
    mapSub: "Schematic, not to scale. Click a place.",
    moonsTitle: "The moons",
    moonsSub: "Position at midnight. The percentage is that moon's share of the lunar tide.",
    monthSub: "Click a day to open it. The bar shows that day's tidal range.",
    range: "Range",
    high: "HIGH WATER",
    low: "LOW WATER",
    hw: "HW",
    lw: "LW",
    fullToday: "full today",
    cycle: (d) => `Cycle of ${d} days`,
    spring: "spring tide",
    neap: "neap tide",
    mirrorMoon: "Night of the Mirror Moon",
    phases: {
      new: "new", waxingCrescent: "waxing crescent", firstQuarter: "first quarter",
      waxingGibbous: "waxing gibbous", full: "full", waningGibbous: "waning gibbous",
      lastQuarter: "last quarter", waningCrescent: "waning crescent"
    },
    aboutTitle: "About this model",
    about: [
      "A moon's tidal pull grows with its mass and falls with the cube of its distance. At equal density, that comes down to its apparent size in the sky, cubed. With the canon diameters and distances, Zarantyr supplies over 80% of the tide and Olarune about 9%. Therendor, Dravago and Eyre add some 7% between them, and the seven distant moons less than one percent. The tide of Eberron is above all the song of the Storm Moon, with Olarune singing harmony.",
      "If the moons were as dense as our own Moon, Zarantyr would pull some 900 times harder: tides hundreds of meters high. Keith Baker has suggested the moons may have no mass at all. This model takes the middle road: at magic factor 1, Zarantyr pulls about as hard as our Moon. The sun counts as it does on Earth.",
      "Moon phases follow Wizards of the Coast's Eberron Cosmology / Calendar Tool: each moon has a cycle of a whole number of weeks, and all moons were full together on 1 Zarantyr −2202. This puts Rhaan full on 15 Therendor 1000, the Night of the Mirror Moon in Passage.",
      "How high the water rises at each place, and how late high water falls, is invented from the shape of the coast: a funnel-shaped bay amplifies the tide, an open coast gives an ordinary tide, a lake almost none. A bay about a quarter of a tidal wavelength long, around 250 km for a tide of just over twelve hours, also starts to resonate: that is why the water in Kraken Bay rises more than ten meters, as in the Bay of Fundy, and why the Lhazaar channels run wild. In this model the moons orbit above the equator, so each day has two nearly equal high waters. Times are local solar time. Wind, storms and Lyrandar weather magic can still shift the water a good deal."
    ],
    footer: "Fan work for an Eberron campaign. Eberron belongs to Wizards of the Coast."
  }
};
