(function(g) {
  'use strict';
  const ITEMS = [
  {
    "dexId": 25,
    "formKey": "25:christmas",
    "name": "Pikachu Ông Già Noel",
    "baseName": "Pikachu",
    "damage": 23000,
    "thumb": "assets/christmas/thumb-25.png",
    "modelUrl": "3D/pokemon/su-kien/christmas/025_christmas_pikachu.glb",
    "height": 0.47076,
    "stats": {
      "hp": 35,
      "atk": 55,
      "def": 40,
      "spa": 50,
      "spd": 50,
      "spe": 90
    },
    "types": [
      "electric"
    ]
  },
  {
    "dexId": 133,
    "formKey": "133:christmas",
    "name": "Eevee Tuần Lộc Đỏ",
    "baseName": "Eevee",
    "damage": 57500,
    "thumb": "assets/christmas/thumb-133.png",
    "modelUrl": "3D/pokemon/su-kien/christmas/133_christmas_eevee.glb",
    "height": 0.34268,
    "stats": {
      "hp": 55,
      "atk": 55,
      "def": 50,
      "spa": 45,
      "spd": 65,
      "spe": 55
    },
    "types": [
      "normal"
    ]
  },
  {
    "dexId": 39,
    "formKey": "39:christmas",
    "name": "Jigglypuff Hát Thánh Ca",
    "baseName": "Jigglypuff",
    "damage": 115000,
    "thumb": "assets/christmas/thumb-39.png",
    "modelUrl": "3D/pokemon/su-kien/christmas/039_christmas_jigglypuff.glb",
    "height": 0.58244,
    "stats": {
      "hp": 115,
      "atk": 45,
      "def": 20,
      "spa": 45,
      "spd": 25,
      "spe": 20
    },
    "types": [
      "normal",
      "fairy"
    ]
  },
  {
    "dexId": 54,
    "formKey": "54:christmas",
    "name": "Psyduck Khăn Len Noel",
    "baseName": "Psyduck",
    "damage": 230000,
    "thumb": "assets/christmas/thumb-54.png",
    "modelUrl": "3D/pokemon/su-kien/christmas/054_christmas_psyduck.glb",
    "height": 1.02548,
    "stats": {
      "hp": 50,
      "atk": 52,
      "def": 48,
      "spa": 65,
      "spd": 50,
      "spe": 55
    },
    "types": [
      "water"
    ]
  },
  {
    "dexId": 501,
    "formKey": "501:christmas",
    "name": "Oshawott Quý Ông Tuyết",
    "baseName": "Oshawott",
    "damage": 460000,
    "thumb": "assets/christmas/thumb-501.png",
    "modelUrl": "3D/pokemon/su-kien/christmas/501_christmas_oshawott.glb",
    "height": 0.48977,
    "stats": {
      "hp": 55,
      "atk": 55,
      "def": 45,
      "spa": 63,
      "spd": 45,
      "spe": 45
    },
    "types": [
      "water"
    ]
  },
  {
    "dexId": 613,
    "formKey": "613:christmas",
    "name": "Cubchoo Gấu Giao Quà",
    "baseName": "Cubchoo",
    "damage": 1610000,
    "thumb": "assets/christmas/thumb-613.png",
    "modelUrl": "3D/pokemon/su-kien/christmas/613_christmas_cubchoo.glb",
    "height": 0.49299,
    "stats": {
      "hp": 55,
      "atk": 70,
      "def": 40,
      "spa": 60,
      "spd": 40,
      "spe": 40
    },
    "types": [
      "ice"
    ]
  },
  {
    "dexId": 906,
    "formKey": "906:christmas",
    "name": "Sprigatito Mèo Tuyết",
    "baseName": "Sprigatito",
    "damage": 2530000,
    "thumb": "assets/christmas/thumb-906.png",
    "modelUrl": "3D/pokemon/su-kien/christmas/906_christmas_sprigatito.glb",
    "height": 0.43156,
    "stats": {
      "hp": 40,
      "atk": 61,
      "def": 54,
      "spa": 45,
      "spd": 45,
      "spe": 65
    },
    "types": [
      "grass"
    ]
  },
  {
    "dexId": 778,
    "formKey": "778:christmas",
    "name": "Mimikyu Cây Thông Đèn",
    "baseName": "Mimikyu",
    "damage": 3680000,
    "thumb": "assets/christmas/thumb-778.png",
    "modelUrl": "3D/pokemon/su-kien/christmas/778_christmas_mimikyu.glb",
    "height": 0.58015,
    "stats": {
      "hp": 55,
      "atk": 90,
      "def": 80,
      "spa": 50,
      "spd": 105,
      "spe": 96
    },
    "types": [
      "ghost",
      "fairy"
    ]
  },
  {
    "dexId": 700,
    "formKey": "700:christmas",
    "name": "Sylveon Công Chúa Tuyết",
    "baseName": "Sylveon",
    "damage": 5520000,
    "thumb": "assets/christmas/thumb-700.png",
    "modelUrl": "3D/pokemon/su-kien/christmas/700_christmas_sylveon.glb",
    "height": 0.97542,
    "stats": {
      "hp": 95,
      "atk": 65,
      "def": 65,
      "spa": 110,
      "spd": 130,
      "spe": 60
    },
    "types": [
      "fairy"
    ]
  },
  {
    "dexId": 151,
    "formKey": "151:christmas",
    "name": "Mew Tiên Sao Giáng Sinh",
    "baseName": "Mew",
    "damage": 9200000,
    "thumb": "assets/christmas/thumb-151.png",
    "modelUrl": "3D/pokemon/su-kien/christmas/151_christmas_mew.glb",
    "height": 0.46599,
    "stats": {
      "hp": 100,
      "atk": 100,
      "def": 100,
      "spa": 100,
      "spd": 100,
      "spe": 100
    },
    "types": [
      "psychic"
    ]
  }
];
  g.PKM_CHRISTMAS = { id: 'christmas-2026', title: 'Đêm Noel', startsAt: Date.parse('2026-12-19T00:00:00+07:00'), endsAt: Date.parse('2027-01-01T00:00:00+07:00'), ITEMS };
})(typeof window !== 'undefined' ? window : globalThis);
