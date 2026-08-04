
// create-artboards-and-merge-text.jsx
// Step 1: Document CMYK configuration & Import Setup
// Step 2: Creates artboards & layer organization from Figma frame groups
// Step 3: Merges split text frames and applies alignment
// Step 4: Reconstructs named styles, swatches, and Symbol Masters

#target illustrator
var BAKED_FIGMA_META = [
  {
    "k": "f0_TID_I0_1171_35_63888",
    "x": 4.800934791564941,
    "y": 7.201416015625,
    "w": 44.587799072265625,
    "h": 7,
    "a": "LEFT",
    "v": "TOP",
    "s": 10.32200813293457,
    "lh": 13.934711225557521,
    "ls": 0,
    "ps": 0,
    "pt": 1,
    "ff": "Pramukh Rounded Variable",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 16,
        "ff": "Pramukh Rounded Variable",
        "fs": "Bold",
        "s": 10.32200813293457,
        "lh": 13.934711225557521,
        "ls": 0
      }
    ],
    "chars": "Výživový doplnok"
  },
  {
    "k": "f0_TID_I0_1171_35_63890",
    "x": 53.80499267578125,
    "y": 7.701434135437012,
    "w": 51,
    "h": 6,
    "a": "LEFT",
    "v": "TOP",
    "s": 5.442641735076904,
    "lh": 6.259037865575749,
    "ls": 0,
    "ps": 0,
    "pt": 1,
    "ff": "Reddit Sans Condensed",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 17,
        "ff": "Reddit Sans Condensed",
        "fs": "Bold",
        "s": 5.442641735076904,
        "lh": 6.259037865575749,
        "ls": 0
      }
    ],
    "chars": "caprakolostrum.sk"
  },
  {
    "k": "f0_TID_I0_1171_35_63891",
    "x": 4.800934791564941,
    "y": 17.08197593688965,
    "w": 102.01985168457031,
    "h": 48,
    "a": "LEFT",
    "v": "TOP",
    "s": 5.040981769561768,
    "lh": 5.797128914809662,
    "ls": 0,
    "ps": 0,
    "pt": 0,
    "ff": "Reddit Sans Condensed",
    "fs": "Regular",
    "segments": [
      {
        "start": 0,
        "end": 325,
        "ff": "Reddit Sans Condensed",
        "fs": "Regular",
        "s": 5.040981769561768,
        "lh": 5.797128914809662,
        "ls": 0
      }
    ],
    "chars": "Prispieva k prirodzenému vstrebávaniu/využitiu vápnika a fosforu.\u2028Prispieva k prirodzenej hladine vápnika v krvi.\u2028Prispieva k udržaniu zdravých kostí.\u2028Prispieva k udržaniu prirodzenej činnosti svalov.\u2028Prispieva k udržaniu zdravých zubov.\u2028Prispieva k normálnej funkcii imunitného systému.\u2028Podieľa sa na procese delenia buniek."
  },
  {
    "k": "f0_Aktívne látky v 1 kapsule",
    "x": 4.800934791564941,
    "y": 92.17796325683594,
    "w": 60,
    "h": 7,
    "a": "JUSTIFIED",
    "v": "TOP",
    "s": 10.32200813293457,
    "lh": 13.934711225557521,
    "ls": 0,
    "ps": 0,
    "pt": 1,
    "ff": "Pramukh Rounded Variable",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 25,
        "ff": "Pramukh Rounded Variable",
        "fs": "Bold",
        "s": 10.32200813293457,
        "lh": 13.934711225557521,
        "ls": 0
      }
    ],
    "chars": "Aktívne látky v 1 kapsule"
  },
  {
    "k": "f0_TID_I0_1171_35_63894",
    "x": 4.800934791564941,
    "y": 67.96253967285156,
    "w": 102.01985168457031,
    "h": 42,
    "a": "JUSTIFIED",
    "v": "TOP",
    "s": 5.161004066467285,
    "lh": 5.935154553389452,
    "ls": 0,
    "ps": 0,
    "pt": 0,
    "ff": "Reddit Sans Condensed",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 13,
        "ff": "Reddit Sans Condensed",
        "fs": "Bold",
        "s": 5.161004066467285,
        "lh": 5.935154553389452,
        "ls": 0
      },
      {
        "start": 13,
        "end": 317,
        "ff": "Reddit Sans Condensed",
        "fs": "Regular",
        "s": 5.161004066467285,
        "lh": 5.935154553389452,
        "ls": 0
      }
    ],
    "chars": "Upozornenie: Ustanovená odporúčaná denná dávka sa nesmie presiahnúť. Uchovávajte mimo dosahu malých detí. Prípravok nie je vhodný pre deti do 3 rokov. Nesmie sa používať ako náhrada pestrej stravy. Neobsahuje konzervačné látky, farbivá ani cukor. Skladujte v suchu, mimo dosahu priameho svetla, a pri teplote do 25 °C"
  },
  {
    "k": "f0_TID_0_1175",
    "x": 116.42269897460938,
    "y": 9.803230285644531,
    "w": 55.055572509765625,
    "h": 26,
    "a": "LEFT",
    "v": "TOP",
    "s": 37.56999969482422,
    "lh": 9.833293914794922,
    "ls": 0,
    "ps": 0,
    "pt": 0,
    "ff": "Pramukh Rounded Variable",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 5,
        "ff": "Pramukh Rounded Variable",
        "fs": "Bold",
        "s": 37.56999969482422,
        "lh": 9.833293914794922,
        "ls": 0
      }
    ],
    "chars": "Déčko"
  },
  {
    "k": "f0_TID_0_1176",
    "x": 181.478271484375,
    "y": 7.2012457847595215,
    "w": 70.64910888671875,
    "h": 31.203968048095703,
    "a": "LEFT",
    "v": "TOP",
    "s": 17.326465606689453,
    "lh": 14.207701673556812,
    "ls": 0,
    "ps": 0,
    "pt": 0,
    "ff": "Pramukh Rounded Variable",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 27,
        "ff": "Pramukh Rounded Variable",
        "fs": "Bold",
        "s": 17.326465606689453,
        "lh": 14.207701673556812,
        "ls": 0
      }
    ],
    "chars": "4 000 I.U.\u2028Vitamín D3 forte"
  },
  {
    "k": "f0_Kotvičník Zemný",
    "x": 117.62313079833984,
    "y": 41.52593994140625,
    "w": 45,
    "h": 7,
    "a": "JUSTIFIED",
    "v": "TOP",
    "s": 6.481261253356934,
    "lh": 7.453450286835164,
    "ls": 0,
    "ps": 0,
    "pt": 1,
    "ff": "Reddit Sans Condensed",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 15,
        "ff": "Reddit Sans Condensed",
        "fs": "Bold",
        "s": 6.481261253356934,
        "lh": 7.453450286835164,
        "ls": 0
      }
    ],
    "chars": "Kotvičník Zemný"
  },
  {
    "k": "f0_TID_I0_1179_35_63655_3_3520",
    "x": 128.40386962890625,
    "y": 111.45223999023438,
    "w": 22.305665969848633,
    "h": 6,
    "a": "JUSTIFIED",
    "v": "TOP",
    "s": 6.848863124847412,
    "lh": 5.821533819409922,
    "ls": 0,
    "ps": 0,
    "pt": 1,
    "ff": "Pramukh Rounded Variable",
    "fs": "Semibold",
    "segments": [
      {
        "start": 0,
        "end": 13,
        "ff": "Pramukh Rounded Variable",
        "fs": "Semibold",
        "s": 6.848863124847412,
        "lh": 5.821533819409922,
        "ls": 0
      }
    ],
    "chars": "Vyrobené v EÚ"
  },
  {
    "k": "f0_Lactose free",
    "x": 125.72795867919922,
    "y": 107.8632583618164,
    "w": 27,
    "h": 11,
    "a": "LEFT",
    "v": "TOP",
    "s": 8.732733726501465,
    "lh": 0,
    "ls": 0,
    "ps": 0,
    "pt": 1,
    "ff": "Pramukh Rounded Variable",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 12,
        "ff": "Pramukh Rounded Variable",
        "fs": "Bold",
        "s": 8.732733726501465,
        "lh": -1,
        "ls": 0
      }
    ],
    "chars": "Lactose free"
  },
  {
    "k": "f0_Vegan",
    "x": 163.84890747070312,
    "y": 107.8632583618164,
    "w": 13,
    "h": 11,
    "a": "LEFT",
    "v": "TOP",
    "s": 8.732733726501465,
    "lh": 0,
    "ls": 0,
    "ps": 0,
    "pt": 1,
    "ff": "Pramukh Rounded Variable",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 5,
        "ff": "Pramukh Rounded Variable",
        "fs": "Bold",
        "s": 8.732733726501465,
        "lh": -1,
        "ls": 0
      }
    ],
    "chars": "Vegan"
  },
  {
    "k": "f0_Gluten free",
    "x": 164.2452392578125,
    "y": 107.8632583618164,
    "w": 24,
    "h": 11,
    "a": "LEFT",
    "v": "TOP",
    "s": 8.732733726501465,
    "lh": 0,
    "ls": 0,
    "ps": 0,
    "pt": 1,
    "ff": "Pramukh Rounded Variable",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 11,
        "ff": "Pramukh Rounded Variable",
        "fs": "Bold",
        "s": 8.732733726501465,
        "lh": -1,
        "ls": 0
      }
    ],
    "chars": "Gluten free"
  },
  {
    "k": "f0_TID_I0_1179_35_63662",
    "x": 225.76669311523438,
    "y": 98.57888793945312,
    "w": 23,
    "h": 9,
    "a": "LEFT",
    "v": "TOP",
    "s": 6.997346878051758,
    "lh": 0,
    "ls": 0,
    "ps": 0,
    "pt": 1,
    "ff": "Pramukh Rounded Variable",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 11,
        "ff": "Pramukh Rounded Variable",
        "fs": "Bold",
        "s": 6.997346878051758,
        "lh": -1,
        "ls": 0
      }
    ],
    "chars": "+20 zadarmo"
  },
  {
    "k": "f0_TID_I0_1179_35_63664",
    "x": 222.81890869140625,
    "y": 107.87052154541016,
    "w": 23,
    "h": 11,
    "a": "LEFT",
    "v": "TOP",
    "s": 8.91247844696045,
    "lh": 0,
    "ls": 0,
    "ps": 0,
    "pt": 1,
    "ff": "Pramukh Rounded Variable",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 10,
        "ff": "Pramukh Rounded Variable",
        "fs": "Bold",
        "s": 8.91247844696045,
        "lh": -1,
        "ls": 0
      }
    ],
    "chars": "100 kapsúl"
  },
  {
    "k": "f0_TID_I0_1180_35_62397",
    "x": 261.7292175292969,
    "y": 7.2014007568359375,
    "w": 99.0173568725586,
    "h": 7,
    "a": "JUSTIFIED",
    "v": "TOP",
    "s": 10.32200813293457,
    "lh": 13.934711225557521,
    "ls": 0,
    "ps": 0,
    "pt": 1,
    "ff": "Pramukh Rounded Variable",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 21,
        "ff": "Pramukh Rounded Variable",
        "fs": "Bold",
        "s": 10.32200813293457,
        "lh": 13.934711225557521,
        "ls": 0
      }
    ],
    "chars": "Zloženie na 1 kapsulu"
  },
  {
    "k": "f0_TID_I0_1180_35_62399",
    "x": 261.7292175292969,
    "y": 16.841915130615234,
    "w": 102.01985168457031,
    "h": 24,
    "a": "JUSTIFIED",
    "v": "TOP",
    "s": 5.040981769561768,
    "lh": 5.797128914809662,
    "ls": 0,
    "ps": 0,
    "pt": 0,
    "ff": "Reddit Sans Condensed",
    "fs": "Regular",
    "segments": [
      {
        "start": 0,
        "end": 156,
        "ff": "Reddit Sans Condensed",
        "fs": "Regular",
        "s": 5.040981769561768,
        "lh": 5.797128914809662,
        "ls": 0
      }
    ],
    "chars": "slnečnicový olej, glycerín, voda, obalová látka - želatína, vitamín D3 (cholekalciferol) 4000 I.U. (100 µg, 2000 % RVH). *RVH - referenčná výživová hodnota."
  },
  {
    "k": "f0_Hmotnosť 1 tablety_",
    "x": 261.7292175292969,
    "y": 60.05032730102539,
    "w": 43,
    "h": 6,
    "a": "LEFT",
    "v": "TOP",
    "s": 5.161004066467285,
    "lh": 5.935154553389452,
    "ls": 0,
    "ps": 0,
    "pt": 1,
    "ff": "Reddit Sans Condensed",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 19,
        "ff": "Reddit Sans Condensed",
        "fs": "Bold",
        "s": 5.161004066467285,
        "lh": 5.935154553389452,
        "ls": 0
      }
    ],
    "chars": "Hmotnosť 1 tablety:"
  },
  {
    "k": "f0_750 mg (± 5 %).",
    "x": 307.81817626953125,
    "y": 60.05032730102539,
    "w": 56.619384765625,
    "h": 6,
    "a": "LEFT",
    "v": "TOP",
    "s": 5.161004066467285,
    "lh": 5.935154553389452,
    "ls": 0,
    "ps": 0,
    "pt": 1,
    "ff": "Reddit Sans Condensed",
    "fs": "Regular",
    "segments": [
      {
        "start": 0,
        "end": 7,
        "ff": "Reddit Sans Condensed",
        "fs": "Regular",
        "s": 5.161004066467285,
        "lh": 5.935154553389452,
        "ls": 0
      }
    ],
    "chars": "700 mg."
  },
  {
    "k": "f0_TID_I0_1180_35_62441",
    "x": 261.7292175292969,
    "y": 42.04214859008789,
    "w": 45,
    "h": 6,
    "a": "LEFT",
    "v": "TOP",
    "s": 5.281027793884277,
    "lh": 6.073181837057405,
    "ls": 0,
    "ps": 0,
    "pt": 1,
    "ff": "Reddit Sans Condensed",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 19,
        "ff": "Reddit Sans Condensed",
        "fs": "Bold",
        "s": 5.281027793884277,
        "lh": 6.073181837057405,
        "ls": 0
      },
      {
        "start": 19,
        "end": 20,
        "ff": "Reddit Sans Condensed",
        "fs": "Regular",
        "s": 5.281027793884277,
        "lh": 6.073181837057405,
        "ls": 0
      }
    ],
    "chars": "Hmotnosť 1 kapsuly: "
  },
  {
    "k": "f0_TID_I0_1180_35_63576",
    "x": 309.12969970703125,
    "y": 42.04214859008789,
    "w": 54.619384765625,
    "h": 6,
    "a": "LEFT",
    "v": "TOP",
    "s": 5.281027793884277,
    "lh": 6.073181837057405,
    "ls": 0,
    "ps": 0,
    "pt": 1,
    "ff": "Reddit Sans Condensed",
    "fs": "Regular",
    "segments": [
      {
        "start": 0,
        "end": 18,
        "ff": "Reddit Sans Condensed",
        "fs": "Regular",
        "s": 5.281027793884277,
        "lh": 6.073181837057405,
        "ls": 0
      }
    ],
    "chars": "310 mg (+/- 10 %)."
  },
  {
    "k": "f0_TID_I0_1180_35_62401",
    "x": 261.7292175292969,
    "y": 49.24238204956055,
    "w": 40,
    "h": 6,
    "a": "LEFT",
    "v": "TOP",
    "s": 5.281027793884277,
    "lh": 6.073181837057405,
    "ls": 0,
    "ps": 0,
    "pt": 1,
    "ff": "Reddit Sans Condensed",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 16,
        "ff": "Reddit Sans Condensed",
        "fs": "Bold",
        "s": 5.281027793884277,
        "lh": 6.073181837057405,
        "ls": 0
      }
    ],
    "chars": "Hmotnosť obsahu:"
  },
  {
    "k": "f0_TID_I0_1180_35_63581",
    "x": 304.12969970703125,
    "y": 49.24238204956055,
    "w": 59.619384765625,
    "h": 6,
    "a": "LEFT",
    "v": "TOP",
    "s": 5.281027793884277,
    "lh": 6.073181837057405,
    "ls": 0,
    "ps": 0,
    "pt": 1,
    "ff": "Reddit Sans Condensed",
    "fs": "Regular",
    "segments": [
      {
        "start": 0,
        "end": 18,
        "ff": "Reddit Sans Condensed",
        "fs": "Regular",
        "s": 5.281027793884277,
        "lh": 6.073181837057405,
        "ls": 0
      }
    ],
    "chars": "37,2 g (+/- 10 %)."
  },
  {
    "k": "f0_TID_I0_1180_35_62402",
    "x": 261.7292175292969,
    "y": 56.4426155090332,
    "w": 102.01985168457031,
    "h": 12,
    "a": "JUSTIFIED",
    "v": "TOP",
    "s": 5.161004066467285,
    "lh": 5.935154553389452,
    "ls": 0,
    "ps": 0,
    "pt": 0,
    "ff": "Reddit Sans Condensed",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 11,
        "ff": "Reddit Sans Condensed",
        "fs": "Bold",
        "s": 5.161004066467285,
        "lh": 5.935154553389452,
        "ls": 0
      },
      {
        "start": 11,
        "end": 89,
        "ff": "Reddit Sans Condensed",
        "fs": "Regular",
        "s": 5.161004066467285,
        "lh": 5.935154553389452,
        "ls": 0
      }
    ],
    "chars": "Dávkovanie: 1 kapsula denne, alebo každý druhý deň, zapiť dostatočným množstvom tekutiny."
  },
  {
    "k": "f0_TID_I0_1180_35_66207",
    "x": 261.7292175292969,
    "y": 69.64285278320312,
    "w": 102.01985168457031,
    "h": 6,
    "a": "JUSTIFIED",
    "v": "TOP",
    "s": 5.161004066467285,
    "lh": 5.935154553389452,
    "ls": 0,
    "ps": 0,
    "pt": 1,
    "ff": "Reddit Sans Condensed",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 22,
        "ff": "Reddit Sans Condensed",
        "fs": "Bold",
        "s": 5.161004066467285,
        "lh": 5.935154553389452,
        "ls": 0
      },
      {
        "start": 22,
        "end": 36,
        "ff": "Reddit Sans Condensed",
        "fs": "Regular",
        "s": 5.161004066467285,
        "lh": 5.935154553389452,
        "ls": 0
      }
    ],
    "chars": "Minimálna trvanlivosť: viď na obale."
  },
  {
    "k": "f0_Upozornenie_ Minimálna trvanlivosť_ viď na obale. Výživový doplnok sa nesmie používať ako náhrada rozmanitej stravy. Skladujte v suchu pri teplote do 25 °C, mimo dosahu malých detí. Ustanovená odporúčaná denná dávka sa nesmie presiahnúť. Nevhodné pre deti do 3 rokov. Upozornenie_ odlišnosť farby a chute tabliet/kapsúl nie je na závadu výživového doplnku. Nie sú použité žiadne farbivá ani dochucovadlá.",
    "x": 261.7292175292969,
    "y": 102.05850219726562,
    "w": 102.01985168457031,
    "h": 48,
    "a": "JUSTIFIED",
    "v": "TOP",
    "s": 5.161004066467285,
    "lh": 5.935154553389452,
    "ls": 0,
    "ps": 0,
    "pt": 0,
    "ff": "Reddit Sans Condensed",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 13,
        "ff": "Reddit Sans Condensed",
        "fs": "Bold",
        "s": 5.161004066467285,
        "lh": 5.935154553389452,
        "ls": 0
      },
      {
        "start": 13,
        "end": 347,
        "ff": "Reddit Sans Condensed",
        "fs": "Regular",
        "s": 5.161004066467285,
        "lh": 5.935154553389452,
        "ls": 0
      }
    ],
    "chars": "Upozornenie: Nevhodné pre deti, tehotné\u2028a dojčiace ženy. Výživový doplnok sa nesmie používať ako náhrada rozmanitej stravy. Skladujte v suchu pri teplote do 25 °C, mimo dosahu malých detí. Ustanovená odporúčaná denná dávka sa nesmie presiahnúť. Skladujte na suchom\u2028a chladnom mieste, v dobre uzavretom obale. Chráňte pred priamym slnečným svetlom."
  },
  {
    "k": "f0_TID_I0_1180_35_62404",
    "x": 261.7292175292969,
    "y": 95.37860107421875,
    "w": 99.0173568725586,
    "h": 25,
    "a": "LEFT",
    "v": "TOP",
    "s": 3.840747356414795,
    "lh": 4.992971380198128,
    "ls": 0,
    "ps": 0,
    "pt": 0,
    "ff": "Reddit Sans Condensed",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 14,
        "ff": "Reddit Sans Condensed",
        "fs": "Bold",
        "s": 3.840747356414795,
        "lh": 4.992971380198128,
        "ls": 0
      },
      {
        "start": 14,
        "end": 83,
        "ff": "Reddit Sans Condensed",
        "fs": "Medium",
        "s": 3.840747356414795,
        "lh": 4.992971380198128,
        "ls": 0
      }
    ],
    "chars": "Vyrobené v SR.\u2028Distribútor pre SR: \nEDENPharma s.r.o.\u2028M. Galandu 10 \n036 01, Martin"
  },
  {
    "k": "f0_Vyrobené v ČR.\u2028Distribútor pre SR_ EDENPharma s.r.o.\u2028M. Galandu 10 036 01 Martin",
    "x": 261.7292175292969,
    "y": 186.27627563476562,
    "w": 99.0173568725586,
    "h": 25,
    "a": "LEFT",
    "v": "TOP",
    "s": 3.840747356414795,
    "lh": 4.992971380198128,
    "ls": 0,
    "ps": 0,
    "pt": 0,
    "ff": "Reddit Sans Condensed",
    "fs": "Bold",
    "segments": [
      {
        "start": 0,
        "end": 14,
        "ff": "Reddit Sans Condensed",
        "fs": "Bold",
        "s": 3.840747356414795,
        "lh": 4.992971380198128,
        "ls": 0
      },
      {
        "start": 14,
        "end": 82,
        "ff": "Reddit Sans Condensed",
        "fs": "Medium",
        "s": 3.840747356414795,
        "lh": 4.992971380198128,
        "ls": 0
      }
    ],
    "chars": "Vyrobené v ČR.\u2028Distribútor pre SR: \nEDENPharma s.r.o.\u2028M. Galandu 10 \n036 01 Martin"
  }
];
var BAKED_FIGMA_SCALE = 1;

