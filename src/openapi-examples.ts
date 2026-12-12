export const responseExamples: Record<string, unknown> = {
  "healthExample": {
    "status": "ok",
    "version": "1.4.0"
  },
  "parseExample": {
    "count": 6,
    "size_per_item": 330,
    "unit": "ml",
    "dimension": "volume",
    "total_base": 1980,
    "base_unit": "ml",
    "locale": "en"
  },
  "dealExample": {
    "deal": "bxgy:2,1",
    "quantity": 3,
    "accounting_precision": 2,
    "accounting_total_exact": "5.00",
    "total_exact": "5.00",
    "effective_price_per_pack_exact": "5/3",
    "original_price": 2.5,
    "total": 5,
    "effective_price_per_pack": 1.67,
    "formatted_total": "5.00",
    "formatted_effective_price": "1.67",
    "currency": null,
    "locale": "en"
  },
  "unitsExample": {
    "base_units": {
      "mass": "g",
      "volume": "ml",
      "count": "item",
      "length": "m",
      "area": "m2",
      "data": "B",
      "energy": "Wh",
      "time": "h"
    },
    "units": [
      {
        "id": "mg",
        "name": "Milligram",
        "symbol": "mg",
        "dimension": "mass",
        "factor": 0.001,
        "system": "metric",
        "regions": [],
        "source": "BIPM SI Brochure",
        "source_url": "https://www.bipm.org/en/publications/si-brochure",
        "aliases": [
          "milligram",
          "milligrams",
          "毫克",
          "ミリグラム",
          "밀리그램",
          "มิลลิกรัม",
          "миллиграмм",
          "мг",
          "ملغ",
          "मिलीग्राम",
          "miligramos",
          "milligramme",
          "milligrammes",
          "Milligramm",
          "milligrammi",
          "miligram"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "0.001"
      },
      {
        "id": "g",
        "name": "Gram",
        "symbol": "g",
        "dimension": "mass",
        "factor": 1,
        "system": "metric",
        "regions": [],
        "source": "BIPM SI Brochure",
        "source_url": "https://www.bipm.org/en/publications/si-brochure",
        "aliases": [
          "gram",
          "grams",
          "gr",
          "克",
          "公克",
          "グラム",
          "그램",
          "กรัม",
          "gam",
          "грамм",
          "г",
          "грам",
          "غرام",
          "جرام",
          "ग्राम",
          "gramos",
          "gramo",
          "grammo",
          "грамма",
          "граммов",
          "грами",
          "грамів",
          "grama",
          "gramas",
          "gramme",
          "grammes",
          "Gramm",
          "grammi",
          "gramy",
          "gramów"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "1"
      },
      {
        "id": "kg",
        "name": "Kilogram",
        "symbol": "kg",
        "dimension": "mass",
        "factor": 1000,
        "system": "metric",
        "regions": [],
        "source": "BIPM SI Brochure",
        "source_url": "https://www.bipm.org/en/publications/si-brochure",
        "aliases": [
          "kilogram",
          "kilograms",
          "kilo",
          "kilos",
          "公斤",
          "千克",
          "キログラム",
          "キロ",
          "킬로그램",
          "กก.",
          "กิโลกรัม",
          "กิโล",
          "килограмм",
          "кг",
          "кілограм",
          "كغ",
          "كيلوغرام",
          "किलोग्राम",
          "किलो",
          "kilogramos",
          "kilogramo",
          "kilôgam",
          "kilogam",
          "ký",
          "килограмма",
          "килограммов",
          "кілограма",
          "кілограмів",
          "كيلوجرام",
          "كجم",
          "quilograma",
          "quilogramas",
          "kilogramme",
          "kilogrammes",
          "Kilogramm",
          "chilogrammo",
          "chilogrammi",
          "kilogramy",
          "kilogramów"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "1000"
      },
      {
        "id": "t",
        "name": "Tonne",
        "symbol": "t",
        "dimension": "mass",
        "factor": 1000000,
        "system": "metric",
        "regions": [],
        "source": "BIPM SI Brochure",
        "source_url": "https://www.bipm.org/en/publications/si-brochure",
        "aliases": [
          "tonne",
          "tonnes",
          "metric ton",
          "metric tons",
          "ton",
          "tons",
          "公吨",
          "公噸",
          "ตัน",
          "тонна",
          "トン"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "1000000"
      },
      {
        "id": "oz",
        "name": "Avoirdupois ounce",
        "symbol": "oz",
        "dimension": "mass",
        "factor": 28.34952313,
        "system": "us",
        "regions": [],
        "source": "NIST Handbook 44, Appendix C",
        "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
        "aliases": [
          "ounce",
          "ounces",
          "온스",
          "ออนซ์",
          "унция",
          "onzas"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "28.349523125"
      },
      {
        "id": "lb",
        "name": "Avoirdupois pound",
        "symbol": "lb",
        "dimension": "mass",
        "factor": 453.59237,
        "system": "us",
        "regions": [],
        "source": "NIST Handbook 44, Appendix C",
        "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
        "aliases": [
          "lbs",
          "pound",
          "pounds"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "453.59237"
      },
      {
        "id": "st",
        "name": "Stone",
        "symbol": "st",
        "dimension": "mass",
        "factor": 6350.29318,
        "system": "imperial",
        "regions": [
          "GB",
          "IE"
        ],
        "source": "NIST Handbook 44, Appendix C",
        "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
        "aliases": [
          "stone",
          "stones"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "6350.29318"
      },
      {
        "id": "quintal",
        "name": "Metric quintal",
        "symbol": "q",
        "dimension": "mass",
        "factor": 100000,
        "system": "metric",
        "regions": [],
        "source": "BIPM SI Brochure",
        "source_url": "https://www.bipm.org/en/publications/si-brochure",
        "aliases": [
          "quintals",
          "metric quintal",
          "centner"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "100000"
      },
      {
        "id": "carat",
        "name": "Metric carat",
        "symbol": "ct",
        "dimension": "mass",
        "factor": 0.2,
        "system": "metric",
        "regions": [],
        "source": "BIPM SI Brochure",
        "source_url": "https://www.bipm.org/en/publications/si-brochure",
        "aliases": [
          "carats",
          "metric carat",
          "карат",
          "カラット",
          "克拉"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "0.2"
      },
      {
        "id": "grain",
        "name": "Grain",
        "symbol": "gn",
        "dimension": "mass",
        "factor": 0.06479891,
        "system": "us",
        "regions": [],
        "source": "NIST Handbook 44, Appendix C",
        "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
        "aliases": [
          "grains"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "0.06479891"
      },
      {
        "id": "dram",
        "name": "Avoirdupois dram",
        "symbol": "dr",
        "dimension": "mass",
        "factor": 1.771845195,
        "system": "us",
        "regions": [],
        "source": "NIST Handbook 44, Appendix C",
        "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
        "aliases": [
          "drams"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "1.7718451953125"
      },
      {
        "id": "short_ton",
        "name": "US short ton",
        "symbol": "ton (US)",
        "dimension": "mass",
        "factor": 907184.74,
        "system": "us",
        "regions": [
          "US"
        ],
        "source": "NIST Handbook 44, Appendix C",
        "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
        "aliases": [
          "short ton",
          "short tons",
          "ton",
          "tons"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "907184.74"
      },
      {
        "id": "long_ton",
        "name": "Imperial long ton",
        "symbol": "ton (UK)",
        "dimension": "mass",
        "factor": 1016046.909,
        "system": "imperial",
        "regions": [
          "GB",
          "IE"
        ],
        "source": "NIST Handbook 44, Appendix C",
        "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
        "aliases": [
          "long ton",
          "long tons",
          "ton",
          "tons"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "1016046.9088"
      },
      {
        "id": "cwt_us",
        "name": "US hundredweight",
        "symbol": "cwt (US)",
        "dimension": "mass",
        "factor": 45359.237,
        "system": "us",
        "regions": [
          "US"
        ],
        "source": "NIST Handbook 44, Appendix C",
        "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
        "aliases": [
          "us cwt",
          "us hundredweight",
          "hundredweight",
          "cwt"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "45359.237"
      },
      {
        "id": "cwt_uk",
        "name": "Imperial hundredweight",
        "symbol": "cwt (UK)",
        "dimension": "mass",
        "factor": 50802.34544,
        "system": "imperial",
        "regions": [
          "GB",
          "IE"
        ],
        "source": "NIST Handbook 44, Appendix C",
        "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
        "aliases": [
          "uk cwt",
          "uk hundredweight",
          "hundredweight",
          "cwt"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "50802.34544"
      },
      {
        "id": "ozt",
        "name": "Troy ounce",
        "symbol": "oz t",
        "dimension": "mass",
        "factor": 31.1034768,
        "system": "troy",
        "regions": [],
        "source": "NIST Handbook 44, Appendix C",
        "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
        "aliases": [
          "troy oz",
          "troy ounce",
          "troy ounces"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "31.1034768"
      },
      {
        "id": "dwt",
        "name": "Pennyweight",
        "symbol": "dwt",
        "dimension": "mass",
        "factor": 1.55517384,
        "system": "troy",
        "regions": [],
        "source": "NIST Handbook 44, Appendix C",
        "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
        "aliases": [
          "pennyweights"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "1.55517384"
      },
      {
        "id": "lb_troy",
        "name": "Troy pound",
        "symbol": "lb t",
        "dimension": "mass",
        "factor": 373.2417216,
        "system": "troy",
        "regions": [],
        "source": "NIST Handbook 44, Appendix C",
        "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
        "aliases": [
          "troy lb",
          "troy pound",
          "troy pounds"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "373.2417216"
      },
      {
        "id": "jin_cn",
        "name": "Chinese market jin",
        "symbol": "斤",
        "dimension": "mass",
        "factor": 500,
        "system": "traditional",
        "regions": [
          "CN"
        ],
        "source": "PRC 1959 market-system reform; published conversion tables",
        "source_url": "https://tzsz.zjtz.gov.cn/art/2019/1/16/art_1229206646_54282587.html",
        "aliases": [
          "斤",
          "市斤",
          "jin",
          "kin",
          "catty",
          "catties"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "500"
      },
      {
        "id": "liang_cn",
        "name": "Chinese market liang",
        "symbol": "两",
        "dimension": "mass",
        "factor": 50,
        "system": "traditional",
        "regions": [
          "CN"
        ],
        "source": "PRC 1959 market-system reform; published conversion tables",
        "source_url": "https://tzsz.zjtz.gov.cn/art/2019/1/16/art_1229206646_54282587.html",
        "aliases": [
          "两",
          "兩",
          "市两",
          "市兩",
          "liang",
          "tael",
          "taels"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "50"
      },
      {
        "id": "qian_cn",
        "name": "Chinese market qian",
        "symbol": "钱",
        "dimension": "mass",
        "factor": 5,
        "system": "traditional",
        "regions": [
          "CN"
        ],
        "source": "PRC 1959 market-system reform; published conversion tables",
        "source_url": "https://tzsz.zjtz.gov.cn/art/2019/1/16/art_1229206646_54282587.html",
        "aliases": [
          "钱",
          "錢",
          "qian",
          "mace",
          "maces"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "5"
      },
      {
        "id": "mace_hk",
        "name": "Hong Kong mace",
        "symbol": "錢 (HK)",
        "dimension": "mass",
        "factor": 3.779936375,
        "system": "traditional",
        "regions": [
          "HK"
        ],
        "source": "Hong Kong Cap. 68, Schedule 2",
        "source_url": "https://www.elegislation.gov.hk/hk/cap68",
        "aliases": [
          "mace",
          "maces",
          "钱",
          "錢",
          "qian"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "604.78982/160"
      },
      {
        "id": "mace_mo",
        "name": "Macao statutory mace",
        "symbol": "錢 (MO)",
        "dimension": "mass",
        "factor": 3.779931,
        "system": "traditional",
        "regions": [
          "MO"
        ],
        "source": "Macao Law 14/92/M, Annex III (2024 republication)",
        "source_url": "https://bo.dsaj.gov.mo/bo/i/2025/01/lei26.asp?printer=1",
        "aliases": [
          "mace",
          "maces",
          "钱",
          "錢",
          "qian"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "3.779931"
      },
      {
        "id": "qian_tw",
        "name": "Taiwan qian",
        "symbol": "台錢",
        "dimension": "mass",
        "factor": 3.75,
        "system": "traditional",
        "regions": [
          "TW"
        ],
        "source": "Taiwan BSMI scale verification rules §4.8",
        "source_url": "https://www.bsmi.gov.tw/wSite/public/Data/f1661412782972.PDF",
        "aliases": [
          "台錢",
          "台钱",
          "臺錢",
          "钱",
          "錢",
          "qian",
          "mace",
          "maces"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "3.75"
      },
      {
        "id": "catty_hk",
        "name": "Hong Kong catty",
        "symbol": "斤 (HK)",
        "dimension": "mass",
        "factor": 604.78982,
        "system": "traditional",
        "regions": [
          "HK"
        ],
        "source": "Hong Kong Cap. 68, Schedule 2",
        "source_url": "https://www.elegislation.gov.hk/hk/cap68",
        "aliases": [
          "catty",
          "catties",
          "斤",
          "司馬斤",
          "司马斤",
          "jin",
          "kin",
          "kan"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "604.78982"
      },
      {
        "id": "tael_hk",
        "name": "Hong Kong tael",
        "symbol": "兩 (HK)",
        "dimension": "mass",
        "factor": 37.79936375,
        "system": "traditional",
        "regions": [
          "HK"
        ],
        "source": "Hong Kong Cap. 68, Schedule 2",
        "source_url": "https://www.elegislation.gov.hk/hk/cap68",
        "aliases": [
          "tael",
          "taels",
          "兩",
          "两",
          "liang"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "604.78982/16"
      },
      {
        "id": "catty_mo",
        "name": "Macao catty",
        "symbol": "斤 (MO)",
        "dimension": "mass",
        "factor": 604.78982,
        "system": "traditional",
        "regions": [
          "MO"
        ],
        "source": "Macao Law 14/92/M, Annex III (2024 republication)",
        "source_url": "https://bo.dsaj.gov.mo/bo/i/2025/01/lei26.asp?printer=1",
        "aliases": [
          "catty",
          "catties",
          "斤",
          "jin",
          "kin",
          "kan"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "604.78982"
      },
      {
        "id": "tael_mo",
        "name": "Macao statutory tael",
        "symbol": "兩 (MO)",
        "dimension": "mass",
        "factor": 37.79931,
        "system": "traditional",
        "regions": [
          "MO"
        ],
        "source": "Macao Law 14/92/M, Annex III (2024 republication)",
        "source_url": "https://bo.dsaj.gov.mo/bo/i/2025/01/lei26.asp?printer=1",
        "aliases": [
          "tael",
          "taels",
          "兩",
          "两",
          "liang"
        ],
        "colloquial": false,
        "notes": "Uses the decimal value printed in Annex III; it differs from the Hong Kong catty/16 definition.",
        "factor_exact": "37.79931"
      },
      {
        "id": "picul",
        "name": "Hong Kong and Macao picul",
        "symbol": "擔",
        "dimension": "mass",
        "factor": 60478.982,
        "system": "traditional",
        "regions": [
          "HK",
          "MO"
        ],
        "source": "Hong Kong Cap. 68, Schedule 2",
        "source_url": "https://www.elegislation.gov.hk/hk/cap68",
        "aliases": [
          "piculs",
          "担",
          "擔"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "60478.982"
      },
      {
        "id": "jin_tw",
        "name": "Taiwan jin",
        "symbol": "台斤",
        "dimension": "mass",
        "factor": 600,
        "system": "traditional",
        "regions": [
          "TW"
        ],
        "source": "Taiwan BSMI scale verification rules §4.8",
        "source_url": "https://www.bsmi.gov.tw/wSite/public/Data/f1661412782972.PDF",
        "aliases": [
          "台斤",
          "臺斤",
          "斤",
          "jin",
          "kin",
          "catty",
          "catties"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "600"
      },
      {
        "id": "liang_tw",
        "name": "Taiwan liang",
        "symbol": "台兩",
        "dimension": "mass",
        "factor": 37.5,
        "system": "traditional",
        "regions": [
          "TW"
        ],
        "source": "Taiwan BSMI scale verification rules §4.8",
        "source_url": "https://www.bsmi.gov.tw/wSite/public/Data/f1661412782972.PDF",
        "aliases": [
          "台兩",
          "台两",
          "臺兩",
          "兩",
          "两",
          "liang",
          "tael",
          "taels"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "37.5"
      },
      {
        "id": "kan_jp",
        "name": "Japanese kan",
        "symbol": "貫",
        "dimension": "mass",
        "factor": 3750,
        "system": "traditional",
        "regions": [
          "JP"
        ],
        "source": "Japan Measurement Law Enforcement Law 1951, Arts. 4–5 (historical)",
        "source_url": "https://jahis.law.nagoya-u.ac.jp/lawdb/l/326a0208en",
        "aliases": [
          "kan",
          "貫",
          "貫目"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "3750"
      },
      {
        "id": "monme",
        "name": "Japanese monme",
        "symbol": "匁",
        "dimension": "mass",
        "factor": 3.75,
        "system": "traditional",
        "regions": [
          "JP"
        ],
        "source": "Japan Measurement Law Enforcement Law 1951, Arts. 4–5 (historical)",
        "source_url": "https://jahis.law.nagoya-u.ac.jp/lawdb/l/326a0208en",
        "aliases": [
          "momme",
          "monme",
          "匁"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "3.75"
      },
      {
        "id": "kin_jp",
        "name": "Japanese kin",
        "symbol": "斤 (JP)",
        "dimension": "mass",
        "factor": 600,
        "system": "traditional",
        "regions": [
          "JP"
        ],
        "source": "Japan Measurement Law Enforcement Law 1951, Arts. 4–5 (historical)",
        "source_url": "https://jahis.law.nagoya-u.ac.jp/lawdb/l/326a0208en",
        "aliases": [
          "kin",
          "斤",
          "jin",
          "catty",
          "catties"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "600"
      },
      {
        "id": "geun",
        "name": "Korean geun",
        "symbol": "근",
        "dimension": "mass",
        "factor": 600,
        "system": "traditional",
        "regions": [
          "KR"
        ],
        "source": "Korea published traditional weight conversion table",
        "source_url": "https://www.law.go.kr/LSW/flDownload.do?flSeq=171119123",
        "aliases": [
          "근",
          "斤",
          "geun",
          "jin",
          "kin",
          "catty",
          "catties"
        ],
        "colloquial": false,
        "notes": "Fixed 600 g convention; product-specific vegetable geun sizes are not inferred.",
        "factor_exact": "600"
      },
      {
        "id": "don",
        "name": "Korean don",
        "symbol": "돈",
        "dimension": "mass",
        "factor": 3.75,
        "system": "traditional",
        "regions": [
          "KR"
        ],
        "source": "Korea published traditional weight conversion table",
        "source_url": "https://www.law.go.kr/LSW/flDownload.do?flSeq=171119123",
        "aliases": [
          "돈",
          "don"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "3.75"
      },
      {
        "id": "gwan",
        "name": "Korean gwan",
        "symbol": "관",
        "dimension": "mass",
        "factor": 3750,
        "system": "traditional",
        "regions": [
          "KR"
        ],
        "source": "Korea published traditional weight conversion table",
        "source_url": "https://www.law.go.kr/LSW/flDownload.do?flSeq=171119123",
        "aliases": [
          "관",
          "gwan"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "3750"
      },
      {
        "id": "tola",
        "name": "Standard Indian tola",
        "symbol": "tola",
        "dimension": "mass",
        "factor": 11.6638038,
        "system": "traditional",
        "regions": [
          "IN",
          "PK",
          "BD",
          "NP"
        ],
        "source": "Maharashtra Gazetteer: standard tola = 180 grains",
        "source_url": "https://www.gazetteers.maharashtra.gov.in/cultural.maharashtra.gov.in/english/gazetteer/SATARA/bank_wt_measures.html",
        "aliases": [
          "tolas",
          "तोला"
        ],
        "colloquial": false,
        "notes": "Standard 180-grain tola; historical local variants are excluded.",
        "factor_exact": "11.6638038"
      },
      {
        "id": "kati_sg",
        "name": "Singapore statutory kati",
        "symbol": "kati (SG)",
        "dimension": "mass",
        "factor": 604.8,
        "system": "traditional",
        "regions": [
          "SG"
        ],
        "source": "Singapore Weights and Measures Act 1975, Third Schedule",
        "source_url": "https://sso.agc.gov.sg/Act/WMA1975?ProvIds=Sc3-",
        "aliases": [
          "kati",
          "catty",
          "catties"
        ],
        "colloquial": false,
        "notes": "",
        "factor_exact": "604.8"
      },
      {
        "id": "tahil_sg",
        "name": "Singapore statutory tahil",
        "symbol": "tahil (SG)",
        "dimension": "mass",
        "factor": 37.7994,
        "system": "traditional",
        "regions": [
          "SG"
        ],
        "source": "Singapore Weights and Measures Act 1975, Third Schedule",
        "source_url": "https://sso.agc.gov.sg/Act/WMA1975?ProvIds=Sc3-",
        "aliases": [
          "tahil",
          "tael",
          "taels",
          "兩",
          "两",
          "liang"
        ],
        "colloquial": false,
        "notes": "Uses the separately listed statutory decimal, not kati/16.",
        "factor_exact": "37.7994"
      },
      {
        "id": "ons",
        "name": "Metric market ons",
        "symbol": "ons",
        "dimension": "mass",
        "factor": 100,
        "system": "traditional",
        "regions": [
          "NL",
          "ID"
        ],
        "source": "KBBI: metric ons (colloquial)",
        "source_url": "https://kbbi.kemendikdasmen.go.id/entri/ons",
        "aliases": [
          "ons"
        ],
        "colloquial": true,
        "notes": "",
        "factor_exact": "100"
      },
      {
        "id": "pond_metric",
        "name": "Metric market pound",
        "symbol": "Pfund",
        "dimension": "mass",
        "factor": 500,
        "system": "traditional",
        "regions": [
          "NL",
          "DE",
          "ID"
        ],
        "source": "Duden: modern metric Pfund (colloquial)",
        "source_url": "https://www.duden.de/rechtschreibung/Pfund",
        "aliases": [
          "pond",
          "Pfund",
          "pon"
        ],
        "colloquial": true,
        "notes": "",
        "factor_exact": "500"
      },
      {
        "id": "khit",
        "name": "Thai market khit",
        "symbol": "ขีด",
        "dimension": "mass",
        "factor": 100,
        "system": "traditional",
        "regions": [
          "TH"
        ],
        "source": "Thai government published market-unit conversion",
        "source_url": "https://www.opsmoac.go.th/chiangmai-manual-files-462891791799",
        "aliases": [
          "ขีด",
          "khit",
          "kheet"
        ],
        "colloquial": true,
        "notes": "",
        "factor_exact": "100"
      }
    ],
    "locale": "en",
    "groups": [
      {
        "dimension": "mass",
        "label": "Mass",
        "units": [
          {
            "id": "mg",
            "name": "Milligram",
            "symbol": "mg",
            "dimension": "mass",
            "factor": 0.001,
            "system": "metric",
            "regions": [],
            "source": "BIPM SI Brochure",
            "source_url": "https://www.bipm.org/en/publications/si-brochure",
            "aliases": [
              "milligram",
              "milligrams",
              "毫克",
              "ミリグラム",
              "밀리그램",
              "มิลลิกรัม",
              "миллиграмм",
              "мг",
              "ملغ",
              "मिलीग्राम",
              "miligramos",
              "milligramme",
              "milligrammes",
              "Milligramm",
              "milligrammi",
              "miligram"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "0.001"
          },
          {
            "id": "g",
            "name": "Gram",
            "symbol": "g",
            "dimension": "mass",
            "factor": 1,
            "system": "metric",
            "regions": [],
            "source": "BIPM SI Brochure",
            "source_url": "https://www.bipm.org/en/publications/si-brochure",
            "aliases": [
              "gram",
              "grams",
              "gr",
              "克",
              "公克",
              "グラム",
              "그램",
              "กรัม",
              "gam",
              "грамм",
              "г",
              "грам",
              "غرام",
              "جرام",
              "ग्राम",
              "gramos",
              "gramo",
              "grammo",
              "грамма",
              "граммов",
              "грами",
              "грамів",
              "grama",
              "gramas",
              "gramme",
              "grammes",
              "Gramm",
              "grammi",
              "gramy",
              "gramów"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "1"
          },
          {
            "id": "kg",
            "name": "Kilogram",
            "symbol": "kg",
            "dimension": "mass",
            "factor": 1000,
            "system": "metric",
            "regions": [],
            "source": "BIPM SI Brochure",
            "source_url": "https://www.bipm.org/en/publications/si-brochure",
            "aliases": [
              "kilogram",
              "kilograms",
              "kilo",
              "kilos",
              "公斤",
              "千克",
              "キログラム",
              "キロ",
              "킬로그램",
              "กก.",
              "กิโลกรัม",
              "กิโล",
              "килограмм",
              "кг",
              "кілограм",
              "كغ",
              "كيلوغرام",
              "किलोग्राम",
              "किलो",
              "kilogramos",
              "kilogramo",
              "kilôgam",
              "kilogam",
              "ký",
              "килограмма",
              "килограммов",
              "кілограма",
              "кілограмів",
              "كيلوجرام",
              "كجم",
              "quilograma",
              "quilogramas",
              "kilogramme",
              "kilogrammes",
              "Kilogramm",
              "chilogrammo",
              "chilogrammi",
              "kilogramy",
              "kilogramów"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "1000"
          },
          {
            "id": "t",
            "name": "Tonne",
            "symbol": "t",
            "dimension": "mass",
            "factor": 1000000,
            "system": "metric",
            "regions": [],
            "source": "BIPM SI Brochure",
            "source_url": "https://www.bipm.org/en/publications/si-brochure",
            "aliases": [
              "tonne",
              "tonnes",
              "metric ton",
              "metric tons",
              "ton",
              "tons",
              "公吨",
              "公噸",
              "ตัน",
              "тонна",
              "トン"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "1000000"
          },
          {
            "id": "oz",
            "name": "Avoirdupois ounce",
            "symbol": "oz",
            "dimension": "mass",
            "factor": 28.34952313,
            "system": "us",
            "regions": [],
            "source": "NIST Handbook 44, Appendix C",
            "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
            "aliases": [
              "ounce",
              "ounces",
              "온스",
              "ออนซ์",
              "унция",
              "onzas"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "28.349523125"
          },
          {
            "id": "lb",
            "name": "Avoirdupois pound",
            "symbol": "lb",
            "dimension": "mass",
            "factor": 453.59237,
            "system": "us",
            "regions": [],
            "source": "NIST Handbook 44, Appendix C",
            "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
            "aliases": [
              "lbs",
              "pound",
              "pounds"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "453.59237"
          },
          {
            "id": "st",
            "name": "Stone",
            "symbol": "st",
            "dimension": "mass",
            "factor": 6350.29318,
            "system": "imperial",
            "regions": [
              "GB",
              "IE"
            ],
            "source": "NIST Handbook 44, Appendix C",
            "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
            "aliases": [
              "stone",
              "stones"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "6350.29318"
          },
          {
            "id": "quintal",
            "name": "Metric quintal",
            "symbol": "q",
            "dimension": "mass",
            "factor": 100000,
            "system": "metric",
            "regions": [],
            "source": "BIPM SI Brochure",
            "source_url": "https://www.bipm.org/en/publications/si-brochure",
            "aliases": [
              "quintals",
              "metric quintal",
              "centner"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "100000"
          },
          {
            "id": "carat",
            "name": "Metric carat",
            "symbol": "ct",
            "dimension": "mass",
            "factor": 0.2,
            "system": "metric",
            "regions": [],
            "source": "BIPM SI Brochure",
            "source_url": "https://www.bipm.org/en/publications/si-brochure",
            "aliases": [
              "carats",
              "metric carat",
              "карат",
              "カラット",
              "克拉"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "0.2"
          },
          {
            "id": "grain",
            "name": "Grain",
            "symbol": "gn",
            "dimension": "mass",
            "factor": 0.06479891,
            "system": "us",
            "regions": [],
            "source": "NIST Handbook 44, Appendix C",
            "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
            "aliases": [
              "grains"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "0.06479891"
          },
          {
            "id": "dram",
            "name": "Avoirdupois dram",
            "symbol": "dr",
            "dimension": "mass",
            "factor": 1.771845195,
            "system": "us",
            "regions": [],
            "source": "NIST Handbook 44, Appendix C",
            "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
            "aliases": [
              "drams"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "1.7718451953125"
          },
          {
            "id": "short_ton",
            "name": "US short ton",
            "symbol": "ton (US)",
            "dimension": "mass",
            "factor": 907184.74,
            "system": "us",
            "regions": [
              "US"
            ],
            "source": "NIST Handbook 44, Appendix C",
            "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
            "aliases": [
              "short ton",
              "short tons",
              "ton",
              "tons"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "907184.74"
          },
          {
            "id": "long_ton",
            "name": "Imperial long ton",
            "symbol": "ton (UK)",
            "dimension": "mass",
            "factor": 1016046.909,
            "system": "imperial",
            "regions": [
              "GB",
              "IE"
            ],
            "source": "NIST Handbook 44, Appendix C",
            "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
            "aliases": [
              "long ton",
              "long tons",
              "ton",
              "tons"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "1016046.9088"
          },
          {
            "id": "cwt_us",
            "name": "US hundredweight",
            "symbol": "cwt (US)",
            "dimension": "mass",
            "factor": 45359.237,
            "system": "us",
            "regions": [
              "US"
            ],
            "source": "NIST Handbook 44, Appendix C",
            "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
            "aliases": [
              "us cwt",
              "us hundredweight",
              "hundredweight",
              "cwt"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "45359.237"
          },
          {
            "id": "cwt_uk",
            "name": "Imperial hundredweight",
            "symbol": "cwt (UK)",
            "dimension": "mass",
            "factor": 50802.34544,
            "system": "imperial",
            "regions": [
              "GB",
              "IE"
            ],
            "source": "NIST Handbook 44, Appendix C",
            "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
            "aliases": [
              "uk cwt",
              "uk hundredweight",
              "hundredweight",
              "cwt"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "50802.34544"
          },
          {
            "id": "ozt",
            "name": "Troy ounce",
            "symbol": "oz t",
            "dimension": "mass",
            "factor": 31.1034768,
            "system": "troy",
            "regions": [],
            "source": "NIST Handbook 44, Appendix C",
            "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
            "aliases": [
              "troy oz",
              "troy ounce",
              "troy ounces"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "31.1034768"
          },
          {
            "id": "dwt",
            "name": "Pennyweight",
            "symbol": "dwt",
            "dimension": "mass",
            "factor": 1.55517384,
            "system": "troy",
            "regions": [],
            "source": "NIST Handbook 44, Appendix C",
            "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
            "aliases": [
              "pennyweights"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "1.55517384"
          },
          {
            "id": "lb_troy",
            "name": "Troy pound",
            "symbol": "lb t",
            "dimension": "mass",
            "factor": 373.2417216,
            "system": "troy",
            "regions": [],
            "source": "NIST Handbook 44, Appendix C",
            "source_url": "https://www.nist.gov/pml/owm/nist-handbook-44-current-edition",
            "aliases": [
              "troy lb",
              "troy pound",
              "troy pounds"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "373.2417216"
          },
          {
            "id": "jin_cn",
            "name": "Chinese market jin",
            "symbol": "斤",
            "dimension": "mass",
            "factor": 500,
            "system": "traditional",
            "regions": [
              "CN"
            ],
            "source": "PRC 1959 market-system reform; published conversion tables",
            "source_url": "https://tzsz.zjtz.gov.cn/art/2019/1/16/art_1229206646_54282587.html",
            "aliases": [
              "斤",
              "市斤",
              "jin",
              "kin",
              "catty",
              "catties"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "500"
          },
          {
            "id": "liang_cn",
            "name": "Chinese market liang",
            "symbol": "两",
            "dimension": "mass",
            "factor": 50,
            "system": "traditional",
            "regions": [
              "CN"
            ],
            "source": "PRC 1959 market-system reform; published conversion tables",
            "source_url": "https://tzsz.zjtz.gov.cn/art/2019/1/16/art_1229206646_54282587.html",
            "aliases": [
              "两",
              "兩",
              "市两",
              "市兩",
              "liang",
              "tael",
              "taels"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "50"
          },
          {
            "id": "qian_cn",
            "name": "Chinese market qian",
            "symbol": "钱",
            "dimension": "mass",
            "factor": 5,
            "system": "traditional",
            "regions": [
              "CN"
            ],
            "source": "PRC 1959 market-system reform; published conversion tables",
            "source_url": "https://tzsz.zjtz.gov.cn/art/2019/1/16/art_1229206646_54282587.html",
            "aliases": [
              "钱",
              "錢",
              "qian",
              "mace",
              "maces"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "5"
          },
          {
            "id": "mace_hk",
            "name": "Hong Kong mace",
            "symbol": "錢 (HK)",
            "dimension": "mass",
            "factor": 3.779936375,
            "system": "traditional",
            "regions": [
              "HK"
            ],
            "source": "Hong Kong Cap. 68, Schedule 2",
            "source_url": "https://www.elegislation.gov.hk/hk/cap68",
            "aliases": [
              "mace",
              "maces",
              "钱",
              "錢",
              "qian"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "604.78982/160"
          },
          {
            "id": "mace_mo",
            "name": "Macao statutory mace",
            "symbol": "錢 (MO)",
            "dimension": "mass",
            "factor": 3.779931,
            "system": "traditional",
            "regions": [
              "MO"
            ],
            "source": "Macao Law 14/92/M, Annex III (2024 republication)",
            "source_url": "https://bo.dsaj.gov.mo/bo/i/2025/01/lei26.asp?printer=1",
            "aliases": [
              "mace",
              "maces",
              "钱",
              "錢",
              "qian"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "3.779931"
          },
          {
            "id": "qian_tw",
            "name": "Taiwan qian",
            "symbol": "台錢",
            "dimension": "mass",
            "factor": 3.75,
            "system": "traditional",
            "regions": [
              "TW"
            ],
            "source": "Taiwan BSMI scale verification rules §4.8",
            "source_url": "https://www.bsmi.gov.tw/wSite/public/Data/f1661412782972.PDF",
            "aliases": [
              "台錢",
              "台钱",
              "臺錢",
              "钱",
              "錢",
              "qian",
              "mace",
              "maces"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "3.75"
          },
          {
            "id": "catty_hk",
            "name": "Hong Kong catty",
            "symbol": "斤 (HK)",
            "dimension": "mass",
            "factor": 604.78982,
            "system": "traditional",
            "regions": [
              "HK"
            ],
            "source": "Hong Kong Cap. 68, Schedule 2",
            "source_url": "https://www.elegislation.gov.hk/hk/cap68",
            "aliases": [
              "catty",
              "catties",
              "斤",
              "司馬斤",
              "司马斤",
              "jin",
              "kin",
              "kan"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "604.78982"
          },
          {
            "id": "tael_hk",
            "name": "Hong Kong tael",
            "symbol": "兩 (HK)",
            "dimension": "mass",
            "factor": 37.79936375,
            "system": "traditional",
            "regions": [
              "HK"
            ],
            "source": "Hong Kong Cap. 68, Schedule 2",
            "source_url": "https://www.elegislation.gov.hk/hk/cap68",
            "aliases": [
              "tael",
              "taels",
              "兩",
              "两",
              "liang"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "604.78982/16"
          },
          {
            "id": "catty_mo",
            "name": "Macao catty",
            "symbol": "斤 (MO)",
            "dimension": "mass",
            "factor": 604.78982,
            "system": "traditional",
            "regions": [
              "MO"
            ],
            "source": "Macao Law 14/92/M, Annex III (2024 republication)",
            "source_url": "https://bo.dsaj.gov.mo/bo/i/2025/01/lei26.asp?printer=1",
            "aliases": [
              "catty",
              "catties",
              "斤",
              "jin",
              "kin",
              "kan"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "604.78982"
          },
          {
            "id": "tael_mo",
            "name": "Macao statutory tael",
            "symbol": "兩 (MO)",
            "dimension": "mass",
            "factor": 37.79931,
            "system": "traditional",
            "regions": [
              "MO"
            ],
            "source": "Macao Law 14/92/M, Annex III (2024 republication)",
            "source_url": "https://bo.dsaj.gov.mo/bo/i/2025/01/lei26.asp?printer=1",
            "aliases": [
              "tael",
              "taels",
              "兩",
              "两",
              "liang"
            ],
            "colloquial": false,
            "notes": "Uses the decimal value printed in Annex III; it differs from the Hong Kong catty/16 definition.",
            "factor_exact": "37.79931"
          },
          {
            "id": "picul",
            "name": "Hong Kong and Macao picul",
            "symbol": "擔",
            "dimension": "mass",
            "factor": 60478.982,
            "system": "traditional",
            "regions": [
              "HK",
              "MO"
            ],
            "source": "Hong Kong Cap. 68, Schedule 2",
            "source_url": "https://www.elegislation.gov.hk/hk/cap68",
            "aliases": [
              "piculs",
              "担",
              "擔"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "60478.982"
          },
          {
            "id": "jin_tw",
            "name": "Taiwan jin",
            "symbol": "台斤",
            "dimension": "mass",
            "factor": 600,
            "system": "traditional",
            "regions": [
              "TW"
            ],
            "source": "Taiwan BSMI scale verification rules §4.8",
            "source_url": "https://www.bsmi.gov.tw/wSite/public/Data/f1661412782972.PDF",
            "aliases": [
              "台斤",
              "臺斤",
              "斤",
              "jin",
              "kin",
              "catty",
              "catties"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "600"
          },
          {
            "id": "liang_tw",
            "name": "Taiwan liang",
            "symbol": "台兩",
            "dimension": "mass",
            "factor": 37.5,
            "system": "traditional",
            "regions": [
              "TW"
            ],
            "source": "Taiwan BSMI scale verification rules §4.8",
            "source_url": "https://www.bsmi.gov.tw/wSite/public/Data/f1661412782972.PDF",
            "aliases": [
              "台兩",
              "台两",
              "臺兩",
              "兩",
              "两",
              "liang",
              "tael",
              "taels"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "37.5"
          },
          {
            "id": "kan_jp",
            "name": "Japanese kan",
            "symbol": "貫",
            "dimension": "mass",
            "factor": 3750,
            "system": "traditional",
            "regions": [
              "JP"
            ],
            "source": "Japan Measurement Law Enforcement Law 1951, Arts. 4–5 (historical)",
            "source_url": "https://jahis.law.nagoya-u.ac.jp/lawdb/l/326a0208en",
            "aliases": [
              "kan",
              "貫",
              "貫目"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "3750"
          },
          {
            "id": "monme",
            "name": "Japanese monme",
            "symbol": "匁",
            "dimension": "mass",
            "factor": 3.75,
            "system": "traditional",
            "regions": [
              "JP"
            ],
            "source": "Japan Measurement Law Enforcement Law 1951, Arts. 4–5 (historical)",
            "source_url": "https://jahis.law.nagoya-u.ac.jp/lawdb/l/326a0208en",
            "aliases": [
              "momme",
              "monme",
              "匁"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "3.75"
          },
          {
            "id": "kin_jp",
            "name": "Japanese kin",
            "symbol": "斤 (JP)",
            "dimension": "mass",
            "factor": 600,
            "system": "traditional",
            "regions": [
              "JP"
            ],
            "source": "Japan Measurement Law Enforcement Law 1951, Arts. 4–5 (historical)",
            "source_url": "https://jahis.law.nagoya-u.ac.jp/lawdb/l/326a0208en",
            "aliases": [
              "kin",
              "斤",
              "jin",
              "catty",
              "catties"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "600"
          },
          {
            "id": "geun",
            "name": "Korean geun",
            "symbol": "근",
            "dimension": "mass",
            "factor": 600,
            "system": "traditional",
            "regions": [
              "KR"
            ],
            "source": "Korea published traditional weight conversion table",
            "source_url": "https://www.law.go.kr/LSW/flDownload.do?flSeq=171119123",
            "aliases": [
              "근",
              "斤",
              "geun",
              "jin",
              "kin",
              "catty",
              "catties"
            ],
            "colloquial": false,
            "notes": "Fixed 600 g convention; product-specific vegetable geun sizes are not inferred.",
            "factor_exact": "600"
          },
          {
            "id": "don",
            "name": "Korean don",
            "symbol": "돈",
            "dimension": "mass",
            "factor": 3.75,
            "system": "traditional",
            "regions": [
              "KR"
            ],
            "source": "Korea published traditional weight conversion table",
            "source_url": "https://www.law.go.kr/LSW/flDownload.do?flSeq=171119123",
            "aliases": [
              "돈",
              "don"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "3.75"
          },
          {
            "id": "gwan",
            "name": "Korean gwan",
            "symbol": "관",
            "dimension": "mass",
            "factor": 3750,
            "system": "traditional",
            "regions": [
              "KR"
            ],
            "source": "Korea published traditional weight conversion table",
            "source_url": "https://www.law.go.kr/LSW/flDownload.do?flSeq=171119123",
            "aliases": [
              "관",
              "gwan"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "3750"
          },
          {
            "id": "tola",
            "name": "Standard Indian tola",
            "symbol": "tola",
            "dimension": "mass",
            "factor": 11.6638038,
            "system": "traditional",
            "regions": [
              "IN",
              "PK",
              "BD",
              "NP"
            ],
            "source": "Maharashtra Gazetteer: standard tola = 180 grains",
            "source_url": "https://www.gazetteers.maharashtra.gov.in/cultural.maharashtra.gov.in/english/gazetteer/SATARA/bank_wt_measures.html",
            "aliases": [
              "tolas",
              "तोला"
            ],
            "colloquial": false,
            "notes": "Standard 180-grain tola; historical local variants are excluded.",
            "factor_exact": "11.6638038"
          },
          {
            "id": "kati_sg",
            "name": "Singapore statutory kati",
            "symbol": "kati (SG)",
            "dimension": "mass",
            "factor": 604.8,
            "system": "traditional",
            "regions": [
              "SG"
            ],
            "source": "Singapore Weights and Measures Act 1975, Third Schedule",
            "source_url": "https://sso.agc.gov.sg/Act/WMA1975?ProvIds=Sc3-",
            "aliases": [
              "kati",
              "catty",
              "catties"
            ],
            "colloquial": false,
            "notes": "",
            "factor_exact": "604.8"
          },
          {
            "id": "tahil_sg",
            "name": "Singapore statutory tahil",
            "symbol": "tahil (SG)",
            "dimension": "mass",
            "factor": 37.7994,
            "system": "traditional",
            "regions": [
              "SG"
            ],
            "source": "Singapore Weights and Measures Act 1975, Third Schedule",
            "source_url": "https://sso.agc.gov.sg/Act/WMA1975?ProvIds=Sc3-",
            "aliases": [
              "tahil",
              "tael",
              "taels",
              "兩",
              "两",
              "liang"
            ],
            "colloquial": false,
            "notes": "Uses the separately listed statutory decimal, not kati/16.",
            "factor_exact": "37.7994"
          },
          {
            "id": "ons",
            "name": "Metric market ons",
            "symbol": "ons",
            "dimension": "mass",
            "factor": 100,
            "system": "traditional",
            "regions": [
              "NL",
              "ID"
            ],
            "source": "KBBI: metric ons (colloquial)",
            "source_url": "https://kbbi.kemendikdasmen.go.id/entri/ons",
            "aliases": [
              "ons"
            ],
            "colloquial": true,
            "notes": "",
            "factor_exact": "100"
          },
          {
            "id": "pond_metric",
            "name": "Metric market pound",
            "symbol": "Pfund",
            "dimension": "mass",
            "factor": 500,
            "system": "traditional",
            "regions": [
              "NL",
              "DE",
              "ID"
            ],
            "source": "Duden: modern metric Pfund (colloquial)",
            "source_url": "https://www.duden.de/rechtschreibung/Pfund",
            "aliases": [
              "pond",
              "Pfund",
              "pon"
            ],
            "colloquial": true,
            "notes": "",
            "factor_exact": "500"
          },
          {
            "id": "khit",
            "name": "Thai market khit",
            "symbol": "ขีด",
            "dimension": "mass",
            "factor": 100,
            "system": "traditional",
            "regions": [
              "TH"
            ],
            "source": "Thai government published market-unit conversion",
            "source_url": "https://www.opsmoac.go.th/chiangmai-manual-files-462891791799",
            "aliases": [
              "ขีด",
              "khit",
              "kheet"
            ],
            "colloquial": true,
            "notes": "",
            "factor_exact": "100"
          }
        ]
      }
    ]
  },
  "convertExample": {
    "value": 2,
    "from": "lb",
    "to": "kg",
    "result": 0.90718474,
    "dimension": "mass",
    "locale": "en",
    "formatted": "0.90718474"
  },
  "shrinkExample": {
    "per": "kg",
    "currency": null,
    "locale": "en",
    "old_basket": {
      "accounting_precision": 2,
      "accounting_total_exact": "3.00",
      "total_exact": "3.00"
    },
    "new_basket": {
      "accounting_precision": 2,
      "accounting_total_exact": "3.00",
      "total_exact": "3.00"
    },
    "old_unit_price_exact": "6",
    "new_unit_price_exact": "20/3",
    "old_unit_price": 6,
    "new_unit_price": 6.6667,
    "formatted_old_unit_price": "6.00",
    "formatted_new_unit_price": "6.6667",
    "unit_price_change_percent": 11.11,
    "pack_price_change_percent": 0,
    "size_change_percent": -10,
    "hidden_price_increase_percentage_points": 11.11,
    "verdict": "The unit price increased by 11.11% per kg."
  },
  "textExample": "UnitPrice 1.4.0\nCompare pack prices, mobile data, energy and subscriptions using exact worldwide unit definitions.\nBase URL: https://unitprice.nuttakul-sv.workers.dev\nGET / — interactive comparison tool, shareable state, full reference\nGET /v1/health — service version; exempt from rate limiting\nGET /v1/units?dimension=mass&system=traditional&region=TW&locale=zh-TW — units, exact factors, sources and localized dropdown groups\nGET /v1/currencies?locale=ja-JP — every Intl-supported ISO currency, localized name, symbol, minor units and sample\nGET /v1/locales?locale=es — curated worldwide BCP 47 tags, English/native/requested names, numbering systems and samples\nGET /v1/regions?locale=en — regions with regional units and localized names\nGET /v1/parse?text=6x330ml — pack-size parser, including 500g x 6 and 12-pack 330ml. Optional region and locale.\nGET /v1/unit-price?price=60&size=2斤&region=TW&currency=TWD — unit pricing with tax, include_tax, per, locale and numbering_system\nPOST /v1/unit-price — one pricing object or array of up to 12 pricing jobs\nGET /v1/compare?offer=3@750g&offer=4.50@1.25kg&need=2kg — compare 2–20 offers; optional need, region, density, tax, include_tax, per, locale, currency and numbering_system\nPOST /v1/compare — comparison object or array of up to 10 comparisons (20 offers total); offers allow label, deal, qty/min_qty, unit override, region and tax\nGET /v1/deal?price=2.5&deal=bxgy:2,1&qty=3 — purchase total; optional tax, include_tax, locale, currency and numbering_system\nGET /v1/convert?value=2&from=lb&to=kg — same-dimension conversion; region, locale and numbering_system supported\nGET /v1/shrink?old_price=3&old_size=500g&new_price=3&new_size=450g — unit-price change; region, tax, include_tax, locale, currency and numbering_system supported\nGET /openapi.json — full OpenAPI 3.1 schemas, parameters, examples and errors\nGET /llms.txt — plain text reference\nDimensions and bases: mass g; volume ml; count item; length m; area m2; data byte (B); energy Wh; time hour (h). Conventional prices: kg, l, item, m, m2, GB, kWh, month. Density only permits mixed mass and volume.\nRegional defaults with warnings: 斤/两/钱/尺/升 use CN, catty/tael use HK, kin/坪 use JP, cup/pint/quart/gallon use US, ton uses metric tonne. Explicit ids never change with region. Market and packaging conventions are marked colloquial.\nPrices and sizes accept localized digits, Indian grouping, spaces and apostrophes. Locale disambiguates 1,234. Without locale the English default is 1234 and a warning lists both readings. Locale lookup falls back by truncation then en. Check locale_requested when it differs.\nNeed: whole packs for a target amount. Each offer has packs_needed, total_cost and leftover. cheapest_plan can mix offers with promotions and tax. Independent of qty. Maximum 128 summed ceiling counts and 6000 search transitions per request.\nSymbols: case matters for byte units, SI energy, mg, mm and ml (mL also accepted). Use MB for megabytes. Bits, mWh and mJ are unsupported. POST comparison offers accept size=\"6x330\" with unit=\"ml\".\nTime: year=365.2425 days, month=year/12, quarter=year/4. These are mean Gregorian durations, not calendar billing dates. GB is decimal; GiB is binary.\nPricing: tax_percent_exact preserves the rate. Optional cash_increment rounds the final basket half up after accounting settlement. Exact prices are integers or reduced fractions in unit_price_exact. Positive rates display extra digits when needed. Free and paid offers never tie.\nTax: prices are before tax; apply the supplied percent after a deal and before final settlement. include_tax defaults to true. No exchange rates or product densities are inferred.\nResponse precision: percentages 2 decimals; money currency minor digits, or 4 decimals per unit and 2 per pack without currency; every numeric response at most 10 significant digits. Calculations and rankings stay exact; factor_exact strings and formatted money retain full definitions/monetary precision.\nLimits: 102400-byte body, 16384-character URL, 200-character pack text, 20 offers per comparison, 12 price jobs or 10 comparisons with 20 offers total per batch. Split larger batches after 422 WORK_LIMIT_EXCEEDED. No key. CORS on all responses.\n120 requests per minute per IP address, counted separately in each Cloudflare location; over the limit you get 429 with Retry-After. GET /v1/health and OPTIONS preflight are exempt. Limited responses have Retry-After: 60 and Cache-Control: no-store. Batches count once. Missing or failing limiter bindings fail open.\nCaching: no-store on POST, health and errors. Calculation GETs are private, no-store. Reference GETs cache for 3600 seconds and docs for 300. Public responses support stale-while-revalidate, strong ETags and If-None-Match with 304.\nErrors: code, message, field, pointer and docs. GET parameter or POST JSON Pointer, null where unavailable. 400 malformed, 404 unknown path, 405 method, 413 size, 415 content type, 422 semantic or work limit, 429 rate limited, 500 INTERNAL_ERROR.\nPrivacy: The application processes requests in memory. It does not write submitted data or IP addresses to an application database or application logs. Your IP address is used for short-lived rate limiting. Cloudflare, our infrastructure provider, may process network and request metadata under its own privacy and security policies. Avoid including sensitive information in URLs. Sharing is optional. Anyone with a share link can read the form values.\nSources and MIT-licensed code: https://github.com/nuttakulsv/unitprice\n"
};
