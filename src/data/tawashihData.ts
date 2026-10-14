export interface TawshihTrack {
  id: string;
  titleAr: string;
  url: string;
}

export interface TawshihArtist {
  id: string;
  nameAr: string;
  nameEn: string;
  tracks: TawshihTrack[];
}

// تواشيح وابتهالات — روابط archive.org تم التحقق منها (audio/mpeg).
export const TAWASHIH_ARTISTS: TawshihArtist[] = [
  {
    "id": "nasr_elden_tobar",
    "nameAr": "نصر الدين طوبار",
    "nameEn": "Nasr El-Din Tobar",
    "tracks": [
      {
        "id": "nasr_elden_tobar-1",
        "titleAr": "يا مالك الملك",
        "url": "https://archive.org/download/nasr_elden_tobar/ya_malek_almolk.mp3"
      },
      {
        "id": "nasr_elden_tobar-2",
        "titleAr": "هو الله",
        "url": "https://archive.org/download/nasr_elden_tobar/hoa_allah.mp3"
      },
      {
        "id": "nasr_elden_tobar-3",
        "titleAr": "دعوة المظلوم",
        "url": "https://archive.org/download/nasr_elden_tobar/da3ot_almathlom.mp3"
      },
      {
        "id": "nasr_elden_tobar-4",
        "titleAr": "مجيب السائلين",
        "url": "https://archive.org/download/nasr_elden_tobar/mojeeb_alsaaleen.mp3"
      },
      {
        "id": "nasr_elden_tobar-5",
        "titleAr": "جل المنادي",
        "url": "https://archive.org/download/nasr_elden_tobar/jl_almonady.mp3"
      },
      {
        "id": "nasr_elden_tobar-6",
        "titleAr": "رباه",
        "url": "https://archive.org/download/nasr_elden_tobar/rabaho.mp3"
      },
      {
        "id": "nasr_elden_tobar-7",
        "titleAr": "حنيني",
        "url": "https://archive.org/download/nasr_elden_tobar/haneny.mp3"
      },
      {
        "id": "nasr_elden_tobar-8",
        "titleAr": "يا منقذي",
        "url": "https://archive.org/download/nasr_elden_tobar/ya_monkezy.mp3"
      },
      {
        "id": "nasr_elden_tobar-9",
        "titleAr": "ضياؤك مشكاتي",
        "url": "https://archive.org/download/nasr_elden_tobar/dyaok_meshkaty.mp3"
      },
      {
        "id": "nasr_elden_tobar-10",
        "titleAr": "في السماء إله",
        "url": "https://archive.org/download/nasr_elden_tobar/fe_alsamaa_elah.mp3"
      },
      {
        "id": "nasr_elden_tobar-11",
        "titleAr": "قطرة من نداك",
        "url": "https://archive.org/download/nasr_elden_tobar/katrat_mn_nadak.mp3"
      },
      {
        "id": "nasr_elden_tobar-12",
        "titleAr": "أنا العبد",
        "url": "https://archive.org/download/nasr_elden_tobar/ana_al3abd.mp3"
      },
      {
        "id": "nasr_elden_tobar-13",
        "titleAr": "الطير سبحوه",
        "url": "https://archive.org/download/nasr_elden_tobar/altayr_sab7ho.mp3"
      },
      {
        "id": "nasr_elden_tobar-14",
        "titleAr": "يا بارئ الكون",
        "url": "https://archive.org/download/nasr_elden_tobar/ya_barea_alkon.mp3"
      }
    ]
  },
  {
    "id": "Sheikh-Taha-Al-Fashni-Ibtihalat",
    "nameAr": "طه الفشني",
    "nameEn": "Taha Al-Fashni",
    "tracks": [
      {
        "id": "Sheikh-Taha-Al-Fashni-Ibtihalat-1",
        "titleAr": "مولاي كتبت رحمة الناس عليك",
        "url": "https://archive.org/download/Sheikh-Taha-Al-Fashni-Ibtihalat/%D9%85%D9%88%D9%84%D8%A7%D9%89%20%D9%83%D8%AA%D8%A8%D8%AA%20%D8%B1%D8%AD%D9%85%D8%A9%20%D8%A7%D9%84%D9%86%D8%A7%D8%B3%20%D8%B9%D9%84%D9%8A%D9%83%20%20%20%D8%B7%D9%87%20%D8%A7%D9%84%D9%81%D8%B4%D9%86%D9%8A%20%20%20%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%D8%A7%D8%AA.mp3"
      },
      {
        "id": "Sheikh-Taha-Al-Fashni-Ibtihalat-2",
        "titleAr": "صلى الله على محمد",
        "url": "https://archive.org/download/Sheikh-Taha-Al-Fashni-Ibtihalat/%D8%B5%D9%84%D9%89%20%D8%A7%D9%84%D9%84%D9%87%20%D8%B9%D9%84%D9%89%20%D9%85%D8%AD%D9%85%D8%AF%20%20%20%D8%B7%D9%87%20%D8%A7%D9%84%D9%81%D8%B4%D9%86%D9%8A%20%20%20%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%D8%A7%D8%AA.mp3"
      },
      {
        "id": "Sheikh-Taha-Al-Fashni-Ibtihalat-3",
        "titleAr": "مالك الملك",
        "url": "https://archive.org/download/Sheikh-Taha-Al-Fashni-Ibtihalat/%D9%85%D8%A7%D9%84%D9%83%20%D8%A7%D9%84%D9%85%D9%84%D9%83%20%20%20%D8%B7%D9%87%20%D8%A7%D9%84%D9%81%D8%B4%D9%86%D9%8A%20%20%20%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%D8%A7%D8%AA.mp3"
      },
      {
        "id": "Sheikh-Taha-Al-Fashni-Ibtihalat-4",
        "titleAr": "لي فيك يا أرض الحجاز حبيب",
        "url": "https://archive.org/download/Sheikh-Taha-Al-Fashni-Ibtihalat/%D9%84%D9%8A%20%D9%81%D9%8A%D9%83%20%D9%8A%D8%A7%20%D8%A3%D8%B1%D8%B6%20%D8%A7%D9%84%D8%AD%D8%AC%D8%A7%D8%B2%20%D8%AD%D8%A8%D9%8A%D8%A8%20%20%20%D8%B7%D9%87%20%D8%A7%D9%84%D9%81%D8%B4%D9%86%D9%8A%20%20%20%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%D8%A7%D8%AA.mp3"
      },
      {
        "id": "Sheikh-Taha-Al-Fashni-Ibtihalat-5",
        "titleAr": "رسول الله يا خير البرايا",
        "url": "https://archive.org/download/Sheikh-Taha-Al-Fashni-Ibtihalat/%D8%B1%D8%B3%D9%88%D9%84%20%D8%A7%D9%84%D9%84%D9%87%20%D9%8A%D8%A7%20%D8%AE%D9%8A%D8%B1%20%D8%A7%D9%84%D8%A8%D8%B1%D8%A7%D9%8A%D8%A7%20%D8%B7%D9%87%20%D8%A7%D9%84%D9%81%D8%B4%D9%86%D9%8A%20%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%D8%A7%D8%AA.mp3"
      },
      {
        "id": "Sheikh-Taha-Al-Fashni-Ibtihalat-6",
        "titleAr": "المولد النبوي",
        "url": "https://archive.org/download/Sheikh-Taha-Al-Fashni-Ibtihalat/%D8%A7%D9%84%D9%85%D9%88%D9%84%D8%AF%20%D8%A7%D9%84%D9%86%D8%A8%D9%88%D9%8A%20%20%20%D8%B7%D9%87%20%D8%A7%D9%84%D9%81%D8%B4%D9%86%D9%8A%20%20%20%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%D8%A7%D8%AA.mp3"
      }
    ]
  },
  {
    "id": "Sheikh-Abdulsameem-Bayoumi-Ibtihalat",
    "nameAr": "عبد السميع بيومي",
    "nameEn": "Abdel Samie Bayoumi",
    "tracks": [
      {
        "id": "Sheikh-Abdulsameem-Bayoumi-Ibtihalat-1",
        "titleAr": "مولاي",
        "url": "https://archive.org/download/Sheikh-Abdulsameem-Bayoumi-Ibtihalat/%D9%85%D9%88%D9%84%D8%A7%D9%8A%20%20%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B3%D9%85%D9%8A%D8%B9%20%D8%A8%D9%8A%D9%88%D9%85%D9%8A%20%20%20%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%20%D9%81%D8%AC%D8%B1%20%D9%81%D9%8A%20%D8%A7%D9%84%D8%B3%D8%A8%D8%B9%D9%8A%D9%86%D9%8A%D8%A7%D8%AA%20%20%20%D8%AD%D8%B5%D8%B1%D9%8A%D9%8B%D8%A7.mp3"
      },
      {
        "id": "Sheikh-Abdulsameem-Bayoumi-Ibtihalat-2",
        "titleAr": "يا بشير الرحمة (موشح)",
        "url": "https://archive.org/download/Sheikh-Abdulsameem-Bayoumi-Ibtihalat/%D9%8A%D8%A7%20%D8%A8%D8%B4%D9%8A%D8%B1%20%D8%A7%D9%84%D8%B1%D8%AD%D9%85%D9%87%20%20%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B3%D9%85%D9%8A%D8%B9%20%D8%A8%D9%8A%D9%88%D9%85%D9%8A%20%20%20%D9%85%D9%88%D8%B4%D8%AD%20%D9%85%D9%86%20%D8%AA%D8%B3%D8%AC%D9%8A%D9%84%D8%A7%D8%AA%20%D8%A7%D9%84%D8%A5%D8%B0%D8%A7%D8%B9%D8%A9.mp3"
      },
      {
        "id": "Sheikh-Abdulsameem-Bayoumi-Ibtihalat-3",
        "titleAr": "جل الإله",
        "url": "https://archive.org/download/Sheikh-Abdulsameem-Bayoumi-Ibtihalat/%D8%AC%D9%84%20%D8%A7%D9%84%D8%A5%D9%84%D9%87%20%20%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B3%D9%85%D9%8A%D8%B9%20%D8%A8%D9%8A%D9%88%D9%85%D9%8A%20%20%20%D9%85%D9%86%20%D8%AA%D8%B3%D8%AC%D9%8A%D9%84%D8%A7%D8%AA%20%D8%A7%D9%84%D8%A5%D8%B0%D8%A7%D8%B9%D8%A9.mp3"
      },
      {
        "id": "Sheikh-Abdulsameem-Bayoumi-Ibtihalat-4",
        "titleAr": "يا واحدًا فردًا",
        "url": "https://archive.org/download/Sheikh-Abdulsameem-Bayoumi-Ibtihalat/%D9%8A%D8%A7%20%D9%88%D8%A7%D8%AD%D8%AF%D9%8B%D8%A7%20%D9%81%D8%B1%D8%AF%D9%8B%D8%A7%20%20%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B3%D9%85%D9%8A%D8%B9%20%D8%A8%D9%8A%D9%88%D9%85%D9%8A%20%20%20%D9%85%D9%86%20%D8%AA%D8%B3%D8%AC%D9%8A%D9%84%D8%A7%D8%AA%20%D8%A7%D9%84%D8%A5%D8%B0%D8%A7%D8%B9%D8%A9.mp3"
      }
    ]
  },
  {
    "id": "Sheikh-Sayed-Al-Naqshbandi-Ibtihalat",
    "nameAr": "سيد النقشبندي",
    "nameEn": "Sayed Al-Naqshbandi",
    "tracks": [
      {
        "id": "Sheikh-Sayed-Al-Naqshbandi-Ibtihalat-1",
        "titleAr": "اللهم صل على سيدنا محمد",
        "url": "https://archive.org/download/Sheikh-Sayed-Al-Naqshbandi-Ibtihalat/%D8%A7%D9%84%D9%84%D9%87%D9%85%20%D8%B5%D9%84%D9%90%20%D8%B9%D9%84%D9%89%20%D8%B3%D9%8A%D8%AF%D9%86%D8%A7%20%D9%85%D8%AD%D9%85%D8%AF%20%2B%20%D9%86%D8%B3%D8%A8%20%D8%B4%D8%B1%D9%8A%D9%81%20%20%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%B3%D9%8A%D8%AF%20%D8%A7%D9%84%D9%86%D9%82%D8%B4%D8%A8%D9%86%D8%AF%D9%8A%20%20%D8%A7%D9%84%D9%85%D8%B3%D8%AC%D8%AF%20%D8%A7%D9%84%D8%A7%D8%AD%D9%85%D8%AF%D9%89%20%D8%A8%D9%80%20%D8%B7%D9%86%D8%B7%D8%A7.mp3"
      },
      {
        "id": "Sheikh-Sayed-Al-Naqshbandi-Ibtihalat-2",
        "titleAr": "عيدوا عليا الوصال",
        "url": "https://archive.org/download/Sheikh-Sayed-Al-Naqshbandi-Ibtihalat/%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%20%D8%B3%D9%8A%D8%AF%20%D8%A7%D9%84%D9%86%D9%82%D8%B4%D8%A8%D9%86%D8%AF%D9%89%20%20%20%20%D8%B9%D9%8A%D8%AF%D9%88%D8%A7%20%D8%B9%D9%84%D9%8A%D8%A7%20%D8%A7%D9%84%D9%88%D8%B5%D8%A7%D9%84%20_%20%D8%A7%D8%A8%D8%AA%D9%87%D8%A7%D9%84%20%D9%86%D8%A7%D8%AF%D8%B1%20%D9%85%D9%86%20%D8%B3%D9%88%D8%B1%D9%8A%D8%A7%201958%20%D9%85.mp3"
      }
    ]
  }
];