var _logLines = [];
function logMsg(msg) { _logLines.push(msg); }

function main() {
    // Basic setup and config defaults
    var doc = null;
    var docValid = false;
    var allGroups = [];
    
    logMsg("Script started.");

    // Simple bounds check for valid config block
    var hasConfig = false;
    var configNode = null;
    try {
        if (app.documents.length === 0) {
            alert("No active document found.\n\nPlease drag the exported SVG file into Illustrator to open it, then run this script.");
            return;
        }
        
        doc = app.activeDocument;
        for (var i = 0; i < doc.pageItems.length; i++) {
            if (doc.pageItems[i].typename === "GroupItem") {
                allGroups.push(doc.pageItems[i]);
            }
        }
    } catch(e) {
        logMsg("Error initializing document: " + e.message);
    }

    // ─── STEP 1: Detect CMYK Config via Filename ───
    // Color mode encoded in filename (_CMYK / _RGB suffix). Conversion deferred to
    // end of script so a menu-command failure can't corrupt earlier processing state.
    var docName = ""; try { docName = doc.name || ""; } catch(e) {}
    var isCmyk = docName.toUpperCase().indexOf("CMYK") !== -1;
    var isOutlineStrokes = docName.toUpperCase().indexOf("_OL") !== -1;

    // Strip any legacy config marker groups (from older exports) as a safety net
    removeConfigMarkers(doc);

    // ─── STEP 2: Create Artboards & Sort Layers ───
    var frameGroups = [];
    // centerArtwork(doc.layers[0]); // REMOVED: Artboards are centered natively in SVG. Invoking translate() corrupts SVG Clipping Masks and causes severe distortion.
    
    // First pass: look for groups with FRAME__ prefix (new export format)
    var hasPrefixedFrames = false;
    for (var i = 0; i < doc.layers[0].pageItems.length; i++) {
        var item = doc.layers[0].pageItems[i];
        if (item.typename === "GroupItem" && item.name.indexOf("FRAME__") === 0) {
            hasPrefixedFrames = true;
            break;
        }
    }

    // Build frame list — use prefix detection if available, else fall back to ALL GroupItems
    for (var i = 0; i < doc.layers[0].pageItems.length; i++) {
        var item = doc.layers[0].pageItems[i];
        // Skip config marker groups
        if (item.name && item.name.indexOf("__CONFIG_") === 0) continue;
        
        var isFrame = hasPrefixedFrames
            ? (item.typename === "GroupItem" && item.name.indexOf("FRAME__") === 0)
            : (item.typename === "GroupItem");

        if (isFrame) {
            var rawName = item.name.replace(/^FRAME__/, "").replace(/__SYMBOL__$/, "");
            var frameData = { item: item, width: 0, height: 0, x: 0, y: 0, found: false, name: rawName };
            
            if (item.pageItems.length > 0) {
                var clipGroup = item.pageItems[0];
                if (clipGroup.typename === "GroupItem" && clipGroup.pageItems.length > 0) {
                    var clipPathItem = clipGroup.pageItems[clipGroup.pageItems.length - 1];
                    if (clipPathItem.typename === "PathItem") {
                        var bounds = clipPathItem.geometricBounds;
                        frameData.x = bounds[0]; frameData.y = bounds[3];
                        frameData.width = bounds[2] - bounds[0]; frameData.height = bounds[1] - bounds[3];
                        frameData.found = true;
                    }
                }
            }
            if (!frameData.found) {
                var bounds = item.geometricBounds;
                frameData.width = bounds[2] - bounds[0]; frameData.height = bounds[1] - bounds[3];
                frameData.x = bounds[0]; frameData.y = bounds[3];
            }
            // Only add frames with real dimensions
            if (frameData.width > 0 && frameData.height > 0) {
                frameGroups.push(frameData);
            }
        }
    }

    if (frameGroups.length === 0) return alert("No Figma frames detected.\n\nMake sure you're using the SVG exported from the Figma plugin.");

    frameGroups.sort(function (a, b) {
        var yDiff = Math.abs(a.y - b.y);
        if (yDiff > 100) return b.y - a.y;
        return a.x - b.x;
    });

    var firstFrame = frameGroups[0];
    
    // Illustrator canvas limit is ±16383pt — clamp artboard rects to prevent 'AOoC' Error 1200
    var CANVAS_MAX = 16383;
    function clampRect(left, top, right, bottom) {
        return [
            Math.max(-CANVAS_MAX, Math.min(CANVAS_MAX, left)),
            Math.max(-CANVAS_MAX, Math.min(CANVAS_MAX, top)),
            Math.max(-CANVAS_MAX, Math.min(CANVAS_MAX, right)),
            Math.max(-CANVAS_MAX, Math.min(CANVAS_MAX, bottom))
        ];
    }
    
    try {
        doc.artboards[0].artboardRect = clampRect(firstFrame.x, firstFrame.y + firstFrame.height, firstFrame.x + firstFrame.width, firstFrame.y);
    } catch(e) {
        // Fallback: reset artboard to a safe default size at origin
        doc.artboards[0].artboardRect = clampRect(0, firstFrame.height, firstFrame.width, 0);
    }
    doc.artboards[0].name = firstFrame.name;
    
    // Distribute into dedicated Layers intelligently
    var bgLayer = doc.layers[0];
    bgLayer.name = firstFrame.name + " Content";
    firstFrame.item.move(bgLayer, ElementPlacement.PLACEATEND);
    try { firstFrame.item.name = firstFrame.name; } catch(e) {} // strip FRAME__ prefix

    for (var i = 1; i < frameGroups.length; i++) {
        var frame = frameGroups[i];
        try {
            doc.artboards.add(clampRect(frame.x, frame.y + frame.height, frame.x + frame.width, frame.y));
        } catch(e) {
            // If artboard creation fails, try at origin offset
            try { doc.artboards.add(clampRect(0, (i + 1) * frame.height, frame.width, i * frame.height)); } catch(e2) {}
        }
        try { doc.artboards[i].name = frame.name; } catch(e) {}

        var newLayer = doc.layers.add();
        newLayer.name = frame.name + " Content";
        frame.item.move(newLayer, ElementPlacement.PLACEATEND);
        try { frame.item.name = frame.name; } catch(e) {} // strip FRAME__ prefix
    }
    app.redraw();

    // ─── STEP 3: Merge Text Frames ───
    mergeTextFrames(doc);
    
    // ─── STEP 4: Reconstruction ───
    cleanupUnwantedSwatches(doc);
    applyNamedStylesToAll(doc);
    convertFigmaSymbols(doc);

    // ─── STEP 4b: Outline Strokes ───
    // Handled natively in Figma before export via outlineStroke() API

    // ─── STEP 4c: Variable Font Replacement Pass ───
    // Variable fonts are imported as Arial placeholder to avoid Illustrator's broken
    // SVG variable font axis binding. Now replace Arial with the correct variable font.
    var varFontFixed = 0;
    var varFontDebug = "";
    try {
        // Build a lookup of metadata entries that have variable fonts
        var varFontMetas = [];
        for (var vfi = 0; vfi < BAKED_FIGMA_META.length; vfi++) {
            var vfm = BAKED_FIGMA_META[vfi];
            if (vfm.ff && vfm.fs) {
                varFontMetas.push(vfm);
            }
        }
        varFontDebug += "VarFont metas: " + varFontMetas.length;
        
        if (varFontMetas.length > 0) {
            // Collect ALL text frames from entire document tree
            var allItems3 = [];
            collectAllItems(doc, allItems3);
            var allTextFrames = [];
            for (var vfa = 0; vfa < allItems3.length; vfa++) {
                if (allItems3[vfa].typename === "TextFrame") {
                    allTextFrames.push(allItems3[vfa]);
                }
            }
            varFontDebug += ", TextFrames: " + allTextFrames.length;
            
            var arialCount = 0;
            for (var vtf = 0; vtf < allTextFrames.length; vtf++) {
                try {
                    var tf2 = allTextFrames[vtf];
                    if (!tf2 || !tf2.textRange || tf2.textRange.characters.length === 0) continue;
                    
                    // Check current font of this text frame
                    var curFontName = "";
                    try { curFontName = tf2.textRange.characterAttributes.textFont.name || ""; } catch(e) {}
                    
                    // Target any text frame using Arial (our placeholder for variable fonts)
                    if (curFontName.toLowerCase().indexOf("arial") === -1) continue;
                    arialCount++;
                    
                    // Try findMeta first
                    var tfName2 = ""; try { tfName2 = tf2.name || ""; } catch(e) {}
                    var varMeta = findMeta(tfName2, "");
                    if (!varMeta) {
                        var p2 = tf2.parent, d2 = 0;
                        while (p2 && d2 < 12) {
                            try {
                                var pn2 = p2.name || "";
                                varMeta = findMeta(pn2, "");
                                if (varMeta) break;
                                p2 = p2.parent;
                            } catch(e) { break; }
                            d2++;
                        }
                    }
                    
                    // If findMeta failed, try position-based matching
                    if (!varMeta) {
                        var tfBounds = tf2.geometricBounds; // [left, top, right, bottom]
                        var tfLeft = tfBounds[0];
                        var tfTop = tfBounds[1];
                        var bestDist = 999999;
                        for (var vmi = 0; vmi < varFontMetas.length; vmi++) {
                            var vm = varFontMetas[vmi];
                            var mx = vm.x * GLOBAL_FIGMA_SCALE;
                            var my = vm.y * GLOBAL_FIGMA_SCALE;
                            var dist = Math.abs(tfLeft - mx) + Math.abs(tfTop + my); // top is positive in AI
                            if (dist < bestDist) {
                                bestDist = dist;
                                varMeta = vm;
                            }
                        }
                    }
                    
                    // Still no match? Use the first variable font metadata as fallback
                    if (!varMeta && varFontMetas.length > 0) {
                        varMeta = varFontMetas[0];
                    }
                    
                    if (varMeta && varMeta.ff && varMeta.fs) {
                        var targetVarFont = getExactFont(varMeta.ff, varMeta.fs);
                        if (targetVarFont) {
                            // Apply to each character individually
                            for (var chi = 0; chi < tf2.textRange.characters.length; chi++) {
                                try {
                                    tf2.textRange.characters[chi].characterAttributes.textFont = targetVarFont;
                                } catch(e) {}
                            }
                            varFontFixed++;
                        }
                    }
                } catch(e) {}
            }
            varFontDebug += ", Arial: " + arialCount;
        }
    } catch(e) { varFontDebug += " ERR:" + e; }

    // ─── STEP 5: Convert Document to CMYK (deferred so earlier failures don't cascade) ───
    var cmykError = "";
    var docValid = false;
    try { docValid = (app.documents.length > 0 && doc && doc.documentColorSpace !== null); } catch(e) {}

    if (isCmyk && docValid && doc.documentColorSpace !== DocumentColorSpace.CMYK) {
        try {
            app.activeDocument = doc;
            app.executeMenuCommand('doc-color-cmyk');
        } catch(e) { cmykError = String(e); }
        // Re-acquire doc reference only if documents still exist
        docValid = false;
        try { if (app.documents.length > 0) { doc = app.activeDocument; docValid = true; } } catch(e) {}
    }

    var modeStr = "?";
    var styleCount = 0;
    if (docValid) {
        try { modeStr = (doc.documentColorSpace === DocumentColorSpace.CMYK) ? "CMYK" : "RGB"; } catch(e) {}
        try { styleCount = doc.characterStyles.length; } catch(e) {}
    }

    // ─── STEP 6: ME Composer Instruction ───
    // Select all complex-script text frames and instruct the user.
    var hasMEFrames = selectMEComposerFrames();
    var meCount = _meComposerFrames.length;

    var summaryMsg = "Done!\n\nArtboards: " + frameGroups.length +
          "\nCMYK detected: " + (isCmyk ? "YES" : "NO") +
          "\nDoc color mode: " + modeStr +
          "\nCharacter styles: " + styleCount +
          "\nSpot swatches: " + (function(){try{if(docValid)return doc.spots.length; return "?";}catch(e){return "?";}})()+
          "\nVariable font fixes: " + varFontFixed +
          (cmykError ? "\nCMYK conv error: " + cmykError : "");

    if (hasMEFrames) {
        summaryMsg += "\n\n── ACTION REQUIRED ──" +
            "\n" + meCount + " text frame(s) with Bangla/Arabic/Indic script detected." +
            "\nThey have been PRE-SELECTED for you." +
            "\n\nPlease follow these steps to fix rendering:" +
            "\n  1. Go to the Paragraph panel" +
            "\n  2. Click the Hamburger menu (top-right)" +
            "\n  3. Select \"Middle Eastern & South Asian Every-line Composer\"" +
            "\n\n(This is an Adobe API limitation \u2014 the composer" +
            "\n cannot be set automatically via scripting.)";
    }

    alert(summaryMsg);
}

