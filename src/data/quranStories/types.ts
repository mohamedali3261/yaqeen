export interface QuranStory {
  id: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  subtitleAr: string;
  chaptersAr: { title: string; text: string }[];
  contentAr: string;
  lessonAr: string;
  source: string;
  sourceUrl: string;
}
