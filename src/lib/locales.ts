import { formatOptions, localeFields } from "./format.ts";

export const localeTags = [
  "en-US", "en-GB", "en-IN", "en-AU", "en-CA", "en-NZ", "en-IE", "en-SG", "en-HK", "en-PH", "en-ZA", "en-KE", "en-NG", "en-GH", "en-UG", "en-TZ", "en-PK", "en-MY", "en-BW", "en-NA", "en-ZM", "en-ZW", "en-JM", "en-TT", "en-BZ", "en-FJ", "en-PG", "en-WS", "en-TO", "en-MT", "en-CY",
  "fr-FR", "fr-CA", "fr-BE", "fr-CH", "fr-LU", "fr-MC", "fr-SN", "fr-CI", "fr-CM", "fr-CD", "fr-MG", "fr-MA", "fr-DZ", "fr-TN", "fr-HT", "fr-PF", "fr-NC", "fr-BF", "fr-ML", "fr-NE", "fr-BJ", "fr-TG", "fr-GA", "fr-CG",
  "de-DE", "de-AT", "de-CH", "de-LU", "de-LI", "es-ES", "es-MX", "es-AR", "es-CL", "es-CO", "es-PE", "es-EC", "es-BO", "es-PY", "es-UY", "es-VE", "es-CR", "es-PA", "es-GT", "es-HN", "es-SV", "es-NI", "es-DO", "es-CU", "es-PR", "es-GQ",
  "pt-BR", "pt-PT", "pt-AO", "pt-MZ", "pt-CV", "it-IT", "it-CH", "nl-NL", "nl-BE", "nl-SR", "sv-SE", "sv-FI", "nb-NO", "nn-NO", "da-DK", "fi-FI", "is-IS", "fo-FO", "pl-PL", "cs-CZ", "sk-SK", "hu-HU", "ro-RO", "ro-MD", "bg-BG", "el-GR", "el-CY", "tr-TR", "ru-RU", "ru-KZ", "uk-UA", "be-BY", "lt-LT", "lv-LV", "et-EE", "hr-HR", "sl-SI", "sr-RS", "sr-Latn-RS", "bs-BA", "sq-AL", "mk-MK", "ca-ES", "eu-ES", "gl-ES", "cy-GB", "ga-IE", "mt-MT",
  "ar-SA", "ar-EG", "ar-AE", "ar-QA", "ar-KW", "ar-BH", "ar-OM", "ar-JO", "ar-LB", "ar-IQ", "ar-MA", "ar-DZ", "ar-TN", "ar-LY", "ar-SD", "he-IL", "fa-IR", "ur-PK", "ur-IN", "hi-IN", "bn-BD", "bn-IN", "ta-IN", "ta-LK", "te-IN", "kn-IN", "ml-IN", "mr-IN", "gu-IN", "pa-IN", "ne-NP", "si-LK", "as-IN", "or-IN", "ps-AF", "fa-AF",
  "th-TH", "vi-VN", "id-ID", "ms-MY", "ms-BN", "fil-PH", "jv-ID", "su-ID", "km-KH", "lo-LA", "my-MM", "zh-CN", "zh-TW", "zh-HK", "zh-MO", "zh-SG", "ja-JP", "ko-KR", "mn-MN", "kk-KZ", "uz-UZ", "az-AZ", "ka-GE", "hy-AM", "ky-KG",
  "sw-KE", "sw-TZ", "sw-UG", "am-ET", "om-ET", "ti-ER", "so-SO", "yo-NG", "ig-NG", "ha-NG", "zu-ZA", "xh-ZA", "af-ZA", "af-NA", "rw-RW", "mg-MG", "sn-ZW", "st-ZA", "nso-ZA", "tn-BW", "wo-SN", "ff-SN", "ee-GH", "ak-GH", "ln-CD", "lg-UG", "se-NO", "haw-US", "mi-NZ",
  "ar-EG-u-nu-arab", "hi-IN-u-nu-deva", "th-TH-u-nu-thai", "bn-BD-u-nu-beng", "fa-IR-u-nu-arabext", "zh-CN-u-nu-hanidec",
];

export const supportedLocaleTags = Intl.NumberFormat.supportedLocalesOf(localeTags);