function detectColorModeConfig(container, mode) {
    var marker = "__CONFIG_COLOR_MODE_" + mode + "__";
    if (container.typename === "Document") {
        for (var l = 0; l < container.layers.length; l++) {
            if (detectColorModeConfig(container.layers[l], mode)) return true;
        }
        return false;
    }
    try {
        for (var i = 0; i < container.pageItems.length; i++) {
            var item = container.pageItems[i];
            try { if ((item.name || "") === marker) return true; } catch(e) {}
            if (item.typename === "GroupItem") {
                if (detectColorModeConfig(item, mode)) return true;
            }
        }
    } catch(e) {}
    return false;
}

function removeConfigMarkers(container) {
    if (container.typename === "Document") {
        for (var l = 0; l < container.layers.length; l++) removeConfigMarkers(container.layers[l]);
        return;
    }
    try {
        for (var i = container.pageItems.length - 1; i >= 0; i--) {
            var item = container.pageItems[i];
            var nm = ""; try { nm = item.name || ""; } catch(e) {}
            if (nm.indexOf("__CONFIG_COLOR_MODE_") !== -1) {
                try { item.remove(); } catch(e) {}
                continue;
            }
            if (item.typename === "GroupItem") removeConfigMarkers(item);
        }
    } catch(e) {}
}

