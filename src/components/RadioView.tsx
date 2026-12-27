import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Radio, Play, Pause, Search, Volume2, AlertCircle, Loader2, Layers } from 'lucide-react';
import { GlassButton } from './GlassButton';
import { RECITERS_LIST, SURAHS_METADATA } from '../data/quranData';
import { TAWASHIH_ARTISTS } from '../data/tawashihData';
import radioData from '../../radio_data.json';

interface RadioStation {
  id: string | number;
  name: string;
  url: string;
  fallbackUrl?: string;
  fallbackUrls?: string[];
  sequential?: boolean;
  serverBase?: string;
  recent_date: string;
  country?: RadioCountry;
  contentType?: RadioContentType;
}

interface ApiRadioStation {
  stationuuid?: string;
  name?: string;
  url?: string;
  url_resolved?: string;
  country?: string;
  tags?: string;
  languagecodes?: string;
  lastcheckok?: number;
  votes?: number;
}

interface RadioDataEntry {
  id: number;
  name: string;
  url: string;
  fallbackUrls?: string[];
  country?: string;
  genres?: string[];
}

type RadioCountry = 'egypt' | 'saudi' | 'kuwait' | 'uae' | 'yemen' | 'oman' | 'iraq' | 'other' | 'tawashih';
type RadioContentType = 'quran' | 'athkar' | 'hadith' | 'stories' | 'lessons' | 'tawashih';

const classicEgyptianReciters: RadioStation[] = [
  {
    id: 100001,
    name: 'تلاوات الشيخ عبد الباسط عبد الصمد',
    url: 'https://server7.mp3quran.net/basit/001.mp3',
    recent_date: '1950-01-01',
    country: 'egypt',
    contentType: 'quran'
  },
  {
    id: 100002,
    name: 'تلاوات الشيخ محمد صديق المنشاوي',
    url: 'https://server10.mp3quran.net/minsh/001.mp3',
    recent_date: '1950-01-01',
    country: 'egypt',
    contentType: 'quran'
  },
  {
    id: 100003,
    name: 'تلاوات الشيخ محمود خليل الحصري',
    url: 'https://server13.mp3quran.net/husr/001.mp3',
    recent_date: '1950-01-01',
    country: 'egypt',
    contentType: 'quran'
  },
  {
    id: 100004,
    name: 'تلاوات الشيخ محمود علي البنا',
    url: 'https://server8.mp3quran.net/bna/001.mp3',
    recent_date: '1950-01-01',
    country: 'egypt',
    contentType: 'quran'
  },
  {
    id: 100005,
    name: 'بث مباشر - الشيخ مصطفى إسماعيل',
    url: 'https://backup.qurango.net/radio/mustafa_ismail',
    fallbackUrl: 'https://qurango.net/radio/mustafa_ismail',
    recent_date: '1950-01-01',
    country: 'egypt',
    contentType: 'quran'
  },
  {
    id: 100006,
    name: 'بث مباشر - الشيخ محمد محمود الطبلاوي',
    url: 'https://backup.qurango.net/radio/mohammad_altablaway',
    fallbackUrl: 'https://qurango.net/radio/mohammad_altablaway',
    recent_date: '1950-01-01',
    country: 'egypt',
    contentType: 'quran'
  }
];

const QURANGO_BACKUP = 'https://backup.qurango.net/radio';
const QURANGO_PRIMARY = 'https://qurango.net/radio';

// ربط كل قارئ ببثه المباشر الرسمي (qurango) حسب الـ id بتاعه في RECITERS_LIST.
// اللي ملوش بث مباشر (كردي/يمني/أوزجان/أخيل) بيفضل على ملف mp3 ثابت كحل بديل.
const RECITER_LIVE_SLUG: Record<string, string> = {
  mishary: 'mishary_alafasi',
  abdulbasit_murattal: 'abdulbasit_abdulsamad',
  abdulbasit_mujawwad: 'abdulbasit_abdulsamad_mojawwad',
  minshawi_murattal: 'mohammed_siddiq_alminshawi',
  minshawi_mujawwad: 'mohammed_siddiq_alminshawi_mojawwad',
  hussary_murattal: 'mahmoud_khalil_alhussary',
  hussary_mujawwad: 'mahmoud_khalil_alhussary_mojawwad',
  hussary_moalim: 'mahmoud_khalil_alhussary',
  ghamdi: 'saad_alghamdi',
  maher: 'maher',
  yasser_dosari: 'yasser_aldosari',
  sudais: 'abdulrahman_alsudaes',
  shuraim: 'saud_alshuraim',
  shatri: 'shaik_abu_bakr_al_shatri',
  qatami: 'nasser_alqatami',
  idris_abkar: 'idrees_abkr',
  hazza_balushi: 'hazza',
  ali_jaber: 'ali_jaber',
  fares_abbad: 'fares_abbad',
  ajmi: 'ahmad_alajmy',
  banna: 'mahmoud_ali__albanna',
  bukhatir: 'slaah_bukhatir',
  basfar: 'abdullah_basfer',
  khalid_jalil: 'khalid_aljileel',
  hudhaifi: 'ali_alhuthaifi',
  juhany: 'abdullah_aljohany',
  muhammad_ayyub: 'mohammed_ayyub',
  bandar_baleela: 'bandar_balilah',
  salah_budair: 'salah_albudair',
  tawfeeq_sayegh: 'tawfeeq_assayegh',
  ahmed_nuaina: 'ahmad_nauina',
};

// نفس المحطة على الهوست الاحتياطي — لو الأساسي وقع نجرب البديل تلقائيًا.
const qurangoFallback = (url: string): string | undefined =>
  url.startsWith(`${QURANGO_BACKUP}/`) ? url.replace(QURANGO_BACKUP, QURANGO_PRIMARY) : undefined;

// مصادر بث "إذاعة القرآن الكريم من القاهرة" بالترتيب:
// الأساسي ثم البدائل — لو مصدر فصل أو اتأخر في الرد بنحوّل للي بعده تلقائيًا.
const CAIRO_QURAN_SOURCES = [
  'https://stream.radiojar.com/8s5u5tpdtwzuv',
  'https://radio.xecod.com/station/quran-cairo',
  'https://n0a.radiojar.com/8s5u5tpdtwzuv',
  'https://n12.radiojar.com/8s5u5tpdtwzuv',
];

// أي رابط لبث القاهرة من radiojar (بما فيها الروابط القديمة اللي فيها توكن) بيتعامل كمجموعة مصادر.
const isCairoQuranSource = (url: string): boolean =>
  /radiojar\.com\/8s5u5tpdtwzuv/i.test(url) || url.includes('radio.xecod.com/station/quran-cairo');

