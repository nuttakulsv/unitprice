import { invalid, string } from "./errors.ts";
import { Fraction } from "./fraction.ts";
import { responseNumber } from "./response-number.ts";
import { sources } from "./sources.ts";
import { formatOptions, localeFields } from "./format.ts";
import { dimensionLabel } from "./locales.ts";

export const dimensions = ["mass", "volume", "count", "length", "area", "data", "energy", "time"] as const;
export type Dimension = typeof dimensions[number];
export const systems = ["metric", "us", "imperial", "troy", "traditional", "iec", "si"] as const;
export type System = typeof systems[number];
export interface Unit {
  id: string;
  name: string;
  symbol: string;
  aliases: string[];
  dimension: Dimension;
  factor: string;
  system: System;
  regions: string[];
  source: string;
  source_url: string;
  colloquial: boolean;
  notes: string;
}
type UnitRow = [id: string, name: string, symbol: string, dimension: Dimension, factor: string, system: System, regions: string[], source: keyof typeof sources, aliases: string[], colloquial?: boolean, notes?: string];

const data: UnitRow[] = [
  ["mg", "Milligram", "mg", "mass", "0.001", "metric", [], "si", ["milligram", "milligrams", "毫克", "ミリグラム", "밀리그램", "มิลลิกรัม", "миллиграмм", "мг", "ملغ", "मिलीग्राम", "miligramos", "milligramme", "milligrammes", "Milligramm", "milligrammi", "miligram"]],
  ["g", "Gram", "g", "mass", "1", "metric", [], "si", ["gram", "grams", "gr", "克", "公克", "グラム", "그램", "กรัม", "gam", "грамм", "г", "грам", "غرام", "جرام", "ग्राम", "gramos", "gramo", "grammo", "грамма", "граммов", "грами", "грамів", "grama", "gramas", "gramme", "grammes", "Gramm", "grammi", "gramy", "gramów"]],
  ["kg", "Kilogram", "kg", "mass", "1000", "metric", [], "si", ["kilogram", "kilograms", "kilo", "kilos", "公斤", "千克", "キログラム", "キロ", "킬로그램", "กก.", "กิโลกรัม", "กิโล", "килограмм", "кг", "кілограм", "كغ", "كيلوغرام", "किलोग्राम", "किलो", "kilogramos", "kilogramo", "kilôgam", "kilogam", "ký", "килограмма", "килограммов", "кілограма", "кілограмів", "كيلوجرام", "كجم", "quilograma", "quilogramas", "kilogramme", "kilogrammes", "Kilogramm", "chilogrammo", "chilogrammi", "kilogramy", "kilogramów"]],
  ["t", "Tonne", "t", "mass", "1000000", "metric", [], "si", ["tonne", "tonnes", "metric ton", "metric tons", "ton", "tons", "公吨", "公噸", "ตัน", "тонна", "トン"]],
  ["oz", "Avoirdupois ounce", "oz", "mass", "28.349523125", "us", [], "nist", ["ounce", "ounces", "온스", "ออนซ์", "унция", "onzas"]],
  ["lb", "Avoirdupois pound", "lb", "mass", "453.59237", "us", [], "nist", ["lbs", "pound", "pounds"]],
  ["st", "Stone", "st", "mass", "6350.29318", "imperial", ["GB", "IE"], "nist", ["stone", "stones"]],
  ["ml", "Millilitre", "ml", "volume", "1", "metric", [], "si", ["milliliter", "milliliters", "millilitre", "millilitres", "毫升", "ミリリットル", "밀리리터", "มล.", "มิลลิลิตร", "миллилитр", "мл", "мілілітр", "مل", "मिलीलीटर", "mililitros", "mililitro", "mililiter", "mililitr", "mililít", "миллилитра", "миллилитров", "мілілітра", "мілілітрів", "millilitro", "millilitri", "mililitre"]],
  ["cl", "Centilitre", "cl", "volume", "10", "metric", [], "si", ["centiliter", "centiliters", "centilitre", "centilitres"]],
  ["dl", "Decilitre", "dl", "volume", "100", "metric", [], "si", ["deciliter", "deciliters", "decilitre", "decilitres"]],
  ["l", "Litre", "l", "volume", "1000", "metric", [], "si", ["liter", "liters", "litre", "litres", "公升", "リットル", "리터", "ลิตร", "литр", "л", "літр", "لتر", "लीटर", "lít", "litros", "litr", "литра", "литров", "літра", "літрів", "litro", "litri", "litry", "litrów", "升"]],
  ["m3", "Cubic metre", "m³", "volume", "1000000", "metric", [], "si", ["m³", "cubic meter", "cubic meters", "cubic metre", "cubic metres"]],
  ["tsp", "US teaspoon", "tsp", "volume", "4.92892159375", "us", ["US"], "nist", ["teaspoon", "teaspoons", "tsp_us"]],
  ["tbsp", "US tablespoon", "tbsp", "volume", "14.78676478125", "us", ["US"], "nist", ["tablespoon", "tablespoons", "tbsp_us"]],
  ["fl_oz_us", "US fluid ounce", "fl_oz (US)", "volume", "29.5735295625", "us", ["US"], "nist", ["fl oz", "fl oz us", "us fl oz", "us fluid ounce", "us fluid ounces", "fluid ounce", "fluid ounces", "ounce", "ounces", "fluid oz"]],
  ["fl_oz_uk", "Imperial fluid ounce", "fl_oz (UK)", "volume", "28.4130625", "imperial", ["GB", "IE"], "nist", ["fl oz uk", "uk fl oz", "imperial fluid ounce", "imperial fluid ounces"]],
  ["cup_us", "US customary cup", "cup (US)", "volume", "236.5882365", "us", ["US"], "nist", ["cup", "cups", "us cup", "us cups"]],
  ["pint_us", "US liquid pint", "pint (US)", "volume", "473.176473", "us", ["US"], "nist", ["pint us", "us pint", "us pints", "pint", "pints", "pt"]],
  ["pint_uk", "Imperial pint", "pint (UK)", "volume", "568.26125", "imperial", ["GB", "IE"], "nist", ["pint uk", "uk pint", "uk pints", "imperial pint", "imperial pints", "pint", "pints", "pt"]],
  ["quart_us", "US liquid quart", "quart (US)", "volume", "946.352946", "us", ["US"], "nist", ["quart us", "us quart", "us quarts", "quart", "quarts", "qt"]],
  ["quart_uk", "Imperial quart", "quart (UK)", "volume", "1136.5225", "imperial", ["GB", "IE"], "nist", ["quart uk", "uk quart", "uk quarts", "imperial quart", "imperial quarts", "quart", "quarts", "qt"]],
  ["gallon_us", "US liquid gallon", "gallon (US)", "volume", "3785.411784", "us", ["US"], "nist", ["gallon us", "us gallon", "us gallons", "gallon", "gallons", "gal"]],
  ["gallon_uk", "Imperial gallon", "gallon (UK)", "volume", "4546.09", "imperial", ["GB", "IE"], "nist", ["gallon uk", "uk gallon", "uk gallons", "imperial gallon", "imperial gallons", "gallon", "gallons", "gal"]],
  ["item", "Item", "item", "count", "1", "metric", [], "count", ["items", "each", "ea", "pc", "pcs", "piece", "pieces", "unit", "units", "pack", "packs", "个", "個", "枚", "개", "ชิ้น", "ฟอง", "cái", "buah", "biji", "इकाई", "قطعة", "штука", "шт", "штуки", "штук", "piezas", "peças", "pièce", "pièces", "Stück", "pezzi", "stuks", "szt", "adet"]],
  ["pair", "Pair", "pair", "count", "2", "metric", [], "count", ["pairs"]],
  ["dozen", "Dozen", "dozen", "count", "12", "metric", [], "count", ["dozens", "doz", "打", "ダース", "다스", "โหล", "docena", "docenas", "dúzia", "douzaine", "Dutzend", "dozzina", "dozijn", "düzine", "दर्जन", "دزينة"]],
  ["score", "Score", "score", "count", "20", "metric", [], "count", ["scores"]],
  ["wash", "Wash or load", "wash", "count", "1", "metric", [], "count", ["washes", "load", "loads", "wash/load"]],
  ["mm", "Millimetre", "mm", "length", "0.001", "metric", [], "si", ["millimeter", "millimeters", "millimetre", "millimetres"]],
  ["cm", "Centimetre", "cm", "length", "0.01", "metric", [], "si", ["centimeter", "centimeters", "centimetre", "centimetres", "厘米", "公分", "センチメートル", "센티미터", "ซม.", "เซนติเมตร", "сантиметр", "см", "سنتيمتر", "सेंटीमीटर", "centímetros", "centimetros", "centimètre", "centimètres", "Zentimeter", "centimetri", "centymetr"]],
  ["m", "Metre", "m", "length", "1", "metric", [], "si", ["meter", "meters", "metre", "metres", "米", "公尺", "メートル", "미터", "เมตร", "метр", "м", "متر", "मीटर", "mét", "metro", "metros", "mètre", "mètres", "Metri", "metri", "metr"]],
  ["km", "Kilometre", "km", "length", "1000", "metric", [], "si", ["kilometer", "kilometers", "kilometre", "kilometres"]],
  ["in", "International inch", "in", "length", "0.0254", "us", [], "nist", ["inch", "inches"]],
  ["ft", "International foot", "ft", "length", "0.3048", "us", [], "nist", ["foot", "feet"]],
  ["yd", "International yard", "yd", "length", "0.9144", "us", [], "nist", ["yard", "yards"]],
  ["cm2", "Square centimetre", "cm²", "area", "0.0001", "metric", [], "si", ["cm²", "sq cm", "square centimeter", "square centimeters", "square centimetre", "square centimetres"]],
  ["m2", "Square metre", "m²", "area", "1", "metric", [], "si", ["m²", "sq m", "square meter", "square meters", "square metre", "square metres", "平方米", "平方公尺", "ตารางเมตร", "ตร.ม.", "平米", "제곱미터", "metros cuadrados", "métres carrés", "Quadratmeter", "metri quadrati"]],
  ["in2", "Square inch", "in²", "area", "0.00064516", "us", [], "nist", ["in²", "sq in", "square inch", "square inches"]],
  ["ft2", "Square foot", "ft²", "area", "0.09290304", "us", [], "nist", ["ft²", "sq ft", "square foot", "square feet"]],
  ["yd2", "Square yard", "yd²", "area", "0.83612736", "us", [], "nist", ["yd²", "sq yd", "square yard", "square yards"]],
  ["sheet", "Sheet", "sheet", "count", "1", "metric", [], "count", ["sheets"]],
  ["roll", "Roll", "roll", "count", "1", "metric", [], "count", ["rolls"]],
  ["pod", "Pod", "pod", "count", "1", "metric", [], "count", ["pods"]],
  ["tablet", "Tablet", "tablet", "count", "1", "metric", [], "count", ["tablets"]],
  ["capsule", "Capsule", "capsule", "count", "1", "metric", [], "count", ["capsules"]],
  ["bag", "Bag", "bag", "count", "1", "metric", [], "count", ["bags"]],
  ["can", "Can", "can", "count", "1", "metric", [], "count", ["cans"]],
  ["bottle", "Bottle", "bottle", "count", "1", "metric", [], "count", ["bottles"]],
  ["serving", "Serving", "serving", "count", "1", "metric", [], "count", ["servings"]],
  ["quintal", "Metric quintal", "q", "mass", "100000", "metric", [], "si", ["quintals", "metric quintal", "centner"]],
  ["carat", "Metric carat", "ct", "mass", "0.2", "metric", [], "si", ["carats", "metric carat", "карат", "カラット", "克拉"]],
  ["grain", "Grain", "gn", "mass", "0.06479891", "us", [], "nist", ["grains"]],
  ["dram", "Avoirdupois dram", "dr", "mass", "1.7718451953125", "us", [], "nist", ["drams"]],
  ["short_ton", "US short ton", "ton (US)", "mass", "907184.74", "us", ["US"], "nist", ["short ton", "short tons", "ton", "tons"]],
  ["long_ton", "Imperial long ton", "ton (UK)", "mass", "1016046.9088", "imperial", ["GB", "IE"], "nist", ["long ton", "long tons", "ton", "tons"]],
  ["cwt_us", "US hundredweight", "cwt (US)", "mass", "45359.237", "us", ["US"], "nist", ["us cwt", "us hundredweight", "hundredweight", "cwt"]],
  ["cwt_uk", "Imperial hundredweight", "cwt (UK)", "mass", "50802.34544", "imperial", ["GB", "IE"], "nist", ["uk cwt", "uk hundredweight", "hundredweight", "cwt"]],
  ["ozt", "Troy ounce", "oz t", "mass", "31.1034768", "troy", [], "nist", ["troy oz", "troy ounce", "troy ounces"]],
  ["dwt", "Pennyweight", "dwt", "mass", "1.55517384", "troy", [], "nist", ["pennyweights"]],
  ["lb_troy", "Troy pound", "lb t", "mass", "373.2417216", "troy", [], "nist", ["troy lb", "troy pound", "troy pounds"]],
  ["jin_cn", "Chinese market jin", "斤", "mass", "500", "traditional", ["CN"], "cn", ["斤", "市斤", "jin"]],
  ["liang_cn", "Chinese market liang", "两", "mass", "50", "traditional", ["CN"], "cn", ["两", "兩", "市两", "市兩", "liang", "tael"]],
  ["qian_cn", "Chinese market qian", "钱", "mass", "5", "traditional", ["CN"], "cn", ["钱", "錢", "qian"]],
  ["mace_hk", "Hong Kong mace", "錢 (HK)", "mass", "604.78982/160", "traditional", ["HK"], "hk", ["mace", "maces", "钱", "錢", "qian"]],
  ["mace_mo", "Macao statutory mace", "錢 (MO)", "mass", "3.779931", "traditional", ["MO"], "mo", ["mace", "maces", "钱", "錢", "qian"]],
  ["qian_tw", "Taiwan qian", "台錢", "mass", "3.75", "traditional", ["TW"], "tw", ["台錢", "台钱", "臺錢", "钱", "錢", "qian"]],
  ["catty_hk", "Hong Kong catty", "斤 (HK)", "mass", "604.78982", "traditional", ["HK"], "hk", ["catty", "catties", "斤", "司馬斤", "司马斤"]],
  ["tael_hk", "Hong Kong tael", "兩 (HK)", "mass", "604.78982/16", "traditional", ["HK"], "hk", ["tael", "taels", "兩", "两", "liang"]],
  ["catty_mo", "Macao catty", "斤 (MO)", "mass", "604.78982", "traditional", ["MO"], "mo", ["catty", "catties", "斤"]],
  ["tael_mo", "Macao statutory tael", "兩 (MO)", "mass", "37.79931", "traditional", ["MO"], "mo", ["tael", "taels", "兩", "两", "liang"], false, "Uses the decimal value printed in Annex III; it differs from the Hong Kong catty/16 definition."],
  ["picul", "Hong Kong and Macao picul", "擔", "mass", "60478.982", "traditional", ["HK", "MO"], "hk", ["piculs", "担", "擔"]],
  ["jin_tw", "Taiwan jin", "台斤", "mass", "600", "traditional", ["TW"], "tw", ["台斤", "臺斤", "斤", "jin", "kin"]],
  ["liang_tw", "Taiwan liang", "台兩", "mass", "37.5", "traditional", ["TW"], "tw", ["台兩", "台两", "臺兩", "兩", "两", "liang", "tael", "taels"]],
  ["kan_jp", "Japanese kan", "貫", "mass", "3750", "traditional", ["JP"], "jp", ["kan", "貫", "貫目"]],
  ["monme", "Japanese monme", "匁", "mass", "3.75", "traditional", ["JP"], "jp", ["momme", "monme", "匁"]],
  ["kin_jp", "Japanese kin", "斤 (JP)", "mass", "600", "traditional", ["JP"], "jp", ["kin", "斤"]],
  ["geun", "Korean geun", "근", "mass", "600", "traditional", ["KR"], "kr", ["근", "斤", "geun"], false, "Fixed 600 g convention; product-specific vegetable geun sizes are not inferred."],
  ["don", "Korean don", "돈", "mass", "3.75", "traditional", ["KR"], "kr", ["돈", "don"]],
  ["gwan", "Korean gwan", "관", "mass", "3750", "traditional", ["KR"], "kr", ["관", "gwan"]],
  ["tola", "Standard Indian tola", "tola", "mass", "11.6638038", "traditional", ["IN", "PK", "BD", "NP"], "india", ["tolas", "तोला"], false, "Standard 180-grain tola; historical local variants are excluded."],
  ["kati_sg", "Singapore statutory kati", "kati (SG)", "mass", "604.8", "traditional", ["SG"], "sg", ["kati", "catty", "catties"]],
  ["tahil_sg", "Singapore statutory tahil", "tahil (SG)", "mass", "37.7994", "traditional", ["SG"], "sg", ["tahil", "tael", "taels"], false, "Uses the separately listed statutory decimal, not kati/16."],
  ["ons", "Metric market ons", "ons", "mass", "100", "traditional", ["NL", "ID"], "ons", ["ons"], true],
  ["pond_metric", "Metric market pound", "Pfund", "mass", "500", "traditional", ["NL", "DE", "ID"], "colloquial", ["pond", "Pfund", "pon"], true],
  ["khit", "Thai market khit", "ขีด", "mass", "100", "traditional", ["TH"], "khit", ["ขีด", "khit", "kheet"], true],
  ["ul", "Microlitre", "µl", "volume", "0.001", "metric", [], "si", ["µl", "μl", "microliter", "microlitre", "microliters", "microlitres", "微升"]],
  ["hl", "Hectolitre", "hl", "volume", "100000", "metric", [], "si", ["hectoliter", "hectolitre", "hectoliters", "hectolitres"]],
  ["cm3", "Cubic centimetre", "cm³", "volume", "1", "metric", [], "si", ["cm³", "cc", "cubic centimeter", "cubic centimeters", "cubic centimetre", "cubic centimetres", "ซีซี", "立方厘米"]],
  ["cup_legal_us", "US legal nutrition cup", "cup (legal US)", "volume", "240", "us", ["US"], "fda", ["legal cup", "us legal cup"]],
  ["gill_us", "US gill", "gill (US)", "volume", "118.29411825", "us", ["US"], "nist", ["us gill", "gill us", "gill", "gills"]],
  ["gill_uk", "Imperial gill", "gill (UK)", "volume", "142.0653125", "imperial", ["GB", "IE"], "nist", ["uk gill", "gill uk", "gill", "gills"]],
  ["dry_pint_us", "US dry pint", "dry pt (US)", "volume", "550.6104713575", "us", ["US"], "nist", ["us dry pint", "dry pint"]],
  ["dry_quart_us", "US dry quart", "dry qt (US)", "volume", "1101.220942715", "us", ["US"], "nist", ["us dry quart", "dry quart"]],
  ["peck_us", "US peck", "pk (US)", "volume", "8809.76754172", "us", ["US"], "nist", ["peck", "pecks", "us peck"]],
  ["bushel_us", "US bushel", "bu (US)", "volume", "35239.07016688", "us", ["US"], "nist", ["bushel", "bushels", "us bushel"]],
  ["oil_barrel", "Oil barrel", "bbl", "volume", "158987.294928", "us", [], "nist", ["oil barrel", "oil barrels", "barrel of oil"], false, "42 US liquid gallons; not other commodity barrels."],
  ["cup_metric", "Metric cooking cup", "cup (250 ml)", "volume", "250", "metric", ["AU", "NZ", "CA", "ZA"], "cooking", ["metric cup", "cup", "cups"]],
  ["tbsp_metric", "Metric tablespoon", "tbsp (15 ml)", "volume", "15", "metric", [], "fda", ["metric tbsp", "metric tablespoon", "tablespoon", "tablespoons"]],
  ["tsp_metric", "Metric teaspoon", "tsp (5 ml)", "volume", "5", "metric", [], "fda", ["metric tsp", "metric teaspoon", "teaspoon", "teaspoons"]],
  ["tbsp_au", "Australian tablespoon", "tbsp (AU)", "volume", "20", "metric", ["AU"], "cooking", ["au tbsp", "australian tablespoon", "tablespoon", "tablespoons"]],
  ["cup_jp", "Japanese cooking cup", "カップ", "volume", "200", "traditional", ["JP"], "jpCup", ["カップ", "japanese cup", "cup", "cups"], false, "Cooking cup, not a rice-cooker scoop."],
  ["go_jp", "Japanese go", "合", "volume", "240100/1331", "traditional", ["JP"], "jp", ["合", "gō", "go"]],
  ["sho_jp", "Japanese sho", "升 (JP)", "volume", "2401000/1331", "traditional", ["JP"], "jp", ["升", "shō", "sho"]],
  ["sheng_cn", "Chinese market sheng", "升 (CN)", "volume", "1000", "traditional", ["CN"], "cnLength", ["升", "市升", "sheng"]],
  ["mi", "International mile", "mi", "length", "1609.344", "us", [], "nist", ["mile", "miles"]],
  ["nmi", "International nautical mile", "nmi", "length", "1852", "si", [], "si", ["nautical mile", "nautical miles"]],
  ["chi_cn", "Chinese market chi", "尺 (CN)", "length", "1/3", "traditional", ["CN"], "cnLength", ["尺", "市尺", "chi"]],
  ["shaku", "Japanese shaku", "尺 (JP)", "length", "10/33", "traditional", ["JP"], "jp", ["尺", "shaku"]],
  ["chek", "Hong Kong chek", "尺 (HK)", "length", "0.371475", "traditional", ["HK"], "hk", ["尺", "chek", "tsek"]],
  ["wa", "Thai wa", "วา", "length", "2", "traditional", ["TH"], "thai", ["วา", "wa"]],
  ["sok", "Thai sok", "ศอก", "length", "0.5", "traditional", ["TH"], "thai", ["ศอก", "sok"]],
  ["ha", "Hectare", "ha", "area", "10000", "si", [], "si", ["hectare", "hectares", "公顷", "公頃", "เฮกตาร์"]],
  ["km2", "Square kilometre", "km²", "area", "1000000", "metric", [], "si", ["km²", "sq km", "square kilometer", "square kilometers", "square kilometre", "square kilometres"]],
  ["acre", "International acre", "acre", "area", "4046.8564224", "us", [], "nist", ["acres"]],
  ["mi2", "Square international mile", "mi²", "area", "2589988.110336", "us", [], "nist", ["sq mi", "mi²", "square mile", "square miles"]],
  ["tsubo", "Japanese tsubo", "坪 (JP)", "area", "400/121", "traditional", ["JP"], "jp", ["坪", "tsubo"]],
  ["ping", "Taiwan ping", "坪 (TW)", "area", "400/121", "traditional", ["TW"], "jp", ["坪", "ping"], false, "Inherited shaku-based definition, not rounded 3.3058 m²."],
  ["pyeong", "Korean pyeong", "평", "area", "400/121", "traditional", ["KR"], "jp", ["평", "坪", "pyeong"], false, "Historical shaku-based area; not a claim of current legal trading status."],
  ["mu", "Chinese market mu", "亩", "area", "10000/15", "traditional", ["CN"], "cnLength", ["亩", "畝", "mu"]],
  ["rai", "Thai rai", "ไร่", "area", "1600", "traditional", ["TH"], "thai", ["ไร่", "rai"]],
  ["ngan", "Thai ngan", "งาน", "area", "400", "traditional", ["TH"], "thai", ["งาน", "ngan"]],
  ["wa2", "Square Thai wa", "ตารางวา", "area", "4", "traditional", ["TH"], "thai", ["ตารางวา", "ตร.ว.", "square wa", "sq wa"]],
  ["bakers_dozen", "Baker's dozen", "13 items", "count", "13", "traditional", [], "count", ["baker's dozen", "bakers dozen"]],
  ["gross", "Gross", "gross", "count", "144", "traditional", [], "count", ["grosses"]],
  ["ream", "Paper ream (500 sheets)", "ream", "count", "500", "traditional", [], "ream", ["reams"], false, "Modern 500-sheet ream; other ream sizes require explicit item counts."],
  ["egg_tray", "Egg tray (30 eggs)", "tray of 30", "count", "30", "traditional", [], "eggTray", ["egg tray", "egg trays", "tray of 30", "แผงไข่"], true, "Explicit 30-egg convention; trays with other counts must use item quantities."],
  ["B", "Byte", "B", "data", "1", "si", [], "iec", ["byte", "bytes"]],
  ["kB", "Kilobyte", "kB", "data", "1000", "si", [], "iec", ["kilobyte", "kilobytes"]],
  ["MB", "Megabyte", "MB", "data", "1000000", "si", [], "iec", ["megabyte", "megabytes"]],
  ["GB", "Gigabyte", "GB", "data", "1000000000", "si", [], "iec", ["gigabyte", "gigabytes"]],
  ["TB", "Terabyte", "TB", "data", "1000000000000", "si", [], "iec", ["terabyte", "terabytes"]],
  ["KiB", "Kibibyte", "KiB", "data", "1024", "iec", [], "iec", ["kibibyte", "kibibytes"]],
  ["MiB", "Mebibyte", "MiB", "data", "1048576", "iec", [], "iec", ["mebibyte", "mebibytes"]],
  ["GiB", "Gibibyte", "GiB", "data", "1073741824", "iec", [], "iec", ["gibibyte", "gibibytes"]],
  ["TiB", "Tebibyte", "TiB", "data", "1099511627776", "iec", [], "iec", ["tebibyte", "tebibytes"]],
  ["Wh", "Watt-hour", "Wh", "energy", "1", "si", [], "energy", ["watt hour", "watt hours", "瓦时", "瓦時"]],
  ["kWh", "Kilowatt-hour", "kWh", "energy", "1000", "si", [], "energy", ["kilowatt hour", "kilowatt hours", "千瓦时", "千瓦時", "กิโลวัตต์ชั่วโมง"]],
  ["MWh", "Megawatt-hour", "MWh", "energy", "1000000", "si", [], "energy", ["megawatt hour", "megawatt hours"]],
  ["J", "Joule", "J", "energy", "1/3600", "si", [], "energy", ["joules", "จูล"]],
  ["kJ", "Kilojoule", "kJ", "energy", "5/18", "si", [], "energy", ["kilojoules"]],
  ["MJ", "Megajoule", "MJ", "energy", "2500/9", "si", [], "energy", ["megajoules"]],
  ["kcal", "Thermochemical kilocalorie", "kcal", "energy", "523/450", "traditional", [], "energy", ["kilocalorie", "kilocalories", "kcal_th"]],
  ["BTU", "International Table British thermal unit", "BTU", "energy", "1055.05585262/3600", "traditional", [], "energy", ["btu_it", "british thermal unit", "british thermal units"]],
  ["therm_us", "US therm", "therm_us", "energy", "105480400/3600", "us", [], "energy", ["therm", "therms", "us therm"]],
  ["min", "Minute", "min", "time", "1/60", "si", [], "ucum", ["minute", "minutes", "นาที", "分間", "分钟", "分鐘"]],
  ["h", "Hour", "h", "time", "1", "si", [], "ucum", ["hour", "hours", "hr", "hrs", "ชั่วโมง", "時間", "小时", "小時"]],
  ["day", "Day", "day", "time", "24", "si", [], "ucum", ["days", "วัน", "日"]],
  ["week", "Week", "week", "time", "168", "si", [], "ucum", ["weeks", "wk", "สัปดาห์", "週", "周"]],
  ["month", "Mean Gregorian month", "month", "time", "730.485", "si", [], "ucum", ["months", "mo", "เดือน", "ヶ月", "か月", "个月", "個月"], false, "Mean Gregorian duration: year=365.2425 days, month=year/12, quarter=year/4; not calendar billing dates."],
  ["quarter", "Mean Gregorian quarter", "quarter", "time", "2191.455", "si", [], "ucum", ["quarters", "ไตรมาส"], false, "Mean Gregorian duration: year=365.2425 days, month=year/12, quarter=year/4; not calendar billing dates."],
  ["year", "Mean Gregorian year", "year", "time", "8765.82", "si", [], "ucum", ["years", "yr", "yrs", "ปี", "年"], false, "Mean Gregorian duration: year=365.2425 days, month=year/12, quarter=year/4; not calendar billing dates."],
];

