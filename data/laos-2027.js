/* Laos 2027 adds planning metadata and appends to the existing experience bank. */
(() => {
  'use strict';
  const chapters = [
  {
    "title": "The Wild Northwest",
    "places": [
      "Huay Xai",
      "Nam Kan National Park",
      "Pakbeng",
      "Luang Namtha",
      "Nam Ha National Protected Area",
      "Muang Sing",
      "Muang Long",
      "Oudomxay",
      "Muang La",
      "Phongsaly",
      "Muang Khua"
    ],
    "experiences": [
      [
        "Nam Kan National Park",
        "Gibbon Experience"
      ],
      [
        "Nam Kan National Park",
        "Rainforest treehouse accommodation"
      ],
      [
        "Nam Kan National Park",
        "Jungle ziplining"
      ],
      [
        "Nam Ha National Protected Area",
        "Nam Ha multi-day jungle expedition"
      ],
      [
        "Nam Ha National Protected Area",
        "Ethnic community homestays"
      ],
      [
        "Phongsaly",
        "Ancient Phongsaly tea plantation"
      ],
      [
        "Phongsaly",
        "Traditional tea processing"
      ],
      [
        "Muang Sing",
        "Traditional indigo dyeing"
      ],
      [
        "Muang Long",
        "Mountain salt production"
      ],
      [
        "Pakbeng",
        "Mekong slow boat as an alternative route"
      ]
    ]
  },
  {
    "title": "Luang Prabang and Lao New Year",
    "places": [
      "Luang Prabang"
    ],
    "experiences": [
      [
        "Luang Prabang",
        "Pi Mai Lao celebrations"
      ],
      [
        "Luang Prabang",
        "Nang Sangkhan parade"
      ],
      [
        "Luang Prabang",
        "Sacred Phra Bang Buddha procession"
      ],
      [
        "Luang Prabang",
        "Sand stupa festival"
      ],
      [
        "Luang Prabang",
        "Lo Lat traditional market"
      ],
      [
        "Luang Prabang",
        "Water celebrations"
      ],
      [
        "Luang Prabang",
        "Temple ceremonies"
      ],
      [
        "Luang Prabang",
        "Kuang Si Falls"
      ],
      [
        "Luang Prabang",
        "Bear Rescue Centre"
      ],
      [
        "Luang Prabang",
        "Living Land sticky-rice farming"
      ],
      [
        "Luang Prabang",
        "Ock Pop Tok silk weaving"
      ],
      [
        "Luang Prabang",
        "Natural textile dyeing"
      ],
      [
        "Luang Prabang",
        "Hmong batik"
      ],
      [
        "Luang Prabang",
        "Mulberry paper-making"
      ],
      [
        "Luang Prabang",
        "Traditional pottery"
      ],
      [
        "Luang Prabang",
        "Bamboo weaving"
      ],
      [
        "Luang Prabang",
        "Lao cooking class"
      ],
      [
        "Luang Prabang",
        "Royal Palace Museum"
      ],
      [
        "Luang Prabang",
        "Traditional Arts and Ethnology Centre"
      ],
      [
        "Luang Prabang",
        "UXO Visitor Centre"
      ],
      [
        "Luang Prabang",
        "Pak Ou Caves"
      ],
      [
        "Luang Prabang",
        "Mekong kayaking"
      ],
      [
        "Luang Prabang",
        "Traditional Lao storytelling"
      ],
      [
        "Luang Prabang",
        "Herbal sauna"
      ],
      [
        "Luang Prabang",
        "Wat Xieng Thong"
      ],
      [
        "Luang Prabang",
        "Lai Heua Fai Festival of Lights (future trip)"
      ]
    ]
  },
  {
    "title": "Northern Mountains and the Secret War",
    "places": [
      "Nong Khiaw",
      "Muang Ngoi",
      "Nam Et–Phou Louey National Park",
      "Sam Neua",
      "Vieng Xai",
      "Hintang",
      "Phonsavan",
      "Plain of Jars"
    ],
    "experiences": [
      [
        "Nong Khiaw",
        "Nong Khiaw 2D/1N — the must. One night on the ridge above the cloud"
      ],
      [
        "Nong Khiaw",
        "Nam Ou kayaking"
      ],
      [
        "Muang Ngoi",
        "Remote riverside villages"
      ],
      [
        "Nam Et–Phou Louey National Park",
        "Nam Nern night wildlife safari"
      ],
      [
        "Nam Et–Phou Louey National Park",
        "Suspended forest nest accommodation"
      ],
      [
        "Vieng Xai",
        "Vieng Xai underground wartime city"
      ],
      [
        "Hintang",
        "Hintang prehistoric standing stones"
      ],
      [
        "Plain of Jars",
        "Plain of Jars"
      ],
      [
        "Phonsavan",
        "Traditional aluminium spoon-making"
      ],
      [
        "Phonsavan",
        "UXO education"
      ],
      [
        "Sam Neua",
        "Traditional Tai Daeng silk weaving"
      ]
    ]
  },
  {
    "title": "Central Adventure Country",
    "places": [
      "Vang Vieng",
      "Vientiane",
      "Thakhek",
      "Nakai Plateau",
      "Thalang",
      "Lak Sao",
      "Kong Lor",
      "Xe Bang Fai",
      "Hin Nam No",
      "Green Climbers Home"
    ],
    "experiences": [
      [
        "Vang Vieng",
        "Vang Vieng paramotor flight"
      ],
      [
        "Vang Vieng",
        "Hot-air balloon flight"
      ],
      [
        "Vang Vieng",
        "Nam Song kayaking"
      ],
      [
        "Green Climbers Home",
        "Outdoor climbing"
      ],
      [
        "Vientiane",
        "COPE Visitor Centre"
      ],
      [
        "Thakhek",
        "Thakhek motorbike loop"
      ],
      [
        "Kong Lor",
        "Kong Lor underground river"
      ],
      [
        "Kong Lor",
        "The Rock Viewpoint"
      ],
      [
        "Kong Lor",
        "Limestone forest ziplining"
      ],
      [
        "Xe Bang Fai",
        "Xe Bang Fai underground kayaking expedition"
      ],
      [
        "Thalang",
        "Rural village accommodation"
      ],
      [
        "Thakhek",
        "Tham Nang Aen Cave"
      ],
      [
        "Kong Lor",
        "Natane Valley"
      ]
    ]
  },
  {
    "title": "The Southern Expedition",
    "places": [
      "Savannakhet",
      "Xe Champhone",
      "Pakse",
      "Bolaven Plateau",
      "Tad Lo",
      "Paksong",
      "Champasak",
      "Don Daeng",
      "Xe Pian",
      "Kiet Ngong",
      "Si Phan Don",
      "Don Det",
      "Don Khon",
      "Don Khong",
      "Salavan",
      "Sekong",
      "Attapeu",
      "Nong Fa volcanic crater lake",
      "Dong Ampham protected forest",
      "Thateng",
      "Tad Fane",
      "Tad Yuang"
    ],
    "experiences": [
      [
        "Savannakhet",
        "Xe Champhone Loop"
      ],
      [
        "Xe Champhone",
        "Sacred Monkey Forest"
      ],
      [
        "Xe Champhone",
        "Sacred Turtle Lake"
      ],
      [
        "Xe Champhone",
        "Ancient Buddhist manuscript library"
      ],
      [
        "Pakse",
        "Bolaven Plateau motorbike loop"
      ],
      [
        "Bolaven Plateau",
        "Coffee plantation experience"
      ],
      [
        "Paksong",
        "Coffee roasting and cupping"
      ],
      [
        "Bolaven Plateau",
        "Suspended coffee above Tad Fane waterfall"
      ],
      [
        "Tad Lo",
        "Waterfall expeditions"
      ],
      [
        "Tad Lo",
        "Traditional Katu weaving"
      ],
      [
        "Champasak",
        "Wat Phou Khmer temple complex"
      ],
      [
        "Don Daeng",
        "Don Daeng homestay"
      ],
      [
        "Xe Pian",
        "Xe Pian wetland wildlife"
      ],
      [
        "Kiet Ngong",
        "Phou Asa stone structures"
      ],
      [
        "Si Phan Don",
        "Four Thousand Islands cycling"
      ],
      [
        "Don Khon",
        "French colonial railway"
      ],
      [
        "Don Khon",
        "Khone Phapheng Falls"
      ],
      [
        "Don Khong",
        "Traditional fishing communities"
      ],
      [
        "Savannakhet",
        "Rocket festival if dates align"
      ],
      [
        "Xe Champhone",
        "Taleo Kao Temple"
      ],
      [
        "Xe Champhone",
        "Dong Natad sacred forest"
      ],
      [
        "Xe Champhone",
        "Huean Hin ruins"
      ],
      [
        "Xe Champhone",
        "Traditional wetland villages"
      ],
      [
        "Bolaven Plateau",
        "Suspended coffee zipline"
      ],
      [
        "Bolaven Plateau",
        "Plantation homestays and local markets"
      ]
    ]
  }
];
  const preparation = [
  "Reserve refundable Luang Prabang accommodation for 10–21 April.",
  "Arrange Gibbon Experience.",
  "Arrange Nam Ha expedition.",
  "Arrange Nam Nern wildlife safari.",
  "Investigate suspended nest expedition.",
  "Confirm Xe Bang Fai seasonal availability.",
  "Verify Lao visa extension arrangements.",
  "Verify northern Vietnam border entry requirements.",
  "Verify Cambodia exit crossing.",
  "Verify motorcycle licence and insurance coverage.",
  "Monitor the official Lao New Year programme."
];
  const aliases = {
    'Huay Xai': 'Huay Xai / Bokeo',
    'Nam Et–Phou Louey National Park': 'Nam Et–Phou Louey',
    Phonsavan: 'Phonsavan / Plain of Jars',
    Thakhek: 'Thakhek / Kong Lor',
    Pakse: 'Bolaven Plateau / Pakse'
  };
  const existingExperiences = {
    'Kuang Si Falls': 'Kuang Si Waterfall',
    'Royal Palace Museum': 'Royal Palace / National Museum',
    'Lao cooking class': 'Lao cooking experience',
    'Nam Song kayaking': 'Nam Song kayak',
    'Vang Vieng paramotor flight': 'Paramotor or paragliding flight',
    'Thakhek motorbike loop': 'Thakhek Loop with legal driver/transport',
    'Bolaven Plateau motorbike loop': 'Bolaven Plateau road circuit'
  };
  const stops = [
    [['Huay Xai',20.28,100.41],['Luang Namtha',20.96,101.40],['Muang Sing',21.19,101.15],['Phongsaly',21.68,102.10]],
    [['Luang Prabang',19.89,102.14]],
    [['Nong Khiaw',20.57,102.61],['Muang Ngoi',20.71,102.67],['Nam Et–Phou Louey National Park',20.15,103.42],['Vieng Xai',20.41,104.23],['Phonsavan',19.45,103.22]],
    [['Vang Vieng',18.93,102.45],['Vientiane',17.97,102.61],['Thakhek',17.40,104.81]],
    [['Savannakhet',16.56,104.75],['Pakse',15.12,105.80],['Champasak',14.90,105.88],['Si Phan Don',13.99,105.92]]
  ];
  const loops = [
    {
      title: 'Thakhek Loop', base: 'Thakhek', duration: '5–7 days', estimate: 'Approx. 450 km · A$200–350 planning estimate',
      route: ['Thakhek → Thalang', 'Thalang → Lak Sao', 'Lak Sao → The Rock Viewpoint → Kong Lor', 'Kong Lor Cave and Natane Valley', 'Kong Lor → Thakhek'],
      points: [['Thakhek',17.40,104.81],['Thalang',17.83,105.14],['Lak Sao',18.18,104.98],['Kong Lor',17.96,104.75],['Thakhek',17.40,104.81]],
      note: 'Keep Xe Bang Fai as a separate expedition or a verified detour.'
    },
    {
      title: 'Bolaven Plateau Loop', base: 'Pakse', duration: '4–5 days', estimate: 'Approx. 200–350+ km · A$180–300 planning estimate',
      route: ['Pakse → Tad Lo', 'Tad Lo → Thateng → Paksong', 'Coffee farms and waterfall stops near Paksong', 'Paksong → Tad Fane → Tad Yuang → Pakse'],
      points: [['Pakse',15.12,105.80],['Tad Lo',15.54,106.27],['Thateng',15.43,106.38],['Paksong',15.18,106.23],['Pakse',15.12,105.80]],
      note: 'Allow time for coffee processing, Katu weaving, waterfalls and village stays.'
    },
    {
      title: 'Xe Champhone Loop', base: 'Savannakhet', duration: '2–3 days', estimate: 'Cost and distance to verify locally',
      route: ['Savannakhet → Dong Natad and Xe Champhone wetlands', 'Sacred Monkey Forest, Turtle Lake, Hotay Pidok and Taleo Kao', 'Optional Huean Hin detour → Savannakhet'],
      points: [['Savannakhet',16.56,104.75],['Champhone district area',16.42,105.30],['Savannakhet',16.56,104.75]],
      note: 'Confirm the order of stops and access with a local guide.'
    }
  ];
  const protectedExperiences = ['Pi Mai Lao celebrations','Thakhek motorbike loop','Bolaven Plateau motorbike loop','Xe Champhone Loop'];
  const places = DATA.destinations.laos;
  const placeIndex = name => places.findIndex(d => d.name === (aliases[name] || name));
  const chapterByPlace = {};
  const normalize = value => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
  chapters.forEach(chapter => {
    chapter.places.forEach(name => {
      if (placeIndex(name) < 0) places.push({ name, stay: 'Flexible', summary: 'Experience bank stop in ' + chapter.title + '. Timing and transport are provisional.', experiences: [] });
      chapterByPlace[places[placeIndex(name)].name] = chapter.title;
    });
    chapter.experiences.forEach(([name, title]) => {
      const place = places[placeIndex(name)];
      const existing = place.experiences.find(e => [title, existingExperiences[title]].some(candidate => candidate && normalize(candidate) === normalize(e.name)));
      const protectedStop = protectedExperiences.includes(title);
      if (existing) {
        if (protectedStop) existing.protectedLaos = true;
        return;
      }
      place.experiences.push({
        id: 'laos-2027-' + normalize(title),
        name: title,
        tier: protectedStop ? 'S+' : 'A',
        type: protectedStop ? 'journey' : 'local',
        protectedLaos: protectedStop,
        summary: protectedStop ? 'Protected itinerary experience. See the Laos route for timing and planning details.' : 'From the Laos experience bank. Timing and availability are to be verified.'
      });
    });
  });
  const festivalIndex = placeIndex('Luang Prabang');
  places[festivalIndex].stay = '11';
  window.TCLaos2027 = { chapters, chapterByPlace, preparation, stops, loops, placeIndex, festivalIndex };
})();