const cairoSourcesFor = (url: string): string[] => {
  const extra = CAIRO_QURAN_SOURCES.filter((source) => !source.includes('stream.radiojar.com'));
  return isCairoQuranSource(url) ? [CAIRO_QURAN_SOURCES[0], ...extra] : [url];
};

// أقصى مدة نستناها للمصدر قبل ما نعتبره فاصل ونحول للي بعده.
const SOURCE_TIMEOUT_MS = 10000;
// مدة سماح للبث المتوقف (stalled) قبل التحويل لمصدر تاني.
const STALL_GRACE_MS = 8000;

const withTimeout = <T,>(promise: Promise<T>, ms: number): Promise<T> =>
  new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('source-timeout')), ms);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        window.clearTimeout(timer);
        reject(error);
      }
    );
  });

type StationSourceFields = Pick<RadioStation, 'url' | 'fallbackUrl' | 'fallbackUrls' | 'sequential' | 'serverBase'>;

// ترتيب المصادر اللي هنجربها بالتبادل: الأساسي ثم البدائل بدون تكرار.
const stationSources = (station: StationSourceFields, firstPath?: string): string[] => {
  const ordered = isCairoQuranSource(station.url)
    ? [...cairoSourcesFor(station.url), ...(station.fallbackUrls ?? [])]
    : [station.url, ...(station.fallbackUrls ?? []), ...(station.fallbackUrl ? [station.fallbackUrl] : [])];
  const unique = Array.from(new Set(ordered.filter(Boolean)));
  return firstPath ? unique.map((source, index) => (index === 0 ? firstPath : source)) : unique;
};

const cleanReciterName = (nameAr: string): string =>
  nameAr.replace(/\s*\((?:مرتل|المصحف المجود|المصحف المعلم)\)\s*/g, '');

const reciterStations: RadioStation[] = RECITERS_LIST.map((reciter, index) => {
  const slug = RECITER_LIVE_SLUG[reciter.id];
  const name = cleanReciterName(reciter.nameAr);
  const country = getCountryFromReciter(reciter.nameAr);
  if (slug) {
    const url = `${QURANGO_BACKUP}/${slug}`;
    return {
      id: 200000 + index,
      name: `بث مباشر - الشيخ ${name}`,
      url,
      fallbackUrl: qurangoFallback(url),
      recent_date: '1950-01-01',
      country,
      contentType: 'quran'
    };
  }
  const serverBase = reciter.serverUrl.replace(/\/+$/, '');
  return {
    id: 200000 + index,
    name: `تلاوات متواصلة - الشيخ ${name}`,
    url: `${serverBase}/001.mp3`,
    sequential: true,
    serverBase,
    recent_date: '1950-01-01',
    country,
    contentType: 'quran'
  };
});

const saudiReciters: RadioStation[] = [
  {
    id: 'saudi-abdulmuhsin-alqasim',
    name: 'تلاوات الشيخ عبد المحسن القاسم',
    url: 'https://server6.mp3quran.net/qasm/001.mp3',
    recent_date: '1950-01-01',
    country: 'saudi',
    contentType: 'quran'
  },
  {
    id: 'saudi-abdulrahman-alossy',
    name: 'تلاوات الشيخ عبد الرحمن العوسي',
    url: 'https://server6.mp3quran.net/aloosi/001.mp3',
    recent_date: '1950-01-01',
    country: 'saudi',
    contentType: 'quran'
  },
  {
    id: 'saudi-majed-alzamil',
    name: 'تلاوات الشيخ ماجد الزامل',
    url: 'https://server6.mp3quran.net/zamil/001.mp3',
    recent_date: '1950-01-01',
    country: 'saudi',
    contentType: 'quran'
  },
  {
    id: 'saudi-abdullah-almousa',
    name: 'تلاوات الشيخ عبد الله الموسى',
    url: 'https://server6.mp3quran.net/mousa/001.mp3',
    recent_date: '1950-01-01',
    country: 'saudi',
    contentType: 'quran'
  },
  {
    id: 'saudi-abdullah-alarkani',
    name: 'تلاوات الشيخ عبد الله عواد الأركاني',
    url: 'https://server6.mp3quran.net/arkani/001.mp3',
    recent_date: '1950-01-01',
    country: 'saudi',
    contentType: 'quran'
  }
];

function getCountryFromReciter(name: string): RadioCountry {
  if (
    name.includes('عبد الباسط') ||
    name.includes('المنشاوي') ||
    name.includes('الحصري') ||
    name.includes('البنا') ||
    name.includes('الطبلاوي') ||
    name.includes('إسماعيل')
  ) return 'egypt';
  if (
    name.includes('السديس') ||
    name.includes('الشريم') ||
    name.includes('الدوسري') ||
    name.includes('المعيقلي') ||
    name.includes('الحذيفي') ||
    name.includes('الجهني') ||
    name.includes('جابر') ||
    name.includes('أيوب')
  ) return 'saudi';
  if (name.includes('العجمي') || name.includes('الكويت')) return 'kuwait';
  if (name.includes('العفاسي') || name.includes('بوخاطر')) return 'uae';
  if (name.includes('اليمني')) return 'yemen';
  if (name.includes('البلوشي')) return 'oman';
  if (name.includes('الكردي')) return 'iraq';
  return 'other';
}

const countryLabels: Record<RadioCountry, { ar: string; en: string }> = {
  egypt: { ar: 'إذاعة القرآن الكريم المصرية', en: 'Egyptian Quran Radio' },
  saudi: { ar: 'السعودية', en: 'Saudi Arabia' },
  kuwait: { ar: 'الكويت', en: 'Kuwait' },
  uae: { ar: 'الإمارات', en: 'United Arab Emirates' },
  yemen: { ar: 'اليمن', en: 'Yemen' },
  oman: { ar: 'عُمان', en: 'Oman' },
  iraq: { ar: 'العراق', en: 'Iraq' },
  other: { ar: 'دول أخرى', en: 'Other countries' },
  tawashih: { ar: 'التواشيح والابتهالات', en: 'Tawashih & Ibtihalat' }
};

const getCountry = (name: string): RadioCountry => {
  if (name.includes('مصر') || name.includes('القاهرة') || name.includes('عبد الباسط') || name.includes('المنشاوي') || name.includes('الحصري') || name.includes('البنا') || name.includes('الطبلاوي') || name.includes('إسماعيل')) return 'egypt';
  if (name.includes('السعود') || name.includes('الحرمين') || name.includes('مكة') || name.includes('المدينة')) return 'saudi';
  if (name.includes('الكويت') || name.includes('العجمي') || name.includes('المعيقلي')) return 'kuwait';
  if (name.includes('الإمارات') || name.includes('العفاسي') || name.includes('بوخاطر')) return 'uae';
  if (name.includes('اليمن') || name.includes('اليمني')) return 'yemen';
  if (name.includes('عمان') || name.includes('البلوشي')) return 'oman';
  if (name.includes('العراق') || name.includes('الكردي')) return 'iraq';
  return 'other';
};

