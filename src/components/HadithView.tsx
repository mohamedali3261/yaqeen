import React, { useMemo, useState } from 'react';
import { BookOpen, Search, Copy, Check } from 'lucide-react';
import { BOOKS_DATA } from '../data/booksData';
import { useApp } from '../context/AppContext';

export const HadithView: React.FC = () => {
  const { language, theme, showToast } = useApp();
  const [query, setQuery] = useState('');
  const [bookId, setBookId] = useState('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const books = BOOKS_DATA.filter((book) => book.category === 'hadith');
  const chapters = useMemo(
    () =>
      books
        .filter((book) => bookId === 'all' || book.id === bookId)
        .flatMap((book) =>
          book.chapters.map((chapter) => ({ ...chapter, bookTitle: book.titleAr, bookTitleEn: book.titleEn }))
        )
        .filter((chapter) => {
          const value = query.trim().toLowerCase();
          return !value || chapter.titleAr.includes(value) || chapter.contentAr.includes(value) ||
            chapter.titleEn.toLowerCase().includes(value) || chapter.contentEn.toLowerCase().includes(value);
        }),
    [books, bookId, query]
  );

  const copyHadith = async (id: string, title: string, content: string) => {
    await navigator.clipboard.writeText(`${title}\n\n${content}`);
    setCopiedId(id);
    showToast(language === 'ar' ? 'تم نسخ الحديث' : 'Hadith copied', language === 'ar' ? 'تم نسخ نص الحديث إلى الحافظة.' : 'The hadith was copied.');
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="relative z-10 isolate w-full max-w-7xl mx-auto space-y-6 pb-24 pt-4 opacity-100 overflow-visible">
      <header className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold font-cairo">
          <BookOpen className="w-4 h-4" /> السنة النبوية
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-cairo">الأحاديث النبوية</h1>
        <p className="text-sm text-slate-400 font-cairo">مختارات من صحيح البخاري وصحيح مسلم والأربعين النووية</p>
      </header>
      <div className="grid sm:grid-cols-[1fr_auto] gap-3">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث في الأحاديث..." className="w-full rounded-2xl border border-slate-700 bg-slate-900/70 py-3 pr-10 pl-4 text-sm font-cairo outline-none focus:border-amber-400" />
        </div>
        <select value={bookId} onChange={(e) => setBookId(e.target.value)} className="rounded-2xl border border-slate-700 bg-slate-900/70 px-4 py-3 text-sm font-cairo text-slate-200 outline-none">
          <option value="all">كل الكتب</option>
          {books.map((book) => <option key={book.id} value={book.id}>{book.titleAr}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {chapters.map((chapter) => (
          <article key={chapter.id} className={`rounded-3xl border p-5 sm:p-7 backdrop-blur-xl ${theme === 'light' ? 'bg-white/90 border-slate-200 text-slate-800' : 'bg-slate-900/75 border-slate-800 text-slate-100'}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs text-amber-400 font-cairo">{chapter.bookTitle}</span>
                <h2 className="text-lg font-bold font-cairo mt-1">{chapter.titleAr}</h2>
              </div>
              <button onClick={() => copyHadith(chapter.id, chapter.titleAr, chapter.contentAr)} className="p-2 rounded-xl bg-white/5 text-slate-400 hover:text-amber-300" title="نسخ">
                {copiedId === chapter.id ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <p className="whitespace-pre-line leading-loose text-base sm:text-lg font-cairo mt-5">{chapter.contentAr}</p>
            {chapter.explanationAr && <p className="mt-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-sm leading-7 text-emerald-100 font-cairo"><strong>الفائدة:</strong> {chapter.explanationAr}</p>}
          </article>
        ))}
        {!chapters.length && <p className="text-center text-slate-400 font-cairo py-12">لا توجد أحاديث مطابقة للبحث.</p>}
      </div>
    </div>
  );
};