// ─── FIGMA METADATA EXTRACTOR ───
var FIGMA_META_MAP = {};
var GLOBAL_FIGMA_SCALE = 1;

function extractFigmaMeta(doc) {
    // Metadata is now baked directly into the JSX as BAKED_FIGMA_META
    // No need to scan text frames — Illustrator strips display:none SVG elements
    try {
        if (typeof BAKED_FIGMA_META !== 'undefined' && BAKED_FIGMA_META.length > 0) {
            logMsg("BAKED_FIGMA_META has " + BAKED_FIGMA_META.length + " entries");
            for (var j = 0; j < BAKED_FIGMA_META.length; j++) {
                var d = BAKED_FIGMA_META[j];
                var key = d.k || d.n || "";
                if (key) {
                    FIGMA_META_MAP[key] = d;
                    logMsg("  META[" + key + "] = s:" + d.s + " lh:" + d.lh + " a:" + d.a + " pt:" + d.pt + " ff:" + d.ff + " fs:" + d.fs + " ps:" + d.ps);
                }
            }
        } else {
            logMsg("WARNING: BAKED_FIGMA_META is empty or undefined!");
        }
    } catch(e) { logMsg("ERROR extracting meta: " + e.message); }

    try {
        if (typeof BAKED_FIGMA_SCALE !== 'undefined') {
            GLOBAL_FIGMA_SCALE = BAKED_FIGMA_SCALE || 1;
            logMsg("GLOBAL_FIGMA_SCALE = " + GLOBAL_FIGMA_SCALE);
        }
    } catch(e) {}
}

function mergeTextFrames(doc) {
    app.coordinateSystem = CoordinateSystem.ARTBOARDCOORDINATESYSTEM;
    extractFigmaMeta(doc);
    var allGroups = [];
    collectGroups(doc, allGroups);
    for (var i = allGroups.length - 1; i >= 0; i--) processGroup(allGroups[i], doc);
    
    // SECOND PASS: Force-apply alignment to ALL text frames matching metadata.
    logMsg("\n=== SECOND PASS: Apply styles to ALL text frames ===");
    var allTFs = [];
    function collectAllTFs(cont) {
        for (var i = 0; i < cont.textFrames.length; i++) allTFs.push(cont.textFrames[i]);
        for (var j = 0; j < cont.groupItems.length; j++) collectAllTFs(cont.groupItems[j]);
    }
    
    try {
        for (var li = 0; li < doc.layers.length; li++) collectAllTFs(doc.layers[li]);
        logMsg("Total text frames found: " + allTFs.length);
        
        for (var ti = 0; ti < allTFs.length; ti++) {
            var tf = allTFs[ti];
            if (!isValid(tf)) continue;
            var parentName = "";
            try { parentName = tf.parent.name || ""; } catch(e) {}
            var meta = findMeta(tf.name || "", parentName);
            
            var curSize = 0;
            try { curSize = tf.textRange.characterAttributes.size; } catch(e) {}
            logMsg("  TF[" + ti + "]: name='" + (tf.name || "") + "' parent='" + parentName + "' kind=" + tf.kind + " curSize=" + curSize + " meta=" + (meta ? meta.k + " s:" + meta.s : "NULL") + " contents='" + tf.contents.substring(0, 40) + "'");
            
            if (meta) {
                applyParagraphJustification(tf, meta);
            }
            applyComposer(tf, meta);
        }
    } catch(e) { logMsg("SECOND PASS ERROR: " + e.message); }
}

function convertFigmaSymbols(doc) {
    var allGroups = [];
    collectGroups(doc, allGroups);
    var symbolMap = {}; 
    for(var i=allGroups.length-1; i>=0; i--) {
        var g = allGroups[i];
        if (g.name && g.name.indexOf("__SYMBOL__") !== -1) {
            var sname = g.name.replace("__SYMBOL__", "");
            try {
                if (!symbolMap[sname]) {
                    var newSym = doc.symbols.add(g);
                    newSym.name = sname;
                    symbolMap[sname] = newSym;
                    var instance = doc.symbolItems.add(newSym);
                    instance.position = [g.left, g.top];
                    instance.move(g.parent, ElementPlacement.PLACEBEFORE);
                    g.remove();
                } else {
                    var instance = doc.symbolItems.add(symbolMap[sname]);
                    instance.position = [g.left, g.top];
                    instance.move(g.parent, ElementPlacement.PLACEBEFORE);
                    g.remove();
                }
            } catch(e) {}
        }
    }
}

// ─── UTILITIES & LOGIC ───

function isValid(item) {
    try { var t = item.typename; return true; } catch (e) { return false; }
}

function collectGroups(container, result) {
    try {
        for (var i = 0; i < container.pageItems.length; i++) {
            var item = container.pageItems[i];
            if (!isValid(item)) continue;
            if (item.typename === "GroupItem") { result.push(item); collectGroups(item, result); }
        }
    } catch(e) {}
    try {
        if (container.typename === "Document") {
            for(var l=0; l < container.layers.length; l++){
                collectGroups(container.layers[l], result);
            }
        }
    } catch(e) {}
}

// getAlignFromName and fitAreaTextToAlignment have been removed and replaced by FIGMA_META_MAP driven assignment.

function unescapeAIName(name) {
    if (!name) return "";
    // First unescape Illustrator's XML encoding (_x5F_ = _, _x3B_ = ;, etc)
    var s = name.replace(/_x5F_/g, "_").replace(/_x3B_/g, "_").replace(/_x(?:[0-9A-Fa-f]{2})_/g, "_");
    // Then normalize literal semicolons, colons, and SPACES to underscore.
    // (Illustrator often converts underscores to spaces when wrapping <text id> elements into groups)
    s = s.replace(/[:; ]/g, "_");
    return s;
}

function findMeta(tfName, groupName) {
    var nm = unescapeAIName(tfName);
    var groupNm = unescapeAIName(groupName);
    for (var key in FIGMA_META_MAP) {
        var boundaryKey = key + "__";
        var bracketKey = "[" + key + "]";
        if ((nm && (nm === key || nm.indexOf(boundaryKey) > -1 || nm.indexOf(bracketKey) > -1)) || 
            (groupNm && (groupNm === key || groupNm.indexOf(boundaryKey) > -1))) {
            return FIGMA_META_MAP[key];
        }
    }
    logMsg("  findMeta MISS: tfName='" + tfName + "' unescaped='" + nm + "' groupName='" + groupName + "' unescaped='" + groupNm + "'");
    return null;
}

function hasTidAncestor(item) {
    var p = null;
    try { p = item.parent; } catch(e) { return false; }
    while (p && p.typename !== "Layer" && p.typename !== "Document") {
        var nm = ""; try { nm = unescapeAIName(p.name || ""); } catch(e) {}
        if (nm.indexOf("_TID_") !== -1 || nm.indexOf("TID_") === 0) return true;
        try { p = p.parent; } catch(e) { break; }
    }
    return false;
}

function processGroup(group, doc) {
    if (!isValid(group)) return;
    
    var tfMetaBase = findMeta("", group.name || "");
    if (!tfMetaBase && hasTidAncestor(group)) {
        // Skip processing this group. It is an artificial sub-group created by Illustrator 
        // inside a Figma text node group. Let the parent TID group handle its contents.
        logMsg("Processing Group: " + (group.name || "unnamed") + " - SKIPPED (Inner artifact of TID group)");
        return;
    }
    
    var items = [];
    for (var i = 0; i < group.pageItems.length; i++) {
        if (isValid(group.pageItems[i])) items.push(group.pageItems[i]);
    }

    logMsg("Processing Group: " + (group.name || "unnamed") + " | Items: " + items.length);

    // Group frames by their Figma metadata ID so fragments of the same text are merged
    var frames = [];
    collectTextFrames(group, frames);
    
    var framesByMeta = {};
    for (var fi = 0; fi < frames.length; fi++) {
        var tf = frames[fi];
        if (tf.kind === TextType.AREATEXT) continue;
        
        // Find meta for this individual frame.
        // We use tfMetaBase (from group name) as a fallback since tf.name might be stripped.
        var tfMeta = findMeta(tf.name || "", group.name || "");
        var k = (tfMeta && tfMeta.k) ? tfMeta.k : ("unknown_" + fi);
        logMsg("  TextFrame " + fi + ": ID=" + k + " | Contents=" + tf.contents.substring(0, 30));
        
        if (tfMeta && tfMeta.k) {
            if (!framesByMeta[k]) framesByMeta[k] = { meta: tfMeta, frames: [] };
            framesByMeta[k].frames.push(tf);
        } else {
            framesByMeta[k] = { meta: null, frames: [tf] };
        }
    }
        
    for (var key in framesByMeta) {
            var mData = framesByMeta[key];
            var tfList = mData.frames;
            
            // Illustrator's importer may split styled text into multiple TextFrames in unpredictable order.
            // Sort them intuitively (top-to-bottom, then left-to-right) so they merge correctly.
            tfList.sort(function (a, b) {
                try {
                    var yDiff = b.top - a.top; 
                    if (Math.abs(yDiff) > 5) return yDiff;
                    return a.left - b.left;
                } catch(e) { return 0; }
            });
            
            logMsg("  MetaGroup [" + key + "]: " + tfList.length + " frames");
            var tMeta = mData.meta;
            
            var targetTf = tfList[0];
            var lastTopTf = targetTf.top;
            for (var fj = 1; fj < tfList.length; fj++) {
                var srcTf = tfList[fj];
                try {
                    var topDiff = Math.abs(lastTopTf - srcTf.top);
                    logMsg("    Merge fj=" + fj + ": srcContents='" + srcTf.contents.substring(0, 20) + "' topDiff=" + topDiff + " lastTop=" + lastTopTf + " srcTop=" + srcTf.top);
                    if (topDiff > 5) {
                        var estLineHeight = (tMeta && tMeta.lh > 0) ? (tMeta.lh * GLOBAL_FIGMA_SCALE) : ((tMeta ? tMeta.s : 12) * 1.25 * GLOBAL_FIGMA_SCALE);
                        var newlinesCount = Math.max(1, Math.round(topDiff / estLineHeight));
                        logMsg("      -> estLineHeight=" + estLineHeight + " newlinesCount=" + newlinesCount);
                        var insPt2 = targetTf.textRange.insertionPoints[targetTf.textRange.insertionPoints.length - 1];
                        var breaks = "";
                        for (var b = 0; b < newlinesCount; b++) breaks += "\r";
                        insPt2.contents = breaks;
                    }
                    lastTopTf = srcTf.top;
                    moveTextPreservingColor(srcTf, targetTf);
                    try { srcTf.locked = false; } catch(eL) {}
                    try { srcTf.move(srcTf.layer, ElementPlacement.PLACEATEND); } catch(eM) {}
                    try { srcTf.remove(); } catch(eR) {}
                } catch(e) {}
            }
            
            var vMinX = Infinity, vMaxX = -Infinity, vMinY = Infinity, vMaxY = -Infinity;
            for (var mfk = 0; mfk < tfList.length; mfk++) {
                try {
                    var mgb = tfList[mfk].geometricBounds;
                    if (mgb[0] < vMinX) vMinX = mgb[0];
                    if (mgb[1] > vMaxY) vMaxY = mgb[1];
                    if (mgb[2] > vMaxX) vMaxX = mgb[2];
                    if (mgb[3] < vMinY) vMinY = mgb[3];
                } catch(e) {}
            }
            var tBounds = null;
            if (vMinX !== Infinity && vMaxX !== -Infinity) {
                tBounds = { left: vMinX, width: vMaxX - vMinX, height: vMaxY - vMinY };
            }

            try {
                var tRange = targetTf.textRange;
                for (var ci = tRange.characters.length - 1; ci >= 1; ci--) {
                    if (tRange.characters[ci].contents === " " && tRange.characters[ci-1].contents === " ") {
                        tRange.characters[ci].remove();
                    }
                }
            } catch(e) {}

            if (tMeta && tMeta.pt === 1) {
                applyParagraphJustification(targetTf, tMeta);
                applyFontFromMeta(targetTf, tMeta);
                try { if (tMeta.k) targetTf.name = "[" + tMeta.k + "]"; } catch(e) {}
                try { targetTf.name = targetTf.name + "__MULTICOLOR__"; } catch(e) {}
            } else {
                var areaFrame = rebuildAsAreaText(doc, group, targetTf, tMeta, tBounds);
                applyFontFromMeta(areaFrame, tMeta);
                try { 
                    var newName = (tMeta && tMeta.k) ? "[" + tMeta.k + "]" : (areaFrame.name || "");
                    areaFrame.name = newName + "__MULTICOLOR__"; 
                } catch(e) {}
            }
        }
}