const getCountryFromApi = (country?: string, name?: string): RadioCountry => {
  const normalizedCountry = (country ?? '').toLowerCase();
  if (normalizedCountry.includes('egypt') || normalizedCountry.includes('sudan')) return 'egypt';
  if (normalizedCountry.includes('saudi')) return 'saudi';
  if (normalizedCountry.includes('kuwait')) return 'kuwait';
  if (normalizedCountry.includes('emirates')) return 'uae';
  if (normalizedCountry.includes('yemen')) return 'yemen';
  if (normalizedCountry.includes('oman')) return 'oman';
  if (normalizedCountry.includes('iraq')) return 'iraq';
  if (normalizedCountry.includes('libya') || normalizedCountry.includes('lebanon') || normalizedCountry.includes('syria')) return 'other';
  return getCountry(name ?? '');
};

const isQuranIslamicStation = (radio: ApiRadioStation): boolean => {
  const searchableText = `${radio.name ?? ''} ${radio.tags ?? ''}`.toLowerCase();
  const quranTerms = [
    'quran',
    'koran',
    'قرآن',
    'القران',
    'تلاو',
    'recitation',
    'hafiz',
    'islam',
    'islamic',
    'religion',
    'دين'
  ];
  const unwantedTerms = [
    'music',
    'news',
    'sport',
    'talk',
    'راديو عام',
    'أخبار',
    'موسيقى',
    'رياضة'
  ];

  return (
    quranTerms.some((term) => searchableText.includes(term)) &&
    !unwantedTerms.some((term) => searchableText.includes(term)) &&
    radio.lastcheckok !== 0
  );
};

const localRadioStationsData: RadioStation[] = (radioData.radios as RadioDataEntry[])
  .filter((radio) =>
    !radio.url.includes('/sayed_ramadan') &&
    !radio.url.includes('/saber_abdul_hakam') &&
    (
      radio.name.includes('القاهرة') ||
      radio.name.includes('القرآن') ||
      radio.name.includes('القرأن') ||
      radio.genres?.some((genre) => /quran|قرآن|اسلام/i.test(genre))
    )
  )
  .map((radio) => {
    // إذاعة القاهرة: نستخدم المصدر الأساسي النظيف (بدون توكن منتهي الصلاحية)
    // ونسيب باقي المصادر كبدائل يتحول لها المشغل تلقائيًا لو الأساسي فصل.
    const url = isCairoQuranSource(radio.url) ? CAIRO_QURAN_SOURCES[0] : radio.url;
    const fallbackUrls = isCairoQuranSource(radio.url)
      ? CAIRO_QURAN_SOURCES.slice(1)
      : radio.fallbackUrls;

    return {
      id: `ourquraan-${radio.id}`,
      name: radio.name,
      url,
      fallbackUrl: qurangoFallback(url),
      fallbackUrls,
      recent_date: new Date().toISOString(),
      country: getCountryFromApi(radio.country, radio.name),
      contentType: 'quran' as RadioContentType
    };
  });

const egyptianStations = localRadioStationsData
  .filter((radio) => radio.country === 'egypt')
  .sort((a, b) => a.name.localeCompare(b.name, 'ar'));

const cairoQuranStation = localRadioStationsData.find(
  (radio) => radio.name.includes('القاهرة') || radio.name.includes('القرآن الكريم من القاهرة')
);

const saudiLiveStations: RadioStation[] = [
  {
    id: 'saudi-live-shatri',
    name: 'بث مباشر - الشيخ أبو بكر الشاطري',
    url: 'https://backup.qurango.net/radio/shaik_abu_bakr_al_shatri',
    fallbackUrl: 'https://qurango.net/radio/shaik_abu_bakr_al_shatri',
    recent_date: '2024-01-01',
    country: 'saudi',
    contentType: 'quran'
  },
  {
    id: 'saudi-live-maher',
    name: 'بث مباشر - الشيخ ماهر المعيقلي',
    url: 'https://backup.qurango.net/radio/maher',
    fallbackUrl: 'https://qurango.net/radio/maher',
    recent_date: '2024-01-01',
    country: 'saudi',
    contentType: 'quran'
  },
  {
    id: 'saudi-live-khalid',
    name: 'بث مباشر - الشيخ خالد الجليل',
    url: 'https://backup.qurango.net/radio/khalid_aljileel',
    fallbackUrl: 'https://qurango.net/radio/khalid_aljileel',
    recent_date: '2024-01-01',
    country: 'saudi',
    contentType: 'quran'
  },
  {
    id: 'saudi-live-yasser',
    name: 'بث مباشر - الشيخ ياسر الدوسري',
    url: 'https://backup.qurango.net/radio/yasser_aldosari',
    fallbackUrl: 'https://qurango.net/radio/yasser_aldosari',
    recent_date: '2024-01-01',
    country: 'saudi',
    contentType: 'quran'
  }
];

const saudiLiveStationUrls = new Set(saudiLiveStations.map((station) => station.url));

