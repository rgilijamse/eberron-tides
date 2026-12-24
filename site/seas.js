// Zeeën en grote meren. Een plaats in locations.js verwijst hiernaar met `sea`.
//
// amp : halve getijslag in meters voor Zarantyr alleen, aan een open kust, omgerekend naar de
//       evenaar. Het model vermenigvuldigt dit met cos(breedtegraad)^2.
// lag : uren tussen de doorgang van een maan (of de zon) en hoogwater, op het punt waar het getij
//       in deze zee het eerst aankomt. Plaatsen verderop krijgen een eigen `delay`.
//
// De bronboeken geven geen getijden, dus dit zijn schattingen. Een berekening met een wereldkaart
// kan deze getallen later vervangen, zonder dat de rest van het model verandert.

window.SEAS = {
  "thunder-sea":  { name: "Thunder Sea",  amp: 0.65, lag: 1.8 },
  "bitter-sea":   { name: "Bitter Sea",   amp: 1.20, lag: 5.2 },
  "lhazaar-sea":  { name: "Lhazaar Sea",  amp: 1.20, lag: 4.0 },
  "barren-sea":   { name: "Barren Sea",   amp: 1.30, lag: 2.6 },
  "lake-galifar": { name: "Lake Galifar", amp: 0.07, lag: 3.0 }
};