export const units: Unit[] = data.map(([id, name, symbol, dimension, factor, system, regions, source, aliases, colloquial = false, notes = ""]) => ({ id, name, symbol, dimension, factor, system, regions, source: sources[source].name, source_url: sources[source].url, aliases, colloquial, notes }));
export const bases: Record<Dimension, string> = { mass: "g", volume: "ml", count: "item", length: "m", area: "m2", data: "B", energy: "Wh", time: "h" };
export const displays: Record<Dimension, string> = { mass: "kg", volume: "l", count: "item", length: "m", area: "m2", data: "GB", energy: "kWh", time: "month" };
export function factor(unit: Unit): Fraction {
  const [numerator, denominator = "1"] = unit.factor.split("/");
  return Fraction.of(numerator).div(Fraction.of(denominator));
}

const isoRegions = new Set("AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(" "));
export function regionOption(value: unknown): string | undefined {
  if (value === undefined) return undefined;
  const region = string(value, "region", 2).toUpperCase();
  if (!isoRegions.has(region)) invalid("Use an ISO 3166 alpha-2 region such as CN, TW, US or GB.", "region");
  return region;
}

// Fold words, but keep prefix and byte symbols distinct from other physical quantities.
const caseSensitive = new Set(units.filter(unit => unit.dimension === "data" ||
  (unit.dimension === "energy" && unit.system === "si") || ["mg", "ml", "mm"].includes(unit.id))
  .map(unit => unit.symbol.toLowerCase()));
export function normalizeAlias(value: string): string {
  const compact = value.normalize("NFKC").replace(/\s+/gu, "");
  const folded = compact.toLowerCase();
  if (compact === "mL") return "ml";
  return caseSensitive.has(folded) ? compact : folded;
}
interface AliasRule { default: string; regions: Record<string, string> }
export const aliasRules = new Map<string, AliasRule>();
function rule(aliases: string[], fallback: string, regions: Record<string, string>): void {
  for (const alias of aliases) aliasRules.set(normalizeAlias(alias), { default: fallback, regions });
}
rule(["斤", "jin"], "jin_cn", { CN: "jin_cn", HK: "catty_hk", MO: "catty_mo", TW: "jin_tw", JP: "kin_jp", KR: "geun" });
rule(["kin"], "kin_jp", { JP: "kin_jp", TW: "jin_tw", CN: "jin_cn", HK: "catty_hk", MO: "catty_mo", KR: "geun" });
rule(["kan"], "kan_jp", { JP: "kan_jp", HK: "catty_hk", MO: "catty_mo" });
rule(["catty", "catties"], "catty_hk", { CN: "jin_cn", HK: "catty_hk", MO: "catty_mo", TW: "jin_tw", SG: "kati_sg", JP: "kin_jp", KR: "geun" });
rule(["兩", "两", "liang"], "liang_cn", { CN: "liang_cn", HK: "tael_hk", MO: "tael_mo", TW: "liang_tw", SG: "tahil_sg" });
rule(["tael", "taels"], "tael_hk", { CN: "liang_cn", HK: "tael_hk", MO: "tael_mo", TW: "liang_tw", SG: "tahil_sg" });
rule(["钱", "錢", "qian"], "qian_cn", { CN: "qian_cn", HK: "mace_hk", MO: "mace_mo", TW: "qian_tw" });
rule(["mace", "maces"], "mace_hk", { CN: "qian_cn", HK: "mace_hk", MO: "mace_mo", TW: "qian_tw" });
rule(["kati"], "kati_sg", { SG: "kati_sg" });
rule(["tahil"], "tahil_sg", { SG: "tahil_sg" });
rule(["升"], "sheng_cn", { CN: "sheng_cn", JP: "sho_jp" });
rule(["尺"], "chi_cn", { CN: "chi_cn", HK: "chek", JP: "shaku" });
rule(["坪"], "tsubo", { JP: "tsubo", TW: "ping", KR: "pyeong" });
rule(["cup", "cups"], "cup_us", { US: "cup_us", AU: "cup_metric", NZ: "cup_metric", CA: "cup_metric", ZA: "cup_metric", JP: "cup_jp" });
rule(["pint", "pints", "pt"], "pint_us", { US: "pint_us", GB: "pint_uk", IE: "pint_uk" });
rule(["quart", "quarts", "qt"], "quart_us", { US: "quart_us", GB: "quart_uk", IE: "quart_uk" });
rule(["gallon", "gallons", "gal"], "gallon_us", { US: "gallon_us", GB: "gallon_uk", IE: "gallon_uk" });
rule(["gill", "gills"], "gill_us", { US: "gill_us", GB: "gill_uk", IE: "gill_uk" });
rule(["ton", "tons"], "t", { US: "short_ton", GB: "long_ton", IE: "long_ton" });
rule(["hundredweight", "cwt"], "cwt_us", { US: "cwt_us", GB: "cwt_uk", IE: "cwt_uk" });
rule(["ounce", "ounces"], "oz", { US: "oz", GB: "oz" });
rule(["fl oz", "fluid oz", "fluid ounce", "fluid ounces"], "fl_oz_us", { US: "fl_oz_us", GB: "fl_oz_uk", IE: "fl_oz_uk" });
rule(["teaspoon", "teaspoons"], "tsp", { US: "tsp", AU: "tsp_metric", GB: "tsp_metric", NZ: "tsp_metric" });
rule(["tablespoon", "tablespoons"], "tbsp", { US: "tbsp", AU: "tbsp_au", GB: "tbsp_metric", NZ: "tbsp_metric" });

const ids = new Map(units.map(unit => [normalizeAlias(unit.id), unit]));
for (const [alias, rule] of aliasRules) {
  for (const id of new Set([rule.default, ...Object.values(rule.regions)])) {
    const unit = ids.get(normalizeAlias(id));
    if (!unit) throw new Error(`Unknown regional unit: ${id}.`);
    if (![unit.id, unit.name, unit.symbol, ...unit.aliases].some(name => normalizeAlias(name) === alias)) unit.aliases.push(alias);
  }
}
export const aliasIndex = new Map<string, Unit[]>();
for (const unit of units) {
  for (const name of new Set([unit.id, unit.name, unit.symbol, ...unit.aliases].map(normalizeAlias))) {
    const candidates = aliasIndex.get(name) ?? [];
    candidates.push(unit);
    aliasIndex.set(name, candidates);
  }
}

export function validateRegistry(): void {
  if (ids.size !== units.length) throw new Error("Duplicate unit ids.");
  for (const unit of units) {
    if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(unit.id) || factor(unit).n <= 0n || unit.regions.some(region => !isoRegions.has(region))) throw new Error(`Invalid unit definition: ${unit.id}.`);
  }
  for (const [alias, candidates] of aliasIndex) {
    if (candidates.length > 1 && (!aliasRules.has(alias) || !candidates.some(unit => unit.id === aliasRules.get(alias)!.default))) throw new Error(`Alias collision without a regional rule: ${alias}.`);
  }
}
validateRegistry();

