import React, { useState } from 'react';
import { BookMarked, ArrowRight, BookOpen } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SEERAH_CHAPTERS } from '../data/seerahData';

export const SeerahView: React.FC = () => {
  const { theme } = useApp();
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const selectedChapter = SEERAH_CHAPTERS.find((chapter) => chapter.id === selectedChapterId);
  const surface = theme === 'light'
    ? 'bg-white/95 border-slate-200 text-slate-800'
    : 'bg-slate-900/95 border-slate-800 text-slate-100';

  if (selectedChapter) {
    return (
      <div className="relative z-10 isolate w-full max-w-5xl mx-auto space-y-6 pb-24 pt-4 opacity-100 overflow-visible">
        <button
          onClick={() => setSelectedChapterId(null)}
          className="inline-flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-bold text-emerald-200 font-cairo hover:bg-emerald-500/20"
        >
          <ArrowRight className="w-4 h-4" /> العودة إلى فصول السيرة
        </button>
        <article className={`rounded-[2rem] border p-6 sm:p-10 shadow-2xl ${surface}`}>
          <header className="border-b border-white/10 pb-6 mb-7">
            <div className="inline-flex items-center gap-2 text-emerald-300 text-sm font-bold font-cairo">
              <BookMarked className="w-4 h-4" /> فصل من السيرة النبوية
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold font-cairo mt-3">{selectedChapter.titleAr}</h1>
            <p className="mt-4 max-w-3xl text-base sm:text-lg leading-9 text-slate-300 font-cairo">{selectedChapter.summaryAr}</p>
          </header>
          <div className="space-y-7">
            {selectedChapter.contentAr.map((paragraph, index) => (
              <section key={paragraph} className="relative pr-6">
                <span className="absolute right-0 top-1 h-3 w-3 rounded-full bg-emerald-400 ring-4 ring-emerald-400/15" />
                <span className="absolute right-[5px] top-4 bottom-[-1.75rem] w-px bg-emerald-500/25 last:hidden" />
                <p className="text-base sm:text-lg leading-[2.15] text-slate-200 font-cairo">{paragraph}</p>
                {index < selectedChapter.contentAr.length - 1 && <div className="mt-6 border-b border-white/5" />}
              </section>
            ))}
          </div>
          <div className="mt-8 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-sm leading-8 text-emerald-100 font-cairo">
            <strong>المصادر:</strong> {selectedChapter.sources.join(' • ')}
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="relative z-10 isolate w-full max-w-7xl mx-auto space-y-7 pb-24 pt-4 opacity-100 overflow-visible">
      <header className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold font-cairo">
          <BookMarked className="w-4 h-4" /> السيرة النبوية
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-cairo">السيرة النبوية الشريفة</h1>
        <p className="text-sm text-slate-400 font-cairo">فصول مرتبة من المولد إلى الوفاة والشمائل</p>
      </header>
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {SEERAH_CHAPTERS.map((chapter, index) => (
          <button
            key={chapter.id}
            onClick={() => setSelectedChapterId(chapter.id)}
            className={`group relative min-h-56 overflow-hidden rounded-[2rem] border p-6 text-right shadow-xl transition-all hover:-translate-y-1 hover:border-emerald-400/70 hover:shadow-emerald-950/30 ${surface}`}
          >
            <div className="absolute -left-10 -top-10 h-32 w-32 rounded-full border border-emerald-400/10 bg-emerald-500/5 transition-transform group-hover:scale-150" />
            <div className="relative z-10 flex items-center justify-between">
              <span className="text-sm font-mono text-emerald-400">{String(index + 1).padStart(2, '0')}</span>
              <BookOpen className="h-5 w-5 text-emerald-400/70" />
            </div>
            <h2 className="relative z-10 mt-6 text-xl sm:text-2xl font-extrabold font-cairo">{chapter.titleAr}</h2>
            <p className="relative z-10 mt-3 line-clamp-3 text-base leading-8 text-slate-300 font-cairo">{chapter.summaryAr}</p>
            <span className="relative z-10 mt-5 inline-flex items-center gap-1 text-sm font-bold text-emerald-300 font-cairo">
              قراءة الفصل <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