function collectTextFrames(container, result) {
    for (var i = 0; i < container.pageItems.length; i++) {
        var item = container.pageItems[i];
        if (!isValid(item)) continue;
        if (item.typename === "TextFrame") result.push(item);
        else if (item.typename === "GroupItem") collectTextFrames(item, result);
    }
}

function getOrCreateCharacterStyle(doc, name, fontF, fontS, fontSz) {
    try {
        var cs = doc.characterStyles.getByName(name);
        return cs;
    } catch(e) {}
    try {
        var cs2 = doc.characterStyles.add(name);
        try {
            var aFont = textFontFromFamilyAndStyle(fontF, fontS);
            if (aFont) cs2.characterAttributes.textFont = aFont;
        } catch(e2) {}
        try { if (fontSz) cs2.characterAttributes.size = fontSz; } catch(e3) {}
        return cs2;
    } catch(e) {}
    return null;
}

function cloneColor(c) {
    if (!c) return null;
    if (c.typename === "RGBColor") {
        var nc = new RGBColor(); nc.red = c.red; nc.green = c.green; nc.blue = c.blue; return nc;
    }
    if (c.typename === "CMYKColor") {
        var nc2 = new CMYKColor(); nc2.cyan = c.cyan; nc2.magenta = c.magenta; nc2.yellow = c.yellow; nc2.black = c.black; return nc2;
    }
    if (c.typename === "GrayColor") {
        var nc3 = new GrayColor(); nc3.gray = c.gray; return nc3;
    }
    return c;
}

function moveTextPreservingColor(srcTf, destTf) {
    if (!isValid(srcTf) || !isValid(destTf)) return;
    
    var srcLen = 0;
    try { srcLen = srcTf.textRange.characters.length; } catch(e) {}
    
    var oldColors = [];
    var oldContents = "";
    try { oldContents = srcTf.contents; } catch(e) {}
    
    for (var i = 0; i < srcLen; i++) {
        var c = null;
        try { c = cloneColor(srcTf.textRange.characters[i].characterAttributes.fillColor); } catch(e) {}
        oldColors.push(c);
    }
    
    var lenBefore = 0;
    try { lenBefore = destTf.textRange.characters.length; } catch(e) {}
    
    try {
        srcTf.textRange.move(destTf, ElementPlacement.PLACEATEND);
    } catch (errMove) {
        try {
            var insPt = destTf.textRange.insertionPoints[destTf.textRange.insertionPoints.length - 1];
            insPt.contents = oldContents;
        } catch (errIns) {
            try { destTf.contents += oldContents; } catch (errC) {}
        }
    }
    
    var lenAfter = 0;
    try { lenAfter = destTf.textRange.characters.length; } catch(e) {}
    
    for (var i = 0; i < oldColors.length; i++) {
        var cIdx = lenBefore + i;
        if (cIdx < lenAfter && oldColors[i]) {
            try { destTf.textRange.characters[cIdx].characterAttributes.fillColor = oldColors[i]; } catch(e) {}
        }
    }
}

function rebuildAsAreaText(doc, group, pointFrame, meta, trueVisualBounds) {
    if (!isValid(pointFrame)) return pointFrame;
    
    // Robust padding to prevent Illustrator's overset text due to font metric differences. 
    // Because we anchor the box via alignment math below, this padding safely expands 
    // outward from the text without shifting its baseline or origin.
    var PAD_W = 20; 
    var PAD_H = 30;

    var actualLeft = trueVisualBounds ? trueVisualBounds.left : pointFrame.left;
    var actualWidth = trueVisualBounds ? trueVisualBounds.width : safeNumber(pointFrame.width);

    var boxLeft = actualLeft;
    var boxTop = pointFrame.top;
    var boxWidth = actualWidth + 2;
    var boxHeight = safeNumber(pointFrame.height) + 12;
    
    // ----- META DATA OVERRIDE -----
    if (meta) {
        var metaWidth = (meta.w * GLOBAL_FIGMA_SCALE);
        
        // Add a tiny 4px buffer to width to prevent Illustrator from wrapping lines earlier 
        // than Figma did (due to sub-pixel font rendering differences), without being 
        // so wide that words move up a line.
        boxWidth = metaWidth + 4;
        
        boxHeight = meta.h * GLOBAL_FIGMA_SCALE;
        // Also add an intelligent height buffer to ensure no overset text 
        var safePaddingH = Math.min(100, Math.max(30, boxHeight * 0.25));
        
        if (trueVisualBounds && trueVisualBounds.height && trueVisualBounds.height > boxHeight) {
            boxHeight = trueVisualBounds.height + safePaddingH;
        } else {
            boxHeight += safePaddingH; 
        }
        
        // Targeted Safety: Widen big, right-aligned headers (100pt+) ONLY if they are truly huge
        if (meta.a === "RIGHT" && meta.s >= 100) {
            boxWidth += 40;
        }

        // We anchor the box using the true visual width (which accounts for merged fragments).
        if (meta.a === "RIGHT") {
            var anchorPointX = actualLeft + actualWidth;
            boxLeft = anchorPointX - boxWidth;
        } else if (meta.a === "CENTER") {
            var anchorPointX = actualLeft + (actualWidth / 2);
            boxLeft = anchorPointX - (boxWidth / 2);
        } else {
            boxLeft = actualLeft;
        }
    }
    // ------------------------------

    var areaFrame = null;
    var textPath = null;
    try {
        textPath = doc.pathItems.rectangle(boxTop, boxLeft, boxWidth, boxHeight);
        textPath.stroked = false; textPath.filled = false;
        areaFrame = doc.textFrames.areaText(textPath);
        try { areaFrame.move(group, ElementPlacement.PLACEBEFORE); } catch (e) { }
        try { areaFrame.name = pointFrame.name; } catch (e) { }
        
        moveTextPreservingColor(pointFrame, areaFrame);
        
        // Save the fill color from the SVG-imported text before replacing content
        var savedFillColor = null;
        try { savedFillColor = cloneColor(areaFrame.textRange.characters[0].characterAttributes.fillColor); } catch(e) {}
        
        try { pointFrame.locked = false; } catch(eL) {}
        try { pointFrame.move(pointFrame.layer, ElementPlacement.PLACEATEND); } catch(eM) {}
        try { pointFrame.remove(); } catch(eRemove) {}
        
        // Use the exact Figma text (with correct line breaks) instead of the
        // reconstructed text from fragmented SVG merging.
        if (meta && meta.chars && meta.chars.length > 0) {
            var figmaText = meta.chars.replace(/\n/g, "\r");
            logMsg("    rebuildAsAreaText: Replacing content with meta.chars (" + figmaText.length + " chars)");
            try {
                areaFrame.contents = figmaText;
                // Re-apply the fill color to all characters
                if (savedFillColor) {
                    for (var rc = 0; rc < areaFrame.textRange.characters.length; rc++) {
                        try { areaFrame.textRange.characters[rc].characterAttributes.fillColor = savedFillColor; } catch(e) {}
                    }
                }
            } catch(eChars) { logMsg("    rebuildAsAreaText chars ERROR: " + eChars.message); }
        }
        
        if (meta) {
            applyParagraphJustification(areaFrame, meta);
            applyVerticalAlignment(areaFrame, meta.v);
        }
        applyComposer(areaFrame, meta);
        
        return areaFrame;
    } catch (e) {
        if (isValid(areaFrame)) try { areaFrame.remove(); } catch (e2) { }
        if (isValid(textPath)) try { textPath.remove(); } catch (e2) { }
    }
    
    // Fallback
    areaFrame = pointFrame;
    try { areaFrame = pointFrame.convertPointObjectToAreaObject(); } catch (e) { }
    try { areaFrame.left = boxLeft; areaFrame.top = boxTop; } catch (e) { }
    if (meta) {
        applyParagraphJustification(areaFrame, meta);
        applyVerticalAlignment(areaFrame, meta.v);
    }
    applyComposer(areaFrame, meta);
    return areaFrame;
}

function applyPointTextConversion(textFrame, meta) {
    if (!isValid(textFrame) || !meta) return textFrame;
    if (meta.pt === 1 && textFrame.kind === TextType.AREATEXT) {
        var oldTop = textFrame.top;
        var oldLeft = textFrame.left;

        try {
            var ptFrame = textFrame.convertAreaObjectToPointObject();
            if (ptFrame && ptFrame.kind === TextType.POINTTEXT) {
                try { ptFrame.top = oldTop; ptFrame.left = oldLeft; } catch(ePos) {}
                return ptFrame;
            }
        } catch(e) {}

        // Fallback: If native command fails, re-create natively as Point Text
        try {
            if (textFrame.kind === TextType.AREATEXT) {
                var parent = textFrame.parent;
                var ptFrame2 = parent.textFrames.add();
                ptFrame2.top = textFrame.top;
                ptFrame2.left = textFrame.left;
                try { textFrame.textRange.duplicate(ptFrame2, ElementPlacement.PLACEATEND); } catch(eDup) {
                    ptFrame2.contents = textFrame.contents;
                }
                
                try { ptFrame2.name = textFrame.name; } catch(eN) {}
                try { textFrame.locked = false; } catch(eL) {}
                try { textFrame.move(textFrame.layer, ElementPlacement.PLACEATEND); } catch(eM) {}
                try { textFrame.remove(); } catch(eR) {}
                return ptFrame2;
            }
        } catch(eFallback) {}
    }
    return textFrame;
}