// These fields describe the sample locale itself and never depend on the reader.
const english = new Intl.DisplayNames(["en"], { type: "language" });
const samples = supportedLocaleTags.map(tag => {
  const formatter = new Intl.NumberFormat(tag, { maximumFractionDigits: 2 });
  const parsed = new Intl.Locale(tag);
  const suffix = parsed.numberingSystem ? ` (${parsed.numberingSystem})` : "";
  const native = new Intl.DisplayNames([tag], { type: "language" });
  const sample = {
    english_name: (english.of(parsed.baseName) ?? tag) + suffix,
    native_name: (native.of(parsed.baseName) ?? tag) + suffix,
    numbering_system: formatter.resolvedOptions().numberingSystem,
    sample_number: formatter.format(12345.67),
    sample_currency: new Intl.NumberFormat(tag, { style: "currency", currency: "USD" }).format(1234.5),
    sample_currency_code: "USD",
  };
  return { tag, base: parsed.baseName, suffix, sample };
});

export function locales(input: Record<string, unknown> = {}) {
  const options = formatOptions(input);
  const { locale } = options;
  const requested = new Intl.DisplayNames([locale], { type: "language" });
  return { ...localeFields(options), locales: samples.map(({ tag, base, suffix, sample }) => ({
    tag, name: (requested.of(base) ?? tag) + suffix, ...sample,
  })) };
}

const labels: Record<string, readonly string[]> = {
  en: ["Mass", "Volume", "Count", "Length", "Area", "Data", "Energy", "Time"],
  zh: ["质量", "容量", "数量", "长度", "面积", "数据", "能量", "时间"],
  "zh-Hant": ["質量", "容量", "數量", "長度", "面積", "資料", "能量", "時間"],
  ja: ["質量", "容量", "個数", "長さ", "面積", "データ", "エネルギー", "時間"],
  ko: ["질량", "부피", "개수", "길이", "면적", "데이터", "에너지", "시간"],
  th: ["มวล", "ปริมาตร", "จำนวน", "ความยาว", "พื้นที่", "ข้อมูล", "พลังงาน", "เวลา"],
  vi: ["Khối lượng", "Thể tích", "Số lượng", "Chiều dài", "Diện tích", "Dữ liệu", "Năng lượng", "Thời gian"],
  id: ["Massa", "Volume", "Jumlah", "Panjang", "Luas", "Data", "Energi", "Waktu"],
  ms: ["Jisim", "Isi padu", "Bilangan", "Panjang", "Luas", "Data", "Tenaga", "Masa"],
  hi: ["द्रव्यमान", "आयतन", "संख्या", "लंबाई", "क्षेत्रफल", "डेटा", "ऊर्जा", "समय"],
  ar: ["الكتلة", "الحجم", "العدد", "الطول", "المساحة", "البيانات", "الطاقة", "الوقت"],
  ru: ["Масса", "Объём", "Количество", "Длина", "Площадь", "Данные", "Энергия", "Время"],
  uk: ["Маса", "Об’єм", "Кількість", "Довжина", "Площа", "Дані", "Енергія", "Час"],
  es: ["Masa", "Volumen", "Cantidad", "Longitud", "Área", "Datos", "Energía", "Tiempo"],
  pt: ["Massa", "Volume", "Quantidade", "Comprimento", "Área", "Dados", "Energia", "Tempo"],
  fr: ["Masse", "Volume", "Nombre", "Longueur", "Surface", "Données", "Énergie", "Temps"],
  de: ["Masse", "Volumen", "Anzahl", "Länge", "Fläche", "Daten", "Energie", "Zeit"],
  it: ["Massa", "Volume", "Quantità", "Lunghezza", "Area", "Dati", "Energia", "Tempo"],
  nl: ["Massa", "Volume", "Aantal", "Lengte", "Oppervlakte", "Gegevens", "Energie", "Tijd"],
  pl: ["Masa", "Objętość", "Liczba", "Długość", "Powierzchnia", "Dane", "Energia", "Czas"],
  tr: ["Kütle", "Hacim", "Adet", "Uzunluk", "Alan", "Veri", "Enerji", "Zaman"],
};
const dimensionOrder = ["mass", "volume", "count", "length", "area", "data", "energy", "time"];
export function dimensionLabel(dimension: string, locale: string): string {
  const parsed = new Intl.Locale(locale);
  const language = parsed.language === "zh" && (parsed.script === "Hant" || ["TW", "HK", "MO"].includes(parsed.region ?? "")) ? "zh-Hant" : parsed.language;
  return (labels[language] ?? labels.en)[dimensionOrder.indexOf(dimension)] ?? dimension;
}
