import React, { useEffect, useState } from 'react';
import { ScrollText, ArrowRight, BookOpen, ExternalLink, Play, Pause, Square, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QURAN_STORIES } from '../data/quranStories';

export const QuranStoriesView: React.FC = () => {
  const { theme, showToast } = useApp();
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const selectedStory = QURAN_STORIES.find((story) => story.id === selectedStoryId);
  const surface = theme === 'light'
    ? 'bg-white/95 border-slate-200 text-slate-800'
    : 'bg-slate-900/95 border-slate-800 text-slate-100';

  useEffect(() => {
    const loadVoices = () => setAvailableVoices(window.speechSynthesis?.getVoices() || []);
    loadVoices();
    window.speechSynthesis?.addEventListener('voiceschanged', loadVoices);
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
    return () => {
      window.speechSynthesis?.removeEventListener('voiceschanged', loadVoices);
      window.speechSynthesis?.cancel();
    };
  }, [selectedStoryId]);

  const storyAudioText = selectedStory?.chaptersAr
    .map((chapter) => `${chapter.title}. ${chapter.text}`)
    .join('\n\n')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/[\u0660-\u0669\u06F0-\u06F9\d]+/g, ' ')
    .replace(/[،؛,:.!؟?]+/g, '. ')
    .replace(/[()[\]{}"«»'`…\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim() || '';

  const getArabicMaleVoice = (): SpeechSynthesisVoice | undefined => {
    const voices = availableVoices.length ? availableVoices : window.speechSynthesis.getVoices();
    const arabicVoices = voices.filter((voice) => /^ar(?:-|$)/i.test(voice.lang));
    const femaleTerms = /female|woman|zira|femin|انثى|أنثى|امرأة|بنت|ليلى|سارة|مريم/i;
    const maleTerms = /male|man|male voice|ذكر|رجل|طارق|فهد|ماجد|حسام|عمر|خالد|عبد/i;
    const maleArabicVoices = arabicVoices.filter((voice) => !femaleTerms.test(voice.name));
    return [...maleArabicVoices]
      .sort((a, b) => {
        const score = (voice: SpeechSynthesisVoice) =>
          (maleTerms.test(voice.name) ? 3 : 0) +
          (voice.localService ? 1 : 0) +
          (voice.lang.toLowerCase() === 'ar-sa' ? 1 : 0);
        return score(b) - score(a);
      })[0];
  };

  const playStoryAudio = () => {
    if (!('speechSynthesis' in window) || !storyAudioText) return;
    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      setIsSpeaking(true);
      return;
    }
    const arabicMaleVoice = getArabicMaleVoice();
    if (!arabicMaleVoice) {
      showToast(
        'لا يوجد صوت عربي',
        'لم يجد Chrome صوتًا عربيًا مثبتًا. جرّب فتح الموقع في Microsoft Edge، أو ثبّت حزمة صوت عربية من إعدادات Windows ثم أعد فتح الصفحة.'
      );
      return;
    }
    const chunks = storyAudioText.match(/[^.!؟]+[.!؟]?/g)?.map((chunk) => chunk.trim()).filter(Boolean) || [storyAudioText];
    window.speechSynthesis.cancel();
    chunks.forEach((chunk, index) => {
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.lang = arabicMaleVoice.lang;
      utterance.voice = arabicMaleVoice;
      utterance.rate = 0.85;
      utterance.pitch = 1;
      utterance.onend = () => {
        if (index === chunks.length - 1) {
          setIsSpeaking(false);
          setIsPaused(false);
        }
      };
      utterance.onerror = () => {
        if (index === chunks.length - 1) {
          setIsSpeaking(false);
          setIsPaused(false);
        }
      };
      window.speechSynthesis.speak(utterance);
    });
    setIsSpeaking(true);
    setIsPaused(false);
  };

  const pauseStoryAudio = () => {
    if (!window.speechSynthesis?.speaking) return;
    window.speechSynthesis.pause();
    setIsPaused(true);
    setIsSpeaking(false);
  };

  const stopStoryAudio = () => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
  };

  if (selectedStory) {
    return (
      <div className="relative z-10 isolate w-full max-w-5xl mx-auto space-y-6 pb-24 pt-4 opacity-100 overflow-visible">
        <button onClick={() => setSelectedStoryId(null)} className="relative z-10 inline-flex items-center gap-2 rounded-2xl border border-purple-500/30 bg-purple-500/10 px-4 py-2 text-sm font-bold text-purple-200 font-cairo hover:bg-purple-500/20">
          <ArrowRight className="w-4 h-4" /> العودة إلى قصص الأنبياء
        </button>
        <article className={`relative z-10 rounded-3xl border p-6 sm:p-10 shadow-2xl ${surface}`}>
          <header className="border-b border-white/10 pb-6 mb-6">
            <div className="inline-flex items-center gap-2 text-purple-300 text-sm font-bold font-cairo"><BookOpen className="w-4 h-4" /> قصة كاملة</div>
            <h1 className="text-2xl sm:text-4xl font-extrabold font-cairo mt-3">{selectedStory.titleAr}</h1>
            <p className="mt-4 max-w-3xl text-base sm:text-lg leading-9 text-slate-300 font-cairo">{selectedStory.subtitleAr}</p>
          </header>
          <div className="mb-8 flex flex-wrap items-center gap-2 rounded-2xl border border-purple-500/20 bg-purple-500/10 p-3">
            <div className="flex items-center gap-2 text-sm font-bold text-purple-200 font-cairo ml-2">
              <Volume2 className="w-4 h-4 text-purple-300" /> استماع للقصة
            </div>
            <button onClick={playStoryAudio} className="inline-flex items-center gap-2 rounded-xl bg-purple-500 px-3 py-2 text-xs font-bold text-white font-cairo hover:bg-purple-400">
              <Play className="w-3.5 h-3.5" /> {isPaused ? 'متابعة' : 'تشغيل'}
            </button>
            <button onClick={pauseStoryAudio} disabled={!isSpeaking} className="inline-flex items-center gap-2 rounded-xl border border-purple-400/30 px-3 py-2 text-xs font-bold text-purple-200 font-cairo disabled:opacity-40">
              <Pause className="w-3.5 h-3.5" /> إيقاف مؤقت
            </button>
            <button onClick={stopStoryAudio} disabled={!isSpeaking && !isPaused} className="inline-flex items-center gap-2 rounded-xl border border-slate-600 px-3 py-2 text-xs font-bold text-slate-300 font-cairo disabled:opacity-40">
              <Square className="w-3.5 h-3.5" /> إيقاف
            </button>
            <span className="text-[11px] text-slate-400 font-cairo">لن يبدأ التشغيل إلا بصوت عربي حتى لا يتم نطق القصة بالإنجليزية</span>
          </div>
          <div className="space-y-7">{selectedStory.chaptersAr.map((chapter) => (
              <section key={chapter.title}>
                <h2 className="text-xl sm:text-2xl font-extrabold text-purple-300 font-cairo mb-3 border-r-4 border-purple-400/70 pr-3">{chapter.title}</h2>
                <p className="whitespace-pre-line text-base sm:text-lg leading-[2.25] text-slate-200 font-cairo">{chapter.text}</p>
              </section>
            ))}</div>
          <div className="mt-8 space-y-4">
            <p className="rounded-2xl bg-purple-500/10 border border-purple-500/20 p-4 text-sm leading-8 text-purple-100 font-cairo"><strong>العبرة:</strong> {selectedStory.lessonAr}</p>
            {selectedStory.source && selectedStory.sourceUrl && (
              <a href={selectedStory.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-purple-300 underline font-cairo"><ExternalLink className="w-4 h-4" /> {selectedStory.source}</a>
            )}
          </div>
        </article>
      </div>
    );
  }

  return <div className="relative z-10 isolate w-full max-w-7xl mx-auto space-y-6 pb-24 pt-4 opacity-100 overflow-visible">
    <header className="text-center space-y-2"><div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-bold font-cairo"><ScrollText className="w-4 h-4" /> قصص الأنبياء</div><h1 className="text-2xl sm:text-3xl font-extrabold font-cairo">قصص الأنبياء والعبر</h1><p className="text-sm text-slate-400 font-cairo">اختر قصة لقراءتها كاملة من القصص الواردة في الملف الموثق</p></header>
    <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">{QURAN_STORIES.map((story, index) => <button key={story.id} onClick={() => setSelectedStoryId(story.id)} className={`relative z-10 min-h-56 rounded-3xl border p-6 text-right opacity-100 shadow-xl transition-all hover:-translate-y-1 hover:border-purple-400/60 hover:shadow-purple-950/30 ${surface}`}><span className="text-sm text-purple-400 font-mono">{String(index + 1).padStart(2, '0')}</span><h2 className="text-xl sm:text-2xl font-extrabold font-cairo mt-5">{story.titleAr}</h2><p className="text-base leading-8 text-slate-300 font-cairo mt-4 line-clamp-3">{story.summaryAr}</p><span className="inline-flex items-center gap-1 text-sm font-bold text-purple-300 font-cairo mt-5">قراءة القصة كاملة <ArrowRight className="w-3.5 h-3.5" /></span></button>)}</div>
  </div>;
};
