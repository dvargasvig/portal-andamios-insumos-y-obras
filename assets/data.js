/* Datos tomados de Control_Andamios_2026.xlsx (actualizado el 8 de diciembre de 2026).
   Para actualizarlos, reemplaza este archivo con los datos nuevos del Excel. */
const DATA = {
 "empresa": "Insumos y Obras",
 "cliente": "Bioclimática Construcciones",
 "nit": "900726574",
 "iva": 0.19,
 "cobraDevolucion": true,
 "actualizado": "2026-12-08",
 "elementos": [
  {
   "code": "AND-001",
   "name": "Vertical 1.00m",
   "price": 350,
   "inv": 169
  },
  {
   "code": "AND-002",
   "name": "Vertical 2.00m",
   "price": 630,
   "inv": 330
  },
  {
   "code": "AND-003",
   "name": "Horizontal 1.40m",
   "price": 420,
   "inv": 455
  },
  {
   "code": "AND-004",
   "name": "Horizontal 3.00m",
   "price": 630,
   "inv": 212
  },
  {
   "code": "AND-005",
   "name": "Diagonal 1.40m",
   "price": 480,
   "inv": 178
  },
  {
   "code": "AND-006",
   "name": "Diagonal 3.00m",
   "price": 630,
   "inv": 210
  },
  {
   "code": "AND-007",
   "name": "Plataforma 1.40m",
   "price": 1160,
   "inv": 102
  },
  {
   "code": "AND-008",
   "name": "Plataforma 3.00m",
   "price": 2000,
   "inv": 102
  },
  {
   "code": "AND-009",
   "name": "Rueda 8''",
   "price": 1580,
   "inv": 174
  },
  {
   "code": "AND-010",
   "name": "Base Collarín",
   "price": 330,
   "inv": 238
  },
  {
   "code": "AND-011",
   "name": "Tornillo Nivelador",
   "price": 540,
   "inv": 131
  },
  {
   "code": "UBER-001",
   "name": "Plataforma Andamio",
   "price": 1750,
   "inv": 4
  },
  {
   "code": "UBER-002",
   "name": "Juego Ruedas x4",
   "price": 3250,
   "inv": 4
  },
  {
   "code": "UBER-003",
   "name": "Sección Tubular",
   "price": 8250,
   "inv": 4
  }
 ],
 "obras": [
  {
   "name": "Surco",
   "res": "Ronald Cuervo",
   "inicio": "2026-10-01",
   "estado": "Activa",
   "disc": 0
  },
  {
   "name": "Caballerizas JLL",
   "res": "Andrés Cardenas",
   "inicio": "2026-10-01",
   "estado": "Activa",
   "disc": 0
  },
  {
   "name": "Casa MM",
   "res": "Adriana Chacón",
   "inicio": "2026-10-01",
   "estado": "Activa",
   "disc": 0
  },
  {
   "name": "Tramonti",
   "res": "Isabel Cristina",
   "inicio": "2026-10-01",
   "estado": "Activa",
   "disc": 0
  },
  {
   "name": "Bella Terra 76",
   "res": "Sebastian Sierra",
   "inicio": "2026-10-01",
   "estado": "Activa",
   "disc": 0
  },
  {
   "name": "Casa Jungle",
   "res": "Santiago Rodriguez",
   "inicio": "2026-10-01",
   "estado": "Activa",
   "disc": 0
  },
  {
   "name": "1234 Wellnest",
   "res": "",
   "inicio": "",
   "estado": "Activa",
   "disc": 0
  }
 ],
 "especiales": {
  "Surco": {
   "AND-002": 473,
   "AND-003": 350,
   "AND-005": 450,
   "AND-007": 650,
   "AND-009": 1000,
   "AND-010": 150,
   "AND-011": 200
  }
 },
 "movimientos": [
  [
   "2026-10-01",
   "Caballerizas JLL",
   "AND-001",
   "E",
   24,
   ""
  ],
  [
   "2026-10-01",
   "Caballerizas JLL",
   "AND-002",
   "E",
   88,
   ""
  ],
  [
   "2026-10-01",
   "Caballerizas JLL",
   "AND-003",
   "E",
   89,
   ""
  ],
  [
   "2026-10-01",
   "Caballerizas JLL",
   "AND-004",
   "E",
   48,
   ""
  ],
  [
   "2026-10-01",
   "Caballerizas JLL",
   "AND-005",
   "E",
   57,
   ""
  ],
  [
   "2026-10-01",
   "Caballerizas JLL",
   "AND-006",
   "E",
   17,
   ""
  ],
  [
   "2026-10-01",
   "Caballerizas JLL",
   "AND-007",
   "E",
   19,
   ""
  ],
  [
   "2026-10-01",
   "Caballerizas JLL",
   "AND-008",
   "E",
   37,
   ""
  ],
  [
   "2026-10-01",
   "Caballerizas JLL",
   "AND-009",
   "E",
   40,
   ""
  ],
  [
   "2026-10-01",
   "Caballerizas JLL",
   "AND-010",
   "E",
   92,
   ""
  ],
  [
   "2026-10-01",
   "Caballerizas JLL",
   "AND-011",
   "E",
   39,
   ""
  ],
  [
   "2026-10-01",
   "Casa MM",
   "AND-001",
   "E",
   17,
   ""
  ],
  [
   "2026-10-01",
   "Casa MM",
   "AND-002",
   "E",
   14,
   ""
  ],
  [
   "2026-10-01",
   "Casa MM",
   "AND-003",
   "E",
   42,
   ""
  ],
  [
   "2026-10-01",
   "Casa MM",
   "AND-004",
   "E",
   12,
   ""
  ],
  [
   "2026-10-01",
   "Casa MM",
   "AND-005",
   "E",
   14,
   ""
  ],
  [
   "2026-10-01",
   "Casa MM",
   "AND-006",
   "E",
   4,
   ""
  ],
  [
   "2026-10-01",
   "Casa MM",
   "AND-007",
   "E",
   12,
   ""
  ],
  [
   "2026-10-01",
   "Casa MM",
   "AND-008",
   "E",
   6,
   ""
  ],
  [
   "2026-10-01",
   "Casa MM",
   "AND-009",
   "E",
   20,
   ""
  ],
  [
   "2026-10-01",
   "Casa MM",
   "AND-010",
   "E",
   10,
   ""
  ],
  [
   "2026-10-01",
   "Casa MM",
   "AND-011",
   "E",
   4,
   ""
  ],
  [
   "2026-10-06",
   "Casa MM",
   "AND-007",
   "D",
   6,
   ""
  ],
  [
   "2026-10-06",
   "Casa MM",
   "AND-008",
   "D",
   3,
   ""
  ],
  [
   "2026-10-06",
   "Casa MM",
   "AND-009",
   "D",
   12,
   ""
  ],
  [
   "2026-10-06",
   "Casa MM",
   "AND-010",
   "D",
   2,
   ""
  ],
  [
   "2026-10-06",
   "Casa MM",
   "AND-002",
   "D",
   2,
   ""
  ],
  [
   "2026-10-06",
   "Casa MM",
   "AND-001",
   "D",
   5,
   ""
  ],
  [
   "2026-10-06",
   "Casa MM",
   "AND-006",
   "D",
   2,
   ""
  ],
  [
   "2026-10-01",
   "Tramonti",
   "AND-010",
   "E",
   12,
   ""
  ],
  [
   "2026-10-01",
   "Tramonti",
   "AND-005",
   "E",
   12,
   ""
  ],
  [
   "2026-10-01",
   "Tramonti",
   "AND-003",
   "E",
   36,
   ""
  ],
  [
   "2026-10-01",
   "Tramonti",
   "AND-007",
   "E",
   6,
   ""
  ],
  [
   "2026-10-01",
   "Tramonti",
   "AND-011",
   "E",
   12,
   ""
  ],
  [
   "2026-10-01",
   "Tramonti",
   "AND-002",
   "E",
   12,
   ""
  ],
  [
   "2026-10-05",
   "Tramonti",
   "AND-001",
   "E",
   12,
   ""
  ],
  [
   "2026-10-05",
   "Tramonti",
   "AND-004",
   "E",
   12,
   ""
  ],
  [
   "2026-10-05",
   "Tramonti",
   "AND-003",
   "E",
   12,
   ""
  ],
  [
   "2026-10-05",
   "Tramonti",
   "AND-006",
   "E",
   4,
   ""
  ],
  [
   "2026-10-01",
   "Bella Terra 76",
   "AND-001",
   "E",
   13,
   ""
  ],
  [
   "2026-10-01",
   "Bella Terra 76",
   "AND-002",
   "E",
   20,
   ""
  ],
  [
   "2026-10-01",
   "Bella Terra 76",
   "AND-003",
   "E",
   30,
   ""
  ],
  [
   "2026-10-01",
   "Bella Terra 76",
   "AND-004",
   "E",
   30,
   ""
  ],
  [
   "2026-10-01",
   "Bella Terra 76",
   "AND-005",
   "E",
   12,
   ""
  ],
  [
   "2026-10-01",
   "Bella Terra 76",
   "AND-006",
   "E",
   12,
   ""
  ],
  [
   "2026-10-01",
   "Bella Terra 76",
   "AND-007",
   "E",
   8,
   ""
  ],
  [
   "2026-10-01",
   "Bella Terra 76",
   "AND-008",
   "E",
   9,
   ""
  ],
  [
   "2026-10-01",
   "Bella Terra 76",
   "AND-009",
   "E",
   20,
   ""
  ],
  [
   "2026-10-01",
   "Bella Terra 76",
   "AND-010",
   "E",
   8,
   ""
  ],
  [
   "2026-10-01",
   "Surco",
   "AND-002",
   "E",
   28,
   ""
  ],
  [
   "2026-10-01",
   "Surco",
   "AND-003",
   "E",
   48,
   ""
  ],
  [
   "2026-10-01",
   "Surco",
   "AND-004",
   "E",
   24,
   ""
  ],
  [
   "2026-10-01",
   "Surco",
   "AND-005",
   "E",
   18,
   ""
  ],
  [
   "2026-10-01",
   "Surco",
   "AND-006",
   "E",
   10,
   ""
  ],
  [
   "2026-10-01",
   "Surco",
   "AND-007",
   "E",
   6,
   ""
  ],
  [
   "2026-10-01",
   "Surco",
   "AND-008",
   "E",
   7,
   ""
  ],
  [
   "2026-10-01",
   "Surco",
   "AND-009",
   "E",
   8,
   ""
  ],
  [
   "2026-10-01",
   "Surco",
   "AND-010",
   "E",
   16,
   ""
  ],
  [
   "2026-10-01",
   "Surco",
   "AND-011",
   "E",
   4,
   ""
  ],
  [
   "2026-10-26",
   "Casa Jungle",
   "AND-002",
   "E",
   4,
   ""
  ],
  [
   "2026-10-26",
   "Casa Jungle",
   "AND-001",
   "E",
   4,
   ""
  ],
  [
   "2026-10-26",
   "Casa Jungle",
   "AND-003",
   "E",
   12,
   ""
  ],
  [
   "2026-10-26",
   "Casa Jungle",
   "AND-005",
   "E",
   4,
   ""
  ],
  [
   "2026-10-26",
   "Casa Jungle",
   "AND-009",
   "E",
   4,
   ""
  ],
  [
   "2026-10-26",
   "Casa Jungle",
   "AND-010",
   "E",
   8,
   ""
  ],
  [
   "2026-10-26",
   "Casa Jungle",
   "AND-007",
   "E",
   3,
   ""
  ],
  [
   "2026-11-05",
   "1234 Wellnest",
   "AND-002",
   "E",
   8,
   ""
  ],
  [
   "2026-11-05",
   "1234 Wellnest",
   "AND-001",
   "E",
   4,
   ""
  ],
  [
   "2026-11-05",
   "1234 Wellnest",
   "AND-004",
   "E",
   28,
   ""
  ],
  [
   "2026-11-05",
   "1234 Wellnest",
   "AND-006",
   "E",
   8,
   ""
  ],
  [
   "2026-11-05",
   "1234 Wellnest",
   "AND-011",
   "E",
   4,
   ""
  ],
  [
   "2026-11-05",
   "1234 Wellnest",
   "AND-010",
   "E",
   4,
   ""
  ],
  [
   "2026-11-05",
   "1234 Wellnest",
   "AND-002",
   "E",
   8,
   ""
  ],
  [
   "2026-11-05",
   "1234 Wellnest",
   "AND-001",
   "E",
   4,
   ""
  ],
  [
   "2026-11-05",
   "1234 Wellnest",
   "AND-003",
   "E",
   14,
   ""
  ],
  [
   "2026-11-05",
   "1234 Wellnest",
   "AND-006",
   "E",
   8,
   ""
  ],
  [
   "2026-11-05",
   "1234 Wellnest",
   "AND-011",
   "E",
   4,
   ""
  ],
  [
   "2026-11-05",
   "1234 Wellnest",
   "AND-010",
   "E",
   4,
   ""
  ],
  [
   "2026-12-01",
   "Surco",
   "AND-010",
   "D",
   11,
   ""
  ],
  [
   "2026-12-01",
   "Surco",
   "AND-005",
   "D",
   14,
   ""
  ],
  [
   "2026-12-01",
   "Surco",
   "AND-006",
   "D",
   6,
   ""
  ],
  [
   "2026-12-01",
   "Surco",
   "AND-003",
   "D",
   15,
   ""
  ],
  [
   "2026-12-01",
   "Surco",
   "AND-004",
   "D",
   17,
   ""
  ],
  [
   "2026-12-01",
   "Surco",
   "AND-008",
   "D",
   3,
   ""
  ],
  [
   "2026-12-01",
   "Surco",
   "AND-007",
   "D",
   5,
   ""
  ],
  [
   "2026-12-01",
   "Surco",
   "AND-009",
   "D",
   4,
   ""
  ],
  [
   "2026-12-01",
   "Surco",
   "AND-002",
   "D",
   12,
   ""
  ],
  [
   "2026-11-26",
   "Caballerizas JLL",
   "AND-001",
   "D",
   12,
   ""
  ],
  [
   "2026-11-26",
   "Caballerizas JLL",
   "AND-002",
   "D",
   44,
   ""
  ],
  [
   "2026-11-26",
   "Caballerizas JLL",
   "AND-003",
   "D",
   40,
   ""
  ],
  [
   "2026-11-26",
   "Caballerizas JLL",
   "AND-004",
   "D",
   24,
   ""
  ],
  [
   "2026-11-26",
   "Caballerizas JLL",
   "AND-005",
   "D",
   27,
   ""
  ],
  [
   "2026-11-26",
   "Caballerizas JLL",
   "AND-006",
   "D",
   8,
   ""
  ],
  [
   "2026-11-26",
   "Caballerizas JLL",
   "AND-007",
   "D",
   9,
   ""
  ],
  [
   "2026-11-26",
   "Caballerizas JLL",
   "AND-008",
   "D",
   15,
   ""
  ],
  [
   "2026-11-26",
   "Caballerizas JLL",
   "AND-009",
   "D",
   20,
   ""
  ],
  [
   "2026-11-26",
   "Caballerizas JLL",
   "AND-010",
   "D",
   46,
   ""
  ],
  [
   "2026-11-26",
   "Caballerizas JLL",
   "AND-011",
   "D",
   20,
   ""
  ],
  [
   "2026-11-26",
   "1234 Wellnest",
   "AND-002",
   "D",
   2,
   ""
  ],
  [
   "2026-11-26",
   "1234 Wellnest",
   "AND-004",
   "D",
   4,
   ""
  ],
  [
   "2026-11-26",
   "1234 Wellnest",
   "AND-006",
   "D",
   2,
   ""
  ],
  [
   "2026-11-26",
   "1234 Wellnest",
   "AND-008",
   "D",
   1,
   ""
  ],
  [
   "2026-11-05",
   "1234 Wellnest",
   "AND-008",
   "E",
   1,
   ""
  ],
  [
   "2026-11-23",
   "1234 Wellnest",
   "AND-002",
   "E",
   2,
   ""
  ],
  [
   "2026-11-23",
   "1234 Wellnest",
   "AND-004",
   "E",
   12,
   ""
  ],
  [
   "2026-11-23",
   "1234 Wellnest",
   "AND-006",
   "E",
   2,
   ""
  ],
  [
   "2026-11-23",
   "1234 Wellnest",
   "AND-008",
   "E",
   4,
   ""
  ],
  [
   "2026-11-23",
   "1234 Wellnest",
   "AND-002",
   "D",
   2,
   ""
  ],
  [
   "2026-11-23",
   "1234 Wellnest",
   "AND-004",
   "D",
   2,
   ""
  ],
  [
   "2026-11-23",
   "1234 Wellnest",
   "AND-006",
   "D",
   2,
   ""
  ],
  [
   "2026-11-23",
   "1234 Wellnest",
   "AND-008",
   "D",
   4,
   ""
  ]
 ]
};