function applyFontFromMeta(textFrame, meta) {
    if (!isValid(textFrame) || !meta) return;
    // Apply the base font from metadata (ff + fs)
    if (meta.ff && meta.fs) {
        try {
            var baseFont = getExactFont(meta.ff, meta.fs);
            if (!baseFont) {
                MISSING_FONTS[meta.ff + " " + meta.fs] = true;
                logMsg("      getExactFont: FAILED to find " + meta.ff + " " + meta.fs);
            } else {
                logMsg("    applyFontFromMeta: applying " + meta.ff + " " + meta.fs + " to entire frame");
                for (var ci = 0; ci < textFrame.textRange.characters.length; ci++) {
                    try {
                        textFrame.textRange.characters[ci].characterAttributes.textFont = baseFont;
                    } catch(e) {}
                }
            }
        } catch(e) { logMsg("    applyFontFromMeta ERROR: " + e.message); }
    }
    // Apply font size from metadata
    if (meta.s > 0) {
        var fSize = meta.s * GLOBAL_FIGMA_SCALE;
        try {
            for (var ci = 0; ci < textFrame.textRange.characters.length; ci++) {
                try {
                    textFrame.textRange.characters[ci].characterAttributes.size = fSize;
                } catch(e) {}
            }
        } catch(e) {}
    }
}

function applyParagraphJustification(textFrame, meta) {
    if (!isValid(textFrame) || !meta) return;
    logMsg("    applyParagraphJustification: meta.k=" + meta.k + " a=" + meta.a + " s=" + meta.s + " lh=" + meta.lh + " ls=" + meta.ls + " pt=" + meta.pt + " ff=" + meta.ff + " fs=" + meta.fs);
    var align = meta.a;
    var just = Justification.LEFT;
    if (meta.pt === 1) {
        just = Justification.LEFT;
    } else {
        if (align === "CENTER") just = Justification.CENTER;
        if (align === "RIGHT") just = Justification.RIGHT;
        if (align === "JUSTIFIED") just = Justification.FULLJUSTIFYLASTLINELEFT;
    }
    
    try { textFrame.textRange.paragraphAttributes.justification = just; } catch (e) { }
    try { 
        for (var i = 0; i < textFrame.paragraphs.length; i++) {
            var p = textFrame.paragraphs[i];
            p.paragraphAttributes.justification = just; 
            p.paragraphAttributes.hyphenation = false; // Fix: Disable hyphenation globally
            // Universal Paragraph Spacing Fix
            if (meta.ps > 0) {
                p.paragraphAttributes.spaceAfter = meta.ps * GLOBAL_FIGMA_SCALE;
            }
        }
    } catch (e) { }

    // Universal Leading & Tracking Fix: Enforce Figma's specific typography
    if (meta.lh > 0 || meta.ls !== 0 || meta.s > 0) {
        var lh = meta.lh > 0 ? (meta.lh * GLOBAL_FIGMA_SCALE) : 0;
        var trackingInt = meta.ls !== 0 ? Math.round(meta.ls) : 0;
        var fSize = meta.s > 0 ? (meta.s * GLOBAL_FIGMA_SCALE) : 0;
        try {
            var charAttr = textFrame.textRange.characterAttributes;
            if (lh > 0) {
                charAttr.autoLeading = false;
                charAttr.leading = lh;
            }
            if (trackingInt !== 0) charAttr.tracking = trackingInt;
            if (fSize > 0) charAttr.size = fSize;
        } catch(e) {
            // Mixed styles throw errors on unified characterAttributes assignment. Fallback to words/characters.
            try {
                for (var i = 0; i < textFrame.words.length; i++) {
                    var wAttr = textFrame.words[i].characterAttributes;
                    try {
                        if (lh > 0) {
                            wAttr.autoLeading = false;
                            wAttr.leading = lh;
                        }
                        if (trackingInt !== 0) wAttr.tracking = trackingInt;
                        if (fSize > 0) wAttr.size = fSize;
                    } catch(we) {
                        for (var c = 0; c < textFrame.words[i].characters.length; c++) {
                            try {
                                var cAttr = textFrame.words[i].characters[c].characterAttributes;
                                if (lh > 0) {
                                    cAttr.autoLeading = false;
                                    cAttr.leading = lh;
                                }
                                if (trackingInt !== 0) cAttr.tracking = trackingInt;
                                if (fSize > 0) cAttr.size = fSize;
                            } catch(ce) {}
                        }
                    }
                }
            } catch(e2) {}
        }
    }
}

function applyVerticalAlignment(textFrame, vAlign) {
    if (!isValid(textFrame) || !vAlign) return;
    try {
        var vj = VerticalJustification.TOP_WR;
        if (vAlign === "CENTER") vj = VerticalJustification.CENTER_WR;
        if (vAlign === "BOTTOM") vj = VerticalJustification.BOTTOM_WR;
        textFrame.textPath.areaTypeOptions.verticalJustification = vj;
        
        // --- WORKAROUND: Force Illustrator to apply the alignment ---
        // Since AreaTypeOptions changes don't visually apply until manual interaction,
        // we use an Action script to trigger the "Area Type Options" recalculation.
        var actionStr = [
            "/version 3",
            "/name [ 10",
            "    54656d70416374696f6e",
            "]",
            "/isOpen 1",
            "/actionCount 1",
            "/action-1 {",
            "    /name [ 9",
            "        54656d70416c69676e",
            "    ]",
            "    /keyIndex 0",
            "    /colorIndex 0",
            "    /isOpen 1",
            "    /eventCount 1",
            "    /event-1 {",
            "        /useRulersIn1stQuadrant 0",
            "        /internalName (adobe_frameAlignment)",
            "        /localizedName [ 27",
            "            417265612054657874204672616d65416c69676e6d656e74",
            "        ]",
            "        /isOpen 0",
            "        /isOn 1",
            "        /hasDialog 0",
            "        /parameterCount 0",
            "    }",
            "}"
        ].join("\n");
        var f = new File(Folder.temp + '/TempAlignAction.aia');
        f.open('w');
        f.write(actionStr);
        f.close();
        app.loadAction(f);
        app.doScript("TempAlign", "TempAction");
        app.unloadAction("TempAction", "");
        f.remove();
    } catch(e) {}
}

// ME Composer — Complex Script Detection & Frame Collection
// ─────────────────────────────────────────────────────────────────────────────
// CONFIRMED ADOBE API LIMITATION: The Middle Eastern composer CANNOT be set
// via ExtendScript. Paragraph styles also can't carry the composer, and they
// auto-initialize with default black fillColor which destroys text colors.
//
// Strategy: Detect complex-script frames → collect → pre-select at end of
// script → instruct user to click ONE menu item.
// ─────────────────────────────────────────────────────────────────────────────
var _meComposerFrames = [];

function textFrameHasComplexScript(textFrame) {
    try {
        var content = textFrame.textRange.contents || "";
        for (var ci = 0; ci < content.length; ci++) {
            var code = content.charCodeAt(ci);
            if (
                (code >= 0x0600 && code <= 0x06FF) || // Arabic
                (code >= 0x0750 && code <= 0x077F) || // Arabic Supplement
                (code >= 0x08A0 && code <= 0x08FF) || // Arabic Extended-A
                (code >= 0x0980 && code <= 0x09FF) || // Bengali / Bangla
                (code >= 0x0900 && code <= 0x097F) || // Devanagari
                (code >= 0x0A00 && code <= 0x0A7F) || // Gurmukhi
                (code >= 0x0590 && code <= 0x05FF) || // Hebrew
                (code >= 0xFB50 && code <= 0xFDFF) || // Arabic Pres. Forms-A
                (code >= 0xFE70 && code <= 0xFEFF)    // Arabic Pres. Forms-B
            ) { return true; }
        }
    } catch(e) {}
    return false;
}

function applyComposer(textFrame, meta) {
    if (!isValid(textFrame)) return;
    if (textFrameHasComplexScript(textFrame)) {
        _meComposerFrames.push(textFrame);
        // Try setting everyLineComposer on each paragraph — when Illustrator's
        // "Show Indic Options" preference is enabled, this boolean may activate
        // the Middle Eastern & South Asian Every-line Composer engine.
        try {
            for (var i = 0; i < textFrame.paragraphs.length; i++) {
                try {
                    textFrame.paragraphs[i].paragraphAttributes.everyLineComposer = true;
                } catch(e) {}
            }
        } catch(e) {}
    }
}

function selectMEComposerFrames() {
    if (_meComposerFrames.length === 0) return false;
    try {
        app.selection = null;
        for (var i = 0; i < _meComposerFrames.length; i++) {
            try { if (isValid(_meComposerFrames[i])) _meComposerFrames[i].selected = true; } catch(e) {}
        }
    } catch(e) {}
    return true;
}

// fitAreaTextToAlignment removed

function safeNumber(value) { return (typeof value !== "number" || isNaN(value)) ? 0 : value; }

function centerArtwork(layer) {
    if (layer.pageItems.length === 0) return;
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (var i = 0; i < layer.pageItems.length; i++) {
        var bounds = layer.pageItems[i].geometricBounds;
        if (bounds[0] < minX) minX = bounds[0]; if (bounds[2] > maxX) maxX = bounds[2];
        if (bounds[3] < minY) minY = bounds[3]; if (bounds[1] > maxY) maxY = bounds[1];
    }
    var currentCX = (minX + maxX) / 2;
    var currentCY = (minY + maxY) / 2;
    for (var j = 0; j < layer.pageItems.length; j++) {
        try { layer.pageItems[j].translate(-currentCX, -currentCY); } catch (e) { }
    }
}

function cleanupUnwantedSwatches(doc) {
    // Disabled in v2.9.6 to prevent deletion of valid Figma pattern/image swatches
}

function getColorIdentifier(color) {
    if (!color) return null;
    if (color.typename === "RGBColor") {
        return rgbToHex(color);
    } else if (color.typename === "CMYKColor") {
        return cmykToString(color);
    } else if (color.typename === "SpotColor") {
        return color.spot.name;
    }
    return null;
}