export interface UnitContext { region?: string; dimension?: Dimension; warnings?: string[] }
export function resolveUnit(value: unknown, field = "unit", context: UnitContext = {}): Unit {
  const name = string(value, field, 80);
  const key = normalizeAlias(name);
  const direct = ids.get(key);
  let unit = direct;
  if (!unit) {
    const all = aliasIndex.get(key) ?? [];
    const matching = all.filter(candidate => !context.dimension || candidate.dimension === context.dimension);
    const candidates = matching.length ? matching : all;
    if (!candidates.length) invalid("Unknown unit. Check symbol case or use a name from /v1/units.", field, "UNKNOWN_UNIT");
    const rule = aliasRules.get(key);
    const regional = context.region && rule?.regions[context.region];
    unit = candidates.find(candidate => candidate.id === regional) ?? candidates.find(candidate => candidate.id === rule?.default) ?? candidates[0];
    if ((candidates.length > 1 || rule) && (!regional || regional !== unit.id)) {
      context.warnings?.push(`${name} read as ${unit.name} (${unit.factor} ${bases[unit.dimension]}, ${unit.regions.join("/") || "worldwide"}); set region or use ${unit.id} to choose explicitly.`);
    }
    if (context.dimension === "volume" && ["ounce", "ounces"].includes(key)) {
      unit = ids.get(context.region === "GB" || context.region === "IE" ? "fl_oz_uk" : "fl_oz_us")!;
      context.warnings?.push(`${name} in a volume context means ${unit.name}; use its explicit unit id.`);
    }
  }
  if (unit.colloquial) context.warnings?.push(`${unit.name} is a colloquial convention; check the number or quantity on the label.`);
  if (["month", "quarter", "year"].includes(unit.id)) context.warnings?.push("Time prices use mean Gregorian durations, not calendar billing dates.");
  return unit;
}