const normalizeReciterName = (name: string): string =>
  name
    .replace(/^(?:بث مباشر|إذاعة|تلاوات?)\s*[-:：]?\s*/i, '')
    .replace(/^الشيخ\s+/i, '')
    .replace(/[إأآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/[ـ\s]+/g, '')
    .replace(/[^\u0621-\u063A\u0641-\u064A\u0660-\u0669a-z0-9]/gi, '')
    .toLowerCase();

const deduplicateRadioStations = (stations: RadioStation[]): RadioStation[] => {
  const seenUrls = new Set<string>();
  const seenReciters = new Set<string>();

  return stations.filter((station) => {
    if (seenUrls.has(station.url)) return false;
    seenUrls.add(station.url);

    if (station.contentType === 'quran') {
      const reciterKey = normalizeReciterName(station.name);
      if (seenReciters.has(reciterKey)) return false;
      seenReciters.add(reciterKey);
    }

    return true;
  });
};

const verifiedArchiveReciters: RadioStation[] = [
  {
    id: 'archive-mohamed-omran',
    name: 'إذاعة الشيخ محمد عمران',
    url: 'https://archive.org/download/SheikhMohamedOmran/01-SOB7AN-MAN-BI7AL-AL3BAD-3ALIM.mp3',
    recent_date: '1950-01-01',
    country: 'egypt',
    contentType: 'quran'
  },
  {
    id: 'archive-ali-mahmoud',
    name: 'إذاعة الشيخ علي محمود',
    url: 'https://archive.org/download/ali-mahmoud/008.mp3',
    recent_date: '1950-01-01',
    country: 'egypt',
    contentType: 'quran'
  },
  {
    id: 'archive-youssef-bahtimi',
    name: 'إذاعة الشيخ يوسف البهتيمي',
    url: 'https://archive.org/download/KamilYusufAl-Bahtimi/Amazing-%20Qari%20Kamil%20Yusuf%20al%20Bahtimi%2C%20Surah%20Shams.mp3',
    recent_date: '1950-01-01',
    country: 'egypt',
    contentType: 'quran'
  },
  {
    id: 'archive-mustafa-ismail',
    name: 'إذاعة الشيخ مصطفى إسماعيل',
    url: 'https://archive.org/download/Mustafa_Ismail_MP3_Quran/001.mp3',
    recent_date: '1950-01-01',
    country: 'egypt',
    contentType: 'quran'
  },
  {
    id: 'archive-mohamed-refaat',
    name: 'إذاعة الشيخ محمد رفعت',
    url: 'https://archive.org/download/Mohamed_Refaat_KSA/006_141-147.mp3',
    recent_date: '1950-01-01',
    country: 'egypt',
    contentType: 'quran'
  },
  {
    id: 'archive-taha-fashni',
    name: 'إذاعة الشيخ طه الفشني',
    url: 'https://archive.org/download/taha-al-fashni/101.mp3',
    recent_date: '1950-01-01',
    country: 'egypt',
    contentType: 'quran'
  },
  {
    id: 'archive-abdelfattah-tarouti',
    name: 'إذاعة الشيخ عبد الفتاح الطاروطي',
    url: 'https://archive.org/download/abdul-fattah-al-tarouti/003.mp3',
    recent_date: '1950-01-01',
    country: 'egypt',
    contentType: 'quran'
  },
  {
    id: 'archive-mohamed-tablawi',
    name: 'إذاعة الشيخ محمد محمود الطبلاوي',
    url: 'https://archive.org/download/lifeways11_gmail_001_20180201_0021/001.mp3',
    recent_date: '1950-01-01',
    country: 'egypt',
    contentType: 'quran'
  }
];

const verifiedIslamicStations: RadioStation[] = [
  {
    id: 'qurango-athkar-sabah',
    name: 'إذاعة أذكار الصباح',
    url: 'https://qurango.net/radio/athkar_sabah',
    recent_date: '2024-01-01',
    country: 'other',
    contentType: 'athkar'
  },
  {
    id: 'qurango-athkar-masa',
    name: 'إذاعة أذكار المساء',
    url: 'https://qurango.net/radio/athkar_masa',
    recent_date: '2024-01-01',
    country: 'other',
    contentType: 'athkar'
  },
  {
    id: 'qurango-bukhari',
    name: 'إذاعة صحيح البخاري',
    url: 'https://qurango.net/radio/saheh-bokharee',
    recent_date: '2024-01-01',
    country: 'saudi',
    contentType: 'hadith'
  },
  {
    id: 'qurango-muslim',
    name: 'إذاعة صحيح مسلم',
    url: 'https://qurango.net/radio/saheh-muslim',
    recent_date: '2024-01-01',
    country: 'saudi',
    contentType: 'hadith'
  },
  {
    id: 'alukah-hadith',
    name: 'إذاعة الحديث وعلومه',
    url: 'https://radio.alukah.net/hadith',
    recent_date: '2024-01-01',
    country: 'saudi',
    contentType: 'hadith'
  },
  {
    id: 'qurango-sahabah',
    name: 'إذاعة قصص الصحابة',
    url: 'https://qurango.net/radio/sahabah',
    recent_date: '2024-01-01',
    country: 'saudi',
    contentType: 'stories'
  },
  {
    id: 'qurango-sirah',
    name: 'إذاعة مختصر السيرة النبوية',
    url: 'https://qurango.net/radio/almukhtasar_fi_alsiyra',
    recent_date: '2024-01-01',
    country: 'saudi',
    contentType: 'stories'
  },
  {
    id: 'alukah-lessons',
    name: 'إذاعة السلوك والآداب والأخلاق',
    url: 'https://radio.alukah.net/assuluk',
    recent_date: '2024-01-01',
    country: 'saudi',
    contentType: 'lessons'
  }
];

const tawshihStations: RadioStation[] = TAWASHIH_ARTISTS.flatMap((artist) =>
  artist.tracks.map((track, index) => ({
    id: `tawshih-${artist.id}-${index}`,
    name: `${track.titleAr} - ${artist.nameAr}`,
    url: track.url,
    recent_date: '2024-01-01',
    country: 'tawashih' as RadioCountry,
    contentType: 'tawashih' as RadioContentType,
  }))
);

const localRadioStations: RadioStation[] = deduplicateRadioStations([
  ...(cairoQuranStation ? [cairoQuranStation] : []),
  ...saudiLiveStations,
  ...saudiReciters,
  ...reciterStations,
  ...classicEgyptianReciters,
  ...verifiedIslamicStations,
  ...tawshihStations,
  ...verifiedArchiveReciters,
  ...egyptianStations.filter((radio) => radio.id !== cairoQuranStation?.id),
  ...localRadioStationsData.filter((radio) => radio.country !== 'egypt' && !saudiLiveStationUrls.has(radio.url))
]);

export const RadioView: React.FC = () => {
  const { theme, language } = useApp();
  const [radios, setRadios] = useState<RadioStation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [activeRadio, setActiveRadio] = useState<RadioStation | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [seqSurah, setSeqSurah] = useState(1);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playRequestRef = useRef(0);
  const activeRadioRef = useRef<RadioStation | null>(null);
  // سلسلة المصادر الخاصة بالمحطة الشغالة دلوقتي + رقم المصدر الحالي.
  const sourcesRef = useRef<string[]>([]);
  const sourceIndexRef = useRef(0);
  const loadingSourceRef = useRef(false);
  const chainRef = useRef(false);
  const lastAdvanceRef = useRef(0);
  const stallTimerRef = useRef<number | null>(null);
  const [sourceIndex, setSourceIndex] = useState(0);
  const [sourcesCount, setSourcesCount] = useState(0);
  // المحطة اللي بنحاول نوصّلها دلوقتي (بين الكارت والبلاير: سبينر "جاري الاتصال").
  const [connectingId, setConnectingId] = useState<string | number | null>(null);
  // آخر لحظة وصل فيها صوت فعلي — الووتش دوج بيستخدمها لكشف البث الميت.
  const lastProgressRef = useRef(Date.now());
  const audioErrorRef = useRef(false);

  useEffect(() => {
    setLoading(false);
    setError(null);
    setRadios(localRadioStations);
  }, [language, retryToken]);

  useEffect(() => {
    return () => {
      playRequestRef.current += 1;
      if (stallTimerRef.current !== null) window.clearTimeout(stallTimerRef.current);
      audioRef.current?.pause();
      if (audioRef.current) {
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
      }
    };
  }, []);

  // ووتش دوج: لو البث شغال لكن الصوت مابقاش بيتقدم (مصدر مات من غير حدث error)
  // بنحوّل للمصدر التالي تلقائيًا.
  useEffect(() => {
    const timer = window.setInterval(() => {
      const audio = audioRef.current;
      if (!audio || !activeRadioRef.current) return;
      if (audio.paused || loadingSourceRef.current || chainRef.current) return;
      if (Date.now() - lastProgressRef.current < STALL_GRACE_MS + 4000) return;
      lastProgressRef.current = Date.now();
      advanceToFallback();
    }, 4000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    audioErrorRef.current = audioError;
  }, [audioError]);

  // رجوع النت: لو البث واقع بخطأ والشبكة رجعت، بنعيد المحاولة من أول مصدر
  // بدل ما المستخدم يفضل شايف "تعذر التشغيل".
  useEffect(() => {
    const handleOnline = () => {
      if (!activeRadioRef.current || !audioErrorRef.current) return;
      if (chainRef.current) return;
      playRequestRef.current += 1;
      lastProgressRef.current = Date.now();
      void runChain(0);
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  const sequentialSurahUrl = (station: RadioStation, surah: number): string =>
    `${station.serverBase?.replace(/\/+$/, '')}/${String(surah).padStart(3, '0')}.mp3`;

  const clearStallTimer = () => {
    if (stallTimerRef.current !== null) {
      window.clearTimeout(stallTimerRef.current);
      stallTimerRef.current = null;
    }
  };

  const registerSources = (station: RadioStation, firstPath?: string) => {
    const sources = stationSources(station, firstPath);
    sourcesRef.current = sources;
    sourceIndexRef.current = 0;
    setSourceIndex(0);
    setSourcesCount(sources.length);
    return sources;
  };

  const selectRadio = (station: RadioStation | null) => {
    activeRadioRef.current = station;
    setActiveRadio(station);
  };

  // يحمّل المصدر رقم index ويحاول يشغّله.
  // النتيجة: playing (شغال) | blocked (المتصفح منع التشغيل) | failed (المصدر وقع/اتأخر).
  const loadSource = async (index: number, requestId: number): Promise<'playing' | 'blocked' | 'failed'> => {
    const audio = audioRef.current;
    const sources = sourcesRef.current;
    if (!audio || index < 0 || index >= sources.length || requestId !== playRequestRef.current) {
      return 'failed';
    }

    sourceIndexRef.current = index;
    setSourceIndex(index);
    loadingSourceRef.current = true;
    audio.src = sources[index];
    audio.load();

    try {
      await withTimeout(audio.play(), SOURCE_TIMEOUT_MS);
      if (requestId !== playRequestRef.current) return 'failed';
      setIsPlaying(true);
      setAudioError(false);
      return 'playing';
    } catch (err) {
      if (requestId !== playRequestRef.current) return 'failed';
      const errorName = (err as DOMException | undefined)?.name;
      console.warn(`Radio source ${index + 1}/${sources.length} failed`, sources[index], err);
      return errorName === 'NotAllowedError' ? 'blocked' : 'failed';
    } finally {
      loadingSourceRef.current = false;
    }
  };

  // يلف على المصادر من startIndex لحد ما واحد يشتغل.
  const playFromSource = async (startIndex: number, requestId: number): Promise<boolean> => {
    chainRef.current = true;
    try {
      for (let index = startIndex; index < sourcesRef.current.length; index += 1) {
        const result = await loadSource(index, requestId);
        if (result === 'playing') return true;
        if (result === 'blocked') {
          // المتصفح منع التشغيل التلقائي — لازم كبسة من المستخدم تاني.
          if (requestId === playRequestRef.current) {
            setAudioError(true);
            setIsPlaying(false);
          }
          return false;
        }
        if (requestId !== playRequestRef.current) return false;
      }
      if (requestId === playRequestRef.current) {
        setAudioError(true);
        setIsPlaying(false);
      }
      return false;
    } finally {
      chainRef.current = false;
    }
  };

  // بينفّذ سلسلة المصادر من index معيّن مع إدارة حالة "جاري الاتصال"
  // والرجوع الآمن لأول مصدر لو الحالة اتغيّرت في النص.
  const runChain = async (startIndex: number) => {
    const requestId = playRequestRef.current;
    const station = activeRadioRef.current;
    if (!station) return false;
    if (startIndex === 0) setConnectingId(station.id);
    try {
      return await playFromSource(startIndex, requestId);
    } finally {
      if (requestId === playRequestRef.current) setConnectingId(null);
    }
  };

  // بيتنادى لو المصدر فصل أثناء البث — بنحول للمصدر اللي بعده في السلسلة.
  const advanceToFallback = () => {
    if (loadingSourceRef.current || chainRef.current) return; // محاولة التشغيل نفسها بتتعامل مع الفشل
    const now = Date.now();
    // منع القفز المزدوج لو أكتر من حدث خطأ وصل في نفس اللحظة.
    if (now - lastAdvanceRef.current < 400) return;
    lastAdvanceRef.current = now;
    const station = activeRadioRef.current;
    if (!station) {
      setAudioError(true);
      setIsPlaying(false);
      return;
    }
    const nextIndex = sourceIndexRef.current + 1;
    if (nextIndex < sourcesRef.current.length) {
      setIsPlaying(false);
      setConnectingId(station.id);
      // مهم: بنكمل باقي السلسلة كلها (مش مصدر واحد بس) — ده كان سبب إن البث
      // يفضل واقف على "إضغط للتشغيل" من غير أي رسالة.
      void runChain(nextIndex);
      return;
    }
    setAudioError(true);
    setIsPlaying(false);
    setConnectingId(null);
  };

  const handleStall = () => {
    if (loadingSourceRef.current || stallTimerRef.current !== null) return;
    stallTimerRef.current = window.setTimeout(() => {
      stallTimerRef.current = null;
      const audio = audioRef.current;
      if (!audio || audio.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) return;
      advanceToFallback();
    }, STALL_GRACE_MS);
  };

  const handlePlayPause = async (station: RadioStation) => {
    const audio = audioRef.current;
    if (!audio) return;

    if (activeRadio?.id === station.id) {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
        clearStallTimer();
        setConnectingId(null);
        return;
      }

      if (!audioError && audio.src) {
        try {
          await withTimeout(audio.play(), SOURCE_TIMEOUT_MS);
          setIsPlaying(true);
          setAudioError(false);
          return;
        } catch (err) {
          console.warn('Audio resume error, retrying sources:', err);
        }
      }

      // المصدر فصل أو التشغيل فشل: نعيد المحاولة من أول مصدر ونجرب البدائل لو لزم.
      playRequestRef.current += 1;
      registerSources(
        station,
        station.sequential && station.serverBase ? sequentialSurahUrl(station, 1) : undefined
      );
      if (station.sequential) setSeqSurah(1);
      setAudioError(false);
      lastProgressRef.current = Date.now();
      await runChain(0);
      return;
    }

    playRequestRef.current += 1;
    clearStallTimer();
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    selectRadio(station);
    setIsPlaying(false);
    setAudioError(false);
    if (station.sequential) setSeqSurah(1);

    registerSources(
      station,
      station.sequential && station.serverBase ? sequentialSurahUrl(station, 1) : undefined
    );
    lastProgressRef.current = Date.now();
    await runChain(0);
  };

  const [activeCategory, setActiveCategory] = useState<string>('all');

  const categories = [
    { id: 'all', labelAr: 'الكل', labelEn: 'All' },
    { id: 'reciters', labelAr: 'قراء القرآن', labelEn: 'Reciters' },
    { id: 'tawashih', labelAr: 'تواشيح', labelEn: 'Tawashih' },
    { id: 'athkar', labelAr: 'أذكار', labelEn: 'Athkar' },
    { id: 'hadith', labelAr: 'الحديث والسنة', labelEn: 'Hadith & Sunnah' },
    { id: 'stories', labelAr: 'قصص وسيرة', labelEn: 'Stories & Seerah' },
    { id: 'lessons', labelAr: 'دروس وآداب', labelEn: 'Lessons & Manners' },
  ];

  const getCategory = (radio: RadioStation) => {
    if (radio.contentType) return radio.contentType === 'quran' ? 'reciters' : radio.contentType;
    const name = radio.name;
    if (name.includes('صحيح') || name.includes('حديث') || name.includes('سنة')) return 'hadith';
    if (name.includes('سيرة') || name.includes('قصص') || name.includes('الصحابة')) return 'stories';
    if (name.includes('أذكار') || name.includes('تكبير')) return 'athkar';
    if (name.includes('فتاوى') || name.includes('تفسير') || name.includes('آداب') || name.includes('دروس')) return 'lessons';
    return 'reciters';
  };

  const filteredRadios = radios.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase());
    if (activeCategory === 'all') return matchesSearch;
    return matchesSearch && getCategory(r) === activeCategory;
  });

  const groupedRadios = (Object.keys(countryLabels) as RadioCountry[])
    .map((country) => ({
      country,
      stations: filteredRadios.filter((radio) => (radio.country ?? getCountry(radio.name)) === country)
    }))
    .filter((group) => group.stations.length > 0);

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6 font-cairo">
      <audio
        ref={audioRef}
        onEnded={() => {
          // التلاوة المتواصلة: عند انتهاء السورة شغّل اللي بعدها تلقائيًا (حتى 114 ثم العودة للأولى).
          if (activeRadio?.sequential && activeRadio.serverBase && isPlaying) {
            const next = seqSurah >= 114 ? 1 : seqSurah + 1;
            setSeqSurah(next);
            const audioEl = audioRef.current;
            if (audioEl) {
              sourcesRef.current = [sequentialSurahUrl(activeRadio, next)];
              sourceIndexRef.current = 0;
              setSourceIndex(0);
              setSourcesCount(1);
              audioEl.src = sequentialSurahUrl(activeRadio, next);
              audioEl.load();
              audioEl.play().then(() => {
                setIsPlaying(true);
                setAudioError(false);
              }).catch((err) => {
                console.error('Sequential play error:', err);
                setAudioError(true);
                setIsPlaying(false);
              });
            }
          } else if (activeRadio?.contentType === 'tawashih' && isPlaying) {
            // التواشيح: قائمة واحدة مجمعة — عند انتهاء التوشيح شغّل التالي في القائمة كلها،
            // وبعد الأخير ارجع للأول (تكرار مستمر).
            if (tawshihStations.length > 0) {
              const idx = tawshihStations.findIndex((s) => s.id === activeRadio.id);
              const next = tawshihStations[(idx + 1) % tawshihStations.length];
              const audioEl = audioRef.current;
              selectRadio(next);
              setAudioError(false);
              if (audioEl) {
                registerSources(next);
                audioEl.src = next.url;
                audioEl.load();
                audioEl.play().then(() => {
                  setIsPlaying(true);
                }).catch((err) => {
                  console.error('Tawshih next error:', err);
                  setAudioError(true);
                  setIsPlaying(false);
                });
              }
            } else {
              setIsPlaying(false);
            }
          } else if (sourcesRef.current.length > 1) {
            // البث المباشر قفل الاتصال من غير ما المستخدم يوقف — نجرب المصدر اللي بعده.
            advanceToFallback();
          } else {
            setIsPlaying(false);
          }
        }}
        onError={() => {
          // المصدر الحالي وقع: نحول للمصدر الاحتياطي التالي تلقائيًا قبل إظهار الخطأ.
          advanceToFallback();
        }}
        onStalled={() => {
          // البث اتوقف عن استقبال البيانات: نديّه فرصة قصيرة وبعدها نحول لمصدر تاني.
          handleStall();
        }}
        onTimeUpdate={() => {
          lastProgressRef.current = Date.now();
        }}
        onProgress={() => {
          lastProgressRef.current = Date.now();
        }}
        onPlaying={() => {
          clearStallTimer();
          lastProgressRef.current = Date.now();
          setIsPlaying(true);
          setAudioError(false);
        }}
      />
      
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center text-center gap-2 mt-2 sm:mt-4 relative z-10"
      >
        <div className="p-3 sm:p-4 rounded-full bg-teal-500/20 text-teal-600 dark:text-teal-400 mb-2">
          <Radio size={30} strokeWidth={1.5} className="sm:w-9 sm:h-9" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          {language === 'ar' ? 'إذاعة القرآن الكريم - قراء العالم' : 'Quran Radio - Reciters Around the World'}
        </h1>
        <p className="text-slate-600 dark:text-slate-400 max-w-xl text-sm sm:text-base">
          {language === 'ar' 
            ? 'استمع إلى تلاوات القرآن الكريم مرتبة حسب دولة القارئ، مع مجموعة خاصة من عمالقة التلاوة المصريين القدامى.'
            : 'Listen to Quran recitations grouped by the reciter’s country, including Egypt’s classic reciters.'}
        </p>
      </motion.div>

      {/* Categories Filter */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex overflow-x-auto hide-scrollbar gap-2 px-1 py-2 mt-2 -mx-4 sm:mx-0 sm:px-0 relative z-10"
      >
        {/* Adds padding to start and end for mobile scroll */}
        <div className="w-2 shrink-0 sm:hidden"></div>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-bold transition-all shrink-0 ${
              activeCategory === cat.id
                ? 'bg-teal-500 text-white shadow-md shadow-teal-500/20'
                : 'bg-white/60 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-700/50'
            }`}
          >
            {language === 'ar' ? cat.labelAr : cat.labelEn}
          </button>
        ))}
        <div className="w-2 shrink-0 sm:hidden"></div>
      </motion.div>

      {/* Search & Active Player Section */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="sticky top-[60px] sm:top-[70px] z-20 bg-slate-50/95 dark:bg-[#0f172a]/95 backdrop-blur-xl p-3 sm:p-4 -mx-4 rounded-3xl shadow-sm border border-slate-200/50 dark:border-slate-800/50 flex flex-col md:flex-row gap-3 sm:gap-4 items-center"
      >
        {/* Active Player Banner (Only shows if something is playing/selected) */}
        {activeRadio && (
          <div className="w-full md:w-1/2 flex items-center justify-between bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl p-2 sm:p-3 shadow-sm border border-teal-500/20">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-teal-500/10 flex items-center justify-center relative overflow-hidden shrink-0">
                {connectingId === activeRadio.id ? (
                  <Loader2 className="text-teal-500 w-5 h-5 sm:w-6 sm:h-6 animate-spin" />
                ) : isPlaying ? (
                  <div className="absolute inset-0 flex items-center justify-center gap-1">
                    <span className="w-1 h-3 bg-teal-500 rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
                    <span className="w-1 h-5 bg-teal-500 rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
                    <span className="w-1 h-4 bg-teal-500 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
                    <span className="w-1 h-2 bg-teal-500 rounded-full animate-pulse" style={{ animationDelay: '450ms' }} />
                  </div>
                ) : (
                  <Volume2 className="text-teal-500 w-5 h-5 sm:w-6 sm:h-6" />
                )}
              </div>
              <div className="overflow-hidden">
                <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                  {activeRadio.name}
                </h3>
                {activeRadio.sequential && (
                  <p className="text-[11px] sm:text-xs text-teal-600 dark:text-teal-400 font-medium truncate">
                    {language === 'ar'
                      ? `سورة ${SURAHS_METADATA[seqSurah - 1]?.nameAr ?? seqSurah} (${seqSurah}/114)`
                      : `Surah ${SURAHS_METADATA[seqSurah - 1]?.nameEn ?? seqSurah} (${seqSurah}/114)`}
                  </p>
                )}
                <p className="text-[11px] sm:text-xs text-teal-600 dark:text-teal-400 font-medium">
                  {connectingId === activeRadio.id
                    ? (language === 'ar' ? 'جاري الاتصال بالمصدر...' : 'Connecting to source...')
                    : audioError
                      ? (language === 'ar' ? 'تعذر التشغيل · إضغط لإعادة المحاولة' : 'Stream error · tap to retry')
                      : (isPlaying ? (language === 'ar' ? 'جاري البث مباشر...' : 'Live now...') : (language === 'ar' ? 'متوقف' : 'Paused'))}
                  {sourcesCount > 1 && (
                    <span className="text-slate-400 dark:text-slate-500">
                      {' · '}
                      {language === 'ar'
                        ? `المصدر ${sourceIndex + 1}/${sourcesCount}`
                        : `Source ${sourceIndex + 1}/${sourcesCount}`}
                    </span>
                  )}
                </p>
              </div>
            </div>
            
            <button 
              onClick={() => void handlePlayPause(activeRadio)}
              aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
              className={`w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-lg sm:rounded-xl flex items-center justify-center shadow-md transition-transform hover:scale-105 active:scale-95 ml-2 ${
                audioError ? 'bg-amber-500 text-white hover:bg-amber-600' : 'bg-teal-500 text-white hover:bg-teal-600'
              }`}
            >
              {connectingId === activeRadio.id ? (
                <Loader2 size={20} className="animate-spin" />
              ) : isPlaying ? (
                <Pause size={20} className="fill-current" />
              ) : (
                <Play size={20} className="fill-current ml-1" />
              )}
            </button>
          </div>
        )}

        {/* Search Bar */}
        <div className={`relative group ${activeRadio ? 'w-full md:w-1/2' : 'w-full'}`}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'ar' ? 'ابحث عن إذاعة قاريء أو برنامج...' : 'Search for a reciter or program...'}
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl sm:rounded-2xl py-3 px-10 sm:py-4 sm:px-12 outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500/50 transition-all text-sm sm:text-base shadow-sm"
            dir={language === 'ar' ? 'rtl' : 'ltr'}
          />
          <Search 
            className={`absolute top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-500 transition-colors ${language === 'ar' ? 'right-3' : 'left-3'}`}
            size={18} 
          />
        </div>
      </motion.div>

      {/* Radio List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-teal-600 dark:text-teal-400">
          <Loader2 size={32} className="animate-spin sm:w-10 sm:h-10" />
          <p className="font-medium text-base sm:text-lg">{language === 'ar' ? 'جاري تحميل الإذاعات...' : 'Loading radios...'}</p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-red-500 text-center">
          <AlertCircle size={40} className="sm:w-12 sm:h-12" />
          <p className="text-base sm:text-lg font-medium">{error}</p>
          <button
            type="button"
            onClick={() => setRetryToken((token) => token + 1)}
            className="rounded-xl bg-teal-500 px-5 py-2.5 font-bold text-white transition-colors hover:bg-teal-600"
          >
            {language === 'ar' ? 'إعادة المحاولة' : 'Try again'}
          </button>
        </div>
      ) : (
        <div className="relative z-10 block w-full space-y-8 overflow-visible pb-20 pt-2">
          <div className="relative z-30 block min-h-[76px] w-full rounded-2xl border border-emerald-400/50 bg-emerald-950 px-4 py-3 text-center opacity-100 shadow-lg shadow-emerald-950/20">
            <h2 className="text-lg font-extrabold text-emerald-100 sm:text-2xl">
              {language === 'ar' ? 'محطات القرآن الكريم والبث الإسلامي المباشر' : 'Live Quran and Islamic Radio Stations'}
            </h2>
            <p className="mt-1 text-xs font-medium text-emerald-200/80 sm:text-sm">
              {language === 'ar' ? 'اختر دولة أو محطة للاستماع مباشرة' : 'Choose a country or station to listen live'}
            </p>
          </div>
          {groupedRadios.length > 0 ? (
            groupedRadios.map((group) => (
              <section key={group.country} className="relative z-20 block w-full space-y-3 overflow-visible">
                <div className="relative z-30 flex min-h-[68px] w-full items-center gap-3 rounded-2xl border-2 border-teal-400 bg-slate-900 px-4 py-3 opacity-100 shadow-md shadow-teal-950/20" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-500 text-white">
                    <Radio size={18} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="block whitespace-nowrap text-base font-extrabold leading-6 text-white sm:text-xl">
                      {language === 'ar' ? countryLabels[group.country].ar : countryLabels[group.country].en}
                    </h2>
                    <p className="block whitespace-nowrap text-xs font-medium leading-5 text-teal-300">
                      {language === 'ar'
                        ? `${group.stations.length} محطة قرآن وتلاوات مباشرة`
                        : `${group.stations.length} Quran and live recitation stations`}
                    </p>
                  </div>
                  <div className="mr-auto hidden h-px flex-1 bg-teal-200 dark:bg-teal-800 sm:block" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                {group.stations.map((station, i) => {
              const isActive = activeRadio?.id === station.id;
              const isConnecting = connectingId === station.id;
              const isStationPlaying = isActive && isPlaying;
              const hasError = isActive && audioError && !isConnecting;
              const mirrorCount = stationSources(station).length;

              const statusLabel = isConnecting
                ? (language === 'ar' ? 'جاري الاتصال...' : 'Connecting...')
                : isStationPlaying
                  ? (language === 'ar' ? 'مباشر الآن' : 'Live now')
                  : hasError
                    ? (language === 'ar' ? 'تعذر التشغيل · إضغط للمحاولة' : 'Failed · tap to retry')
                    : isActive
                      ? (language === 'ar' ? 'متوقف مؤقتًا' : 'Paused')
                      : (language === 'ar' ? 'إضغط للتشغيل' : 'Tap to play');

              return (
                <motion.div
                  key={station.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.01 * Math.min(i, 30) }}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isStationPlaying}
                  aria-label={`${station.name} - ${statusLabel}`}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      void handlePlayPause(station);
                    }
                  }}
                  onClick={() => void handlePlayPause(station)}
                  className={`group relative flex cursor-pointer flex-col gap-3 overflow-hidden rounded-2xl border p-3 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 sm:p-3.5 ${
                    isStationPlaying
                      ? 'border-transparent bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-lg shadow-teal-500/25'
                      : hasError
                        ? 'border-amber-300 bg-amber-50/80 dark:border-amber-500/40 dark:bg-amber-500/10'
                        : isActive
                          ? 'border-teal-300 bg-teal-50/80 dark:border-teal-500/40 dark:bg-teal-500/10'
                          : 'border-slate-200 bg-white hover:border-teal-400/60 hover:shadow-md hover:shadow-teal-500/10 dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  {/* زخرفة خلفية للكارت الشغال */}
                  {isStationPlaying && (
                    <div
                      className="pointer-events-none absolute inset-0 opacity-10 mix-blend-overlay"
                      style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '16px 16px' }}
                    />
                  )}

                  <div className="relative z-10 flex items-start justify-between gap-2">
                    <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-all ${
                      isStationPlaying
                        ? 'bg-white/20 text-white backdrop-blur-sm'
                        : hasError
                          ? 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300'
                          : 'bg-slate-50 text-teal-600 group-hover:bg-teal-50 dark:bg-slate-800/60 dark:text-teal-400 dark:group-hover:bg-teal-900/30'
                    }`}>
                      {isConnecting ? (
                        <Loader2 size={20} className="animate-spin" />
                      ) : isStationPlaying ? (
                        <div className="flex items-end justify-center gap-0.5">
                          <span className="h-2 w-1 animate-pulse rounded-full bg-white" style={{ animationDelay: '0ms' }} />
                          <span className="h-3.5 w-1 animate-pulse rounded-full bg-white" style={{ animationDelay: '150ms' }} />
                          <span className="h-2.5 w-1 animate-pulse rounded-full bg-white" style={{ animationDelay: '300ms' }} />
                        </div>
                      ) : hasError ? (
                        <AlertCircle size={20} />
                      ) : (
                        <Radio size={20} strokeWidth={1.6} />
                      )}
                    </div>

                    <button
                      type="button"
                      aria-label={isStationPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
                      onClick={(event) => {
                        event.stopPropagation();
                        void handlePlayPause(station);
                      }}
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-all ${
                        isStationPlaying
                          ? 'bg-white text-teal-600 shadow-sm hover:scale-105'
                          : isConnecting
                            ? 'bg-teal-500/80 text-white'
                            : 'bg-slate-100 text-slate-500 hover:bg-teal-500 hover:text-white dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {isConnecting ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : isStationPlaying ? (
                        <Pause size={14} className="fill-current" />
                      ) : (
                        <Play size={14} className="ml-0.5 fill-current" />
                      )}
                    </button>
                  </div>

                  <div className="relative z-10 mt-0.5">
                    <h4
                      title={station.name}
                      className={`line-clamp-2 text-sm font-bold leading-snug transition-colors sm:text-[15px] ${
                        isStationPlaying ? 'text-white' : 'text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {station.name}
                    </h4>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-bold sm:text-[11px] ${
                        isStationPlaying
                          ? 'bg-white/20 text-white'
                          : hasError
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                            : isConnecting
                              ? 'bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300'
                              : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      }`}>
                        {isConnecting ? (
                          <Loader2 size={10} className="animate-spin" />
                        ) : isStationPlaying ? (
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-400" />
                        ) : hasError ? (
                          <AlertCircle size={10} />
                        ) : (
                          <span className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-teal-400' : 'bg-slate-300 dark:bg-slate-600'}`} />
                        )}
                        {statusLabel}
                      </span>

                      {mirrorCount > 1 && (
                        <span
                          title={language === 'ar' ? 'يوجد أكثر من مصدر بث مع تبديل تلقائي' : 'Multiple stream mirrors with auto-failover'}
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold sm:text-[11px] ${
                            isStationPlaying
                              ? 'bg-white/15 text-white'
                              : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          <Layers size={10} />
                          {language === 'ar' ? `${mirrorCount} مصادر` : `${mirrorCount} sources`}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
                </div>
              </section>
            ))
          ) : (
            <div className="col-span-full py-16 text-center text-slate-500">
              {language === 'ar' ? 'لم يتم العثور على إذاعات مطابقة للبحث.' : 'No radios found matching your search.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