function applyNamedStylesToAll(doc) {
    var docName = ""; try { docName = doc.name || ""; } catch(e) {}
    var isTargetCmyk = docName.toUpperCase().indexOf("CMYK") !== -1;

    var allItems = [];
    collectAllItems(doc, allItems);
    var uniqueColors = {};
    var colorAssignments = [];
    var textItems = [];

    // Pass 1: Parse Colors & Build Assignments without mutating objects
    function recordColorMapping(obj, prop) {
        try {
            var rawCol = obj[prop];
            if (!rawCol || rawCol.typename === "NoColor") return;

            var virtualCol = rawCol;
            // Only covert if the target file is supposed to be CMYK
            if (isTargetCmyk && virtualCol.typename === "RGBColor") {
                virtualCol = rgbToCmykColor(virtualCol);
            }
            if (isTargetCmyk && virtualCol.typename === "CMYKColor") {
                virtualCol.cyan = Math.round(virtualCol.cyan);
                virtualCol.magenta = Math.round(virtualCol.magenta);
                virtualCol.yellow = Math.round(virtualCol.yellow);
                virtualCol.black = Math.round(virtualCol.black);
            }
            
            var id = getColorIdentifier(virtualCol);
            if (!id) return;

            if (!uniqueColors[id]) {
                uniqueColors[id] = cloneProperColor(virtualCol);
            }
            
            colorAssignments.push({ obj: obj, prop: prop, id: id });
        } catch(e) {}
    }

    // Traverse items and record mappings securely
    for (var i = 0; i < allItems.length; i++) {
        var item = allItems[i];
        if (!isValid(item)) continue;
        var tn = ""; try { tn = item.typename; } catch(e) { continue; }
        
        if (tn === "PathItem" || tn === "CompoundPathItem") {
            try { if (item.filled) recordColorMapping(item, "fillColor"); } catch(e) {}
            try { if (item.stroked) recordColorMapping(item, "strokeColor"); } catch(e) {}
        } else if (tn === "TextFrame") {
            textItems.push(item);
            var isMulti = false;
            try { if ((item.name || "").indexOf("__MULTICOLOR__") !== -1) isMulti = true; } catch(e) {}
            
            if (isMulti) {
                // If text frame is multi-color, record colors per character so we don't homogenize
                try {
                    for (var c = 0; c < item.textRange.characters.length; c++) {
                        var charAttr = item.textRange.characters[c].characterAttributes;
                        if (charAttr.fillColor) recordColorMapping(charAttr, "fillColor");
                        if (charAttr.strokeColor) recordColorMapping(charAttr, "strokeColor");
                    }
                } catch(e) {}
            } else {
                try {
                    var attr = item.textRange.characterAttributes;
                    if (attr.fillColor) recordColorMapping(attr, "fillColor");
                    if (attr.strokeColor) recordColorMapping(attr, "strokeColor");
                } catch(e) {}
            }
        }
    }

    // Pass 2: Generate Spot Swatches
    var swatchMap = {};
    for (var id in uniqueColors) {
        try {
            var safeId = id;
            var existingSpot = null;
            try { existingSpot = doc.spots.getByName(safeId); } catch(e) {}
            
            if (!existingSpot) {
                var newSpot = doc.spots.add();
                newSpot.name = safeId;
                newSpot.color = uniqueColors[id];
                existingSpot = newSpot;
            }
            var sc = new SpotColor(); sc.spot = existingSpot; sc.tint = 100;
            swatchMap[id] = sc;
        } catch(e) {}
    }

    // Pass 3: Apply Swatches directly using the assignments (O(1) lookup!)
    for (var a = 0; a < colorAssignments.length; a++) {
        try {
            var assignment = colorAssignments[a];
            var swatch = swatchMap[assignment.id];
            if (swatch) {
                 assignment.obj[assignment.prop] = swatch;
            }
        } catch(e) {}
    }

    // Pass 4: Typography and Text Formatting

    // Clean up automatically imported SVG character styles (e.g. ArialMT 3.8pt) created by Illustrator's SVG importer
    var initialStyles = [];
    try {
        for (var csIdx = 0; csIdx < doc.characterStyles.length; csIdx++) {
            var csItem = doc.characterStyles[csIdx];
            if (csItem && csItem.name !== "[Normal Character Style]") {
                initialStyles.push(csItem.name);
            }
        }
    } catch(e) {}

    function saveColors(textItem) {
        var colors = [];
        try {
            var chars = textItem.textRange.characters;
            for (var i = 0; i < chars.length; i++) {
                var c = null;
                try { c = cloneColor(chars[i].characterAttributes.fillColor); } catch(e) {}
                colors.push(c);
            }
        } catch(e) {}
        return colors;
    }
    
    function restoreColors(textItem, colors) {
        try {
            var chars = textItem.textRange.characters;
            for (var j = 0; j < chars.length && j < colors.length; j++) {
                if (colors[j]) {
                    try { chars[j].characterAttributes.fillColor = colors[j]; } catch(e) {}
                }
            }
        } catch(e) {}
    }

    for (var ti2 = 0; ti2 < textItems.length; ti2++) {
        var item = textItems[ti2];
        if (!isValid(item)) continue;
        try {
            // Save colors ONCE at the start, before any applyTo() calls can destroy them
            var savedColors = saveColors(item);
            try { doc.characterStyles[0].applyTo(item.textRange); } catch(e) {}

            var itemName = ""; try { itemName = item.name || ""; } catch(e) {}
            var isMulti = itemName.indexOf("__MULTICOLOR__") !== -1;

            // --- Step A: Find Figma metadata for this text frame ---
            var meta = findMeta(itemName, "");
            if (!meta) {
                // Also check parent group name (Illustrator nests text inside wrapper groups)
                var pCheck = item.parent, dCheck = 0;
                while (pCheck && dCheck < 12) {
                    try {
                        var pCheckName = pCheck.name || "";
                        meta = findMeta(pCheckName, "");
                        if (meta) break;
                        pCheck = pCheck.parent;
                    } catch(e) { break; }
                    dCheck++;
                }
            }

            // --- Step B: Build a reliable style name from metadata ---
            // Using Figma meta is far more reliable than reading back Illustrator's
            // live attributes (which have been mutated by swatch conversion in Pass 3).
            var styleName = null;
            if (meta) {
                // Use Figma metadata font names (e.g. "Reddit Sans Condensed Bold") instead of
                // ArialMT from live Illustrator attrs (we replaced all fonts with Arial in SVG)
                var metaFontName = "Font";
                if (meta.ff && meta.fs) {
                    metaFontName = meta.ff + " " + meta.fs;
                } else {
                    try { metaFontName = item.textRange.characterAttributes.textFont.name; } catch(e) {}
                }
                var leadStr = meta.lh > 0 ? " lh" + Math.round(meta.lh * GLOBAL_FIGMA_SCALE * 10) / 10 : "";
                var trackStr = meta.ls !== 0 ? " tr" + Math.round(meta.ls) : "";
                styleName = metaFontName + " " + meta.s + "pt" + leadStr + trackStr;
            }

            // Fallback: derive from live Illustrator attrs (legacy path, no meta available)
            if (!styleName) {
                var styleName2 = extractName(itemName, "__STYLE_");
                if (!styleName2) {
                    var p = item.parent, depth = 0;
                    while (p && depth < 12) {
                        try {
                            var pname = p.name || "";
                            if (pname.indexOf("__STYLE_") !== -1) {
                                styleName2 = extractName(pname, "__STYLE_");
                                if (styleName2) break;
                            }
                            p = p.parent;
                        } catch(e) { break; }
                        depth++;
                    }
                }
                if (!styleName2) {
                    if (meta && meta.ff && meta.fs) {
                        var szStr = meta.s ? (Math.round(meta.s * 10) / 10 + "pt") : "";
                        styleName2 = meta.ff + " " + meta.fs + (szStr ? " " + szStr : "");
                    } else {
                        var attr3 = item.textRange.characterAttributes;
                        var fn3 = "Font"; try { fn3 = attr3.textFont.name; } catch(e) {}
                        var sz3 = Math.round((attr3.size || 12) * 10) / 10;
                        styleName2 = fn3 + " " + sz3 + "pt";
                    }
                }
                styleName = styleName2;
            }

            // --- Step C: Apply typography FIRST (leading, tracking, alignment, Point Text conversion) ---
            // Must happen before charStyle.applyTo() so values are baked INTO the style.
            if (meta) {
                item = applyPointTextConversion(item, meta);
                applyParagraphJustification(item, meta);
                applyVerticalAlignment(item, meta.v);
            }

            // --- Step D & E: Apply Character Styles per Segment or Frame ---
            var hasMultiSegments = (meta && meta.segments && meta.segments.length > 1);
            logMsg("    Pass4: " + itemName + " hasMultiSegments=" + hasMultiSegments + (hasMultiSegments ? " (" + meta.segments.length + ")" : ""));
            
            if (hasMultiSegments) {
                for (var sgi = 0; sgi < meta.segments.length; sgi++) {
                    var seg = meta.segments[sgi];
                    if (seg.ff && seg.fs) {
                        try {
                            logMsg("      Segment " + sgi + ": ff=" + seg.ff + " fs=" + seg.fs + " s=" + seg.s + " start=" + seg.start + " end=" + seg.end);
                            var segFont = getExactFont(seg.ff, seg.fs);
                            var segSize = seg.s > 0 ? seg.s : meta.s;
                            var segLh = seg.lh > 0 ? seg.lh : meta.lh;
                            var segLs = (seg.ls !== undefined && seg.ls !== 0) ? seg.ls : meta.ls;
                            var szStr2 = segSize ? (Math.round(segSize * 10) / 10 + "pt") : "";
                            var segStyleName = (seg.ff + " " + seg.fs + (szStr2 ? " " + szStr2 : "")).replace(/[^a-zA-Z0-9_\- ]/g, "");
                            var segMeta = { ff: seg.ff, fs: seg.fs, s: segSize, lh: segLh, ls: segLs };
                            var segCharStyle = getOrCreateCharacterStyle(doc, segStyleName, item, segMeta, isMulti);
                            
                            if (item.textRange && item.textRange.characters) {
                                var maxChar = Math.min(seg.end, item.textRange.characters.length);
                                for (var chi = seg.start; chi < maxChar; chi++) {
                                    try {
                                        var cObj = item.textRange.characters[chi];
                                        if (segCharStyle) {
                                            try { segCharStyle.applyTo(cObj, true); } catch(eCS) {}
                                        }
                                        if (segFont) {
                                            try { cObj.textFont = segFont; } catch(eF1) {}
                                            try { cObj.characterAttributes.textFont = segFont; } catch(eF2) {}
                                        }
                                        if (segSize > 0) {
                                            try { cObj.characterAttributes.size = segSize * GLOBAL_FIGMA_SCALE; } catch(eS1) {}
                                        }
                                        if (segLh > 0) {
                                            try { cObj.characterAttributes.leading = segLh * GLOBAL_FIGMA_SCALE; } catch(eL1) {}
                                        }
                                        if (segLs !== undefined && segLs !== 0) {
                                            try { cObj.characterAttributes.tracking = segLs; } catch(eT1) {}
                                        }

                                    } catch(eChar) {}
                                }
                            }
                        } catch(eSeg) {}
                    }
                }
            } else {
                var charStyle = getOrCreateCharacterStyle(doc, styleName, item, meta, isMulti);
                if (charStyle) {
                    // applyTo ALWAYS resets fillColor, so skip color for all frames
                    try { charStyle.applyTo(item.textRange, true); } catch(eApply) {}
                }
                if (meta && meta.ff && meta.fs) {
                    var directFont = getExactFont(meta.ff, meta.fs);
                    if (directFont && item.textRange && item.textRange.characters) {
                        for (var chi = 0; chi < item.textRange.characters.length; chi++) {
                            try {
                                var cObj = item.textRange.characters[chi];
                                try { cObj.textFont = directFont; } catch(e0) {}
                                cObj.characterAttributes.textFont = directFont;
                            } catch(e) {}
                        }
                    }
                }
                if (meta && meta.s > 0) {
                    var fScaleSize = meta.s * GLOBAL_FIGMA_SCALE;
                    if (item.textRange && item.textRange.characters) {
                        for (var chi = 0; chi < item.textRange.characters.length; chi++) {
                            try { item.textRange.characters[chi].characterAttributes.size = fScaleSize; } catch(eS1) {}
                        }
                    }
                }
            }

            // --- Step F: Re-apply leading/tracking after charStyle (in case it reset them) ---
            if (meta) {
                applyParagraphJustification(item, meta);
            }

            // --- Step G: RESTORE COLORS as the very last step ---
            // Every applyTo() call above may have destroyed the fill colors.
            // We saved them at the very start, so restore them now.
            restoreColors(item, savedColors);

            // --- Step H: Set Middle Eastern composer for complex scripts (Bangla, Arabic, etc.) ---
            applyComposer(item, meta);

        } catch(e) {}
    }

    // --- Step I: Alert User About Missing Fonts ---
    var missingFontNames = [];
    for (var mFont in MISSING_FONTS) { missingFontNames.push(mFont); }
    if (missingFontNames.length > 0) {
        var msg = "WARNING: The following fonts are used in your Figma design but are NOT INSTALLED on this Windows computer:\n\n";
        msg += missingFontNames.join("\n") + "\n\n";
        msg += "Illustrator has substituted them with a default font (e.g. Arial). This causes the text size, weight, and spacing to look incorrect.\n\n";
        msg += "To fix this, please install these fonts (e.g., from Google Fonts) on your system, restart Illustrator, and run this script again.";
        logMsg(msg);
        try { alert(msg); } catch(e) {}
    }

    // Clean up automatically imported SVG character styles (e.g. ArialMT 3.8pt) created by Illustrator's SVG importer
    // We do this at the END so that the text items have successfully un-bound from them,
    // avoiding Illustrator's rigid lock which prevents deletion of actively applied styles.
    try {
        for (var i = 0; i < initialStyles.length; i++) {
            try { doc.characterStyles.getByName(initialStyles[i]).remove(); } catch(eCS) {}
        }
    } catch(eClean) {}
}