export function getUnit(value: unknown, field = "unit"): Unit {
  return resolveUnit(value, field);
}

const publicUnits = units.map(unit => ({ ...unit, factor: responseNumber(factor(unit)), factor_exact: unit.factor }));

export function registry(value?: unknown) {
  const input: Record<string, unknown> = value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : value === undefined ? {} : { dimension: value };
  const options = formatOptions(input);
  const { locale } = options;
  const region = regionOption(input.region);
  if (input.dimension !== undefined && !dimensions.includes(input.dimension as Dimension)) invalid(`Use ${dimensions.join(", ")}.`, "dimension");
  if (input.system !== undefined && !systems.includes(input.system as System)) invalid(`Use ${systems.join(", ")}.`, "system");
  const selected = publicUnits.filter(unit => (input.dimension === undefined || unit.dimension === input.dimension) && (input.system === undefined || unit.system === input.system) && (!region || !unit.regions.length || unit.regions.includes(region)));
  return { base_units: bases, units: selected, ...localeFields(options), groups: dimensions.map(dimension => ({ dimension, label: dimensionLabel(dimension, locale), units: selected.filter(unit => unit.dimension === dimension) })).filter(group => group.units.length) };
}

export function regions(input: Record<string, unknown> = {}) {
  const options = formatOptions(input);
  const { locale } = options;
  const names = new Intl.DisplayNames([locale], { type: "region" });
  return { ...localeFields(options), regions: [...new Set(units.flatMap(unit => unit.regions))].sort((a, b) => a.localeCompare(b, "en")).map(code => ({ code, name: names.of(code) ?? code })) };
}
