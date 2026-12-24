// Zeeën en grote meren. Een plaats in locations.js verwijst hiernaar met `sea`.
//
// amp   : halve getijslag in meters voor Zarantyr alleen, aan een open kust, omgerekend naar de
//         evenaar. Het model vermenigvuldigt dit met cos(breedtegraad)^2.
// daily : hetzelfde voor de golven die een- en driemaal per dag komen. Die maken het verschil
//         tussen de twee hoogwaters. Gelijk voor alle oceanen; in een klein meer half zo sterk.
// lag   : uren tussen de doorgang van een maan (of de zon) en hoogwater, op het punt waar het getij
//         in deze zee het eerst aankomt. Plaatsen verderop krijgen een eigen `delay`.
//
// De bronboeken geven geen getijden, dus dit zijn schattingen. In de noordelijke zeeën is amp hoger
// omdat het gewone getij daar vooral als golf uit de grote oceanen binnenkomt. Een berekening met
// een wereldkaart kan deze getallen later vervangen, zonder dat de rest van het model verandert.

window.SEAS = {
  "thunder-sea":  { name: "Thunder Sea",  amp: 0.68, daily: 0.65, lag: 1.8 },
  "bitter-sea":   { name: "Bitter Sea",   amp: 2.10, daily: 0.65, lag: 5.2 },
  "lhazaar-sea":  { name: "Lhazaar Sea",  amp: 1.70, daily: 0.65, lag: 4.0 },
  "barren-sea":   { name: "Barren Sea",   amp: 2.00, daily: 0.65, lag: 2.6 },
  "lake-galifar": { name: "Lake Galifar", amp: 0.10, daily: 0.05, lag: 3.0 }
};