function collectAllItems(container, result) {
    if (container.typename === "Document") {
        for(var l=0; l < container.layers.length; l++) {
            collectAllItems(container.layers[l], result);
        }
        return;
    }
    for (var i = 0; i < container.pageItems.length; i++) {
        var item = container.pageItems[i];
        result.push(item);
        if (item.typename === "GroupItem") collectAllItems(item, result);
    }
}

function cloneProperColor(color) {
    if (color.typename === "RGBColor") {
        var r = new RGBColor(); r.red = Math.round(color.red); r.green = Math.round(color.green); r.blue = Math.round(color.blue); return r;
    } else if (color.typename === "CMYKColor") {
        var c = new CMYKColor(); c.cyan = Math.round(color.cyan); c.magenta = Math.round(color.magenta); c.yellow = Math.round(color.yellow); c.black = Math.round(color.black); return c;
    }
    return color;
}

function rgbToHex(rgbColor) {
    function toHex(n) { var h = Math.round(n).toString(16); return h.length === 1 ? "0" + h : h; }
    return "Hex " + (toHex(rgbColor.red) + toHex(rgbColor.green) + toHex(rgbColor.blue)).toUpperCase();
}

function cmykToString(cmykColor) {
    return "C" + Math.round(cmykColor.cyan) + " M" + Math.round(cmykColor.magenta) + " Y" + Math.round(cmykColor.yellow) + " K" + Math.round(cmykColor.black);
}

function rgbToCmykColor(rgb) {
    try {
        // Attempt native high-fidelity ICC color profile conversion
        var rgbArray = [rgb.red, rgb.green, rgb.blue];
        var cmykArray = app.convertSampleColor(ImageColorSpace.RGB, rgbArray, ImageColorSpace.CMYK, ColorConvertPurpose.defaultpurpose);
        var c = new CMYKColor();
        c.cyan = Math.round(cmykArray[0]);
        c.magenta = Math.round(cmykArray[1]);
        c.yellow = Math.round(cmykArray[2]);
        c.black = Math.round(cmykArray[3]);
        return c;
    } catch(e) {
        // Fallback backward-compatible linear math if native API isn't supported
        var r = rgb.red / 255, g = rgb.green / 255, b = rgb.blue / 255;
        var k = 1 - Math.max(r, g, b);
        var c = new CMYKColor();
        if (k >= 1) { c.cyan = 0; c.magenta = 0; c.yellow = 0; c.black = 100; return c; }
        c.cyan    = Math.round(((1 - r - k) / (1 - k)) * 100);
        c.magenta = Math.round(((1 - g - k) / (1 - k)) * 100);
        c.yellow  = Math.round(((1 - b - k) / (1 - k)) * 100);
        c.black   = Math.round(k * 100);
        return c;
    }
}

function extractName(fullName, prefix) {
    if (!fullName || fullName.indexOf(prefix) === -1) return null;
    var parts = fullName.split(prefix);
    if (parts.length > 1) {
        var stylePart = parts[1].split("__")[0];
        return stylePart.replace(/_/g, " ");
    }
    return null;
}

function outlineAllStrokes(doc) {
    // Illustrator's Object > Expand converts stroke attributes to filled path shapes.
    // svgSimplifyStroke:false only affects complex strokes in Figma; simple strokes
    // must be expanded inside Illustrator itself.
    try {
        app.selection = null;
        var allItems = [];
        collectAllItems(doc, allItems);
        for (var i = 0; i < allItems.length; i++) {
            var item = allItems[i];
            if (!isValid(item)) continue;
            try {
                if (item.stroked && item.strokeColor && item.strokeWeight > 0) {
                    item.selected = true;
                }
            } catch(e) {}
        }
        var sel = null; try { sel = app.activeDocument.selection; } catch(e) {}
        if (sel && sel.length > 0) {
            app.executeMenuCommand('expand'); // Object > Expand — strokes become filled paths
        }
        app.selection = null;
    } catch(e) {}
}

function getOrCreateCharacterStyle(doc, name, sampleFrame, meta, skipColor) {
    // Return existing style if already defined
    try { return doc.characterStyles.getByName(name); } catch (e) { }
    var newStyle = null;
    try { newStyle = doc.characterStyles.add(name); } catch (e) { return null; }
    if (!newStyle) return null;

    // Bake attributes into the style definition.
    // Each attribute is wrapped independently so a failed font lookup
    // doesn't void the entire style creation.
    try {
        var attr = newStyle.characterAttributes;
        var sampleAttr = sampleFrame.textRange.characterAttributes;

        // Font & Size (always bake these)
        // Font & Size (always bake these)
        var appliedFont = false;
        if (meta && meta.ff && meta.fs) {
            var tf = getExactFont(meta.ff, meta.fs);
            if (tf) {
                try { attr.textFont = tf; appliedFont = true; } catch(e) {}
            }
        }
        if (!appliedFont) {
            try { attr.textFont = sampleAttr.textFont; } catch(e) {}
        }
        
        if (meta && meta.s > 0) {
            try { attr.size = meta.s * GLOBAL_FIGMA_SCALE; } catch(e) {}
        } else {
            try { attr.size = sampleAttr.size; } catch(e) {}
        }

        // Color (skip for MULTICOLOR frames to preserve per-char colors)
        if (!skipColor) {
            try { attr.fillColor = sampleAttr.fillColor; } catch(e) {}
        }

        // Leading: bake Figma's exact line-height into the style
        if (meta && meta.lh > 0) {
            try { attr.leading = meta.lh * GLOBAL_FIGMA_SCALE; } catch(e) {}
        }

        // Tracking: bake Figma's letter-spacing into the style
        if (meta && meta.ls !== 0) {
            try { attr.tracking = meta.ls; } catch(e) {}
        }
    } catch(e) {}
    return newStyle;
}
var FONT_CACHE = {};
var MISSING_FONTS = {};

function getExactFont(ff, fs) {
    if (!ff || !fs) return null;
    var cacheKey = ff + "|" + fs;
    if (FONT_CACHE[cacheKey] !== undefined) return FONT_CACHE[cacheKey];

    var bestFont = null;
    var cleanFF = ff.replace(/\s+/g, "");
    var cleanFS = fs.replace(/\s+/g, "");
    
    try { bestFont = app.textFonts.getByName(cleanFF + "-" + cleanFS); } catch(e) {}
    if (!bestFont) { try { bestFont = app.textFonts.getByName(ff + "-" + fs); } catch(e) {} }
    
    // Check spaces if hyphen fails
    if (!bestFont) { try { bestFont = app.textFonts.getByName(ff + " " + fs); } catch(e) {} }

    // Deep search by explicit family and style matching (critical for Variable Fonts)
    if (!bestFont) {
        var targetFamily = ff.toLowerCase();
        var targetStyle = fs.toLowerCase().replace(/\s+/g, "");
        var targetStyle2 = fs.toLowerCase(); // with spaces
        
        for (var i = 0; i < app.textFonts.length; i++) {
            try {
                var tf = app.textFonts[i];
                var fFamily = (tf.family || "").toLowerCase();
                if (fFamily === targetFamily) {
                    var fStyle = (tf.style || "").toLowerCase();
                    if (fStyle.replace(/\s+/g, "") === targetStyle || fStyle === targetStyle2) {
                        bestFont = tf;
                        break;
                    }
                }
            } catch(e) {}
        }
    }

    // Fallback: search through all installed fonts for just the family
    if (!bestFont) {
        try { bestFont = app.textFonts.getByName(cleanFF); } catch(e) {}
        if (!bestFont) { try { bestFont = app.textFonts.getByName(cleanFF + "-Regular"); } catch(e) {} }
        if (!bestFont) { try { bestFont = app.textFonts.getByName(cleanFF + "-Normal"); } catch(e) {} }
    }

    // 2. Deep search for variable fonts or renamed font weights (Fuzzy Scoring)
    if (!bestFont) {
        var targetFF = ff.toLowerCase().replace(/\s+/g, "");
        var ffs = ff.toLowerCase().split(/\s+/);
        
        var bestScore = 0;
        var fonts = app.textFonts;
        for (var i = 0; i < fonts.length; i++) {
            var tf = fonts[i];
            try {
                var nameStr = (tf.name || "").toLowerCase();
                var familyStr = (tf.family || "").toLowerCase();
                var styleStr = (tf.style || "").toLowerCase().replace(/\s+/g, "");
                
                var score = 0;
                
                // --- 1. Style match ---
                var styleMatch = false;
                if (styleStr === targetFSLower) { styleMatch = true; score += 50; }
                else if (nameStr.indexOf("-" + targetFSLower) !== -1) { styleMatch = true; score += 40; }
                else if (nameStr.indexOf(targetFSLower) !== -1) { styleMatch = true; score += 20; }
                else if (isRegular && (styleStr === "regular" || styleStr === "normal" || styleStr === "book" || styleStr === "roman" || styleStr === "" || nameStr === targetFF)) {
                    styleMatch = true; score += 30;
                }
                
                if (!styleMatch) continue;

                // --- 2. Family match ---
                var familyNoSpace = familyStr.replace(/\s+/g, "");
                if (familyNoSpace === targetFF) score += 50;
                else if (nameStr.indexOf(targetFF) !== -1) score += 40;
                else {
                    var missingCoreWord = false;
                    for (var w=0; w < ffs.length; w++) {
                        var word = ffs[w];
                        if (word === "variable" || word === "var") continue;
                        if (familyStr.indexOf(word) === -1 && nameStr.indexOf(word) === -1) {
                            missingCoreWord = true;
                            break;
                        }
                    }
                    if (missingCoreWord) continue;
                    score += 10;
                }
                
                if (score > bestScore) {
                    bestScore = score;
                    bestFont = tf;
                }
            } catch(e) {}
        }
    }

    FONT_CACHE[cacheKey] = bestFont;
    return bestFont;
}

try {
    main();
} catch(e) {
    _logLines.push("CRITICAL ERROR: " + e.message + " at line " + e.line);
} finally {
    try {
        var logFile = new File(Folder.desktop + "/figma_to_ai_log.txt");
        logFile.open("w");
        logFile.write(_logLines.join("\r\n"));
        logFile.close();
        alert("Debug log saved to:\n" + logFile.fsName + "\n\nPlease upload this file in the chat!");
    } catch(err) {
        alert("Failed to save log file to desktop.");
    }
}
