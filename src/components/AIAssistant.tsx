import React, { useState } from 'react';
import { SchoolData, AIReport } from '../types';
import { 
  Sparkles, Check, AlertTriangle, Send, 
  HelpCircle, MessageSquare, Compass, BarChart2 
} from 'lucide-react';

interface AIAssistantProps {
  schoolData: SchoolData;
  report: AIReport;
  onApplyAIModification: (prompt: string) => Promise<{ success: boolean; message?: string }>;
}

export default function AIAssistant({ schoolData, report, onApplyAIModification }: AIAssistantProps) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);

  // Ready-made prompt templates in Arabic for easy 1-click testing
  const promptTemplates = [
    { text: 'أفرغ صبيحة الأحد بالكامل لأستاذ الرياضيات بلقاسم', label: 'تفريغ الأحد لبلقاسم' },
    { text: 'أريد نقل حصص الرياضة (التربية البدنية المرواني) لتكون دائماً في الحصص الأخيرة مساءً', label: 'تأخير حصص الرياضة مساءً' },
    { text: 'غير إسناد مادة اللغة الفرنسية لقسم الأولى متوسط 1 إلى الأستاذة زيتوني بدلاً من مخلوف', label: 'تعديل إسناد الفرنسية 1AM' },
    { text: 'أعطني نصائح بيداغوجية إضافية مخصصة للتحضير لامتحان الرابعة متوسط (BEM) في متوسطتنا', label: 'نصائح لشهادة التعليم المتوسط' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setAiMessage(null);
    try {
      const result = await onApplyAIModification(prompt);
      if (result.success && result.message) {
        setAiMessage(result.message);
        setPrompt('');
      }
    } catch (err) {
      console.error(err);
      setAiMessage("عذراً، حدث خطأ أثناء الاتصال بخلية التوجيه الذكي للمتوسطة.");
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateClick = (text: string) => {
    setPrompt(text);
  };

  // Determine comfort rating colors
  const getSatisfiedColor = (val: number) => {
    if (val >= 80) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (val >= 60) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  return (
    <div className="bg-slate-900 text-white rounded-2xl shadow-xl p-6 border border-slate-800 text-right" dir="rtl" id="ai-assistant-panel">
      
      {/* Visual KPI indicators */}
      <h2 className="text-xl font-bold flex items-center gap-2 mb-1">
        <Sparkles className="w-5 h-5 text-blue-400 animate-pulse" />
        <span>مساعد التوجيه والتحليل البيداغوجي بالذكاء الاصطناعي</span>
      </h2>
      <p className="text-xs text-slate-400 mb-6 font-normal">لوحة قياس الجودة المدرسية المترابطة بالتشريعات الوطنية الجزائرية والتوزيع العادل للساعات.</p>

      {/* KPI Stats Grid */}
      {report.stats.unplacedCount && report.stats.unplacedCount > 0 ? (
        <div className="bg-rose-950/60 border border-rose-800 rounded-2xl p-4 text-xs text-rose-200 mb-6 leading-relaxed">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
            <span className="font-extrabold text-sm text-rose-300">تنبيه بيداغوجي: يوجد تعارض مادي يمنع جدولة {report.stats.unplacedCount} حصص</span>
          </div>
          
          <div className="bg-rose-900/40 border border-rose-800/50 rounded-xl p-3.5 mb-4 text-xs text-rose-100 leading-relaxed">
            <span className="font-extrabold text-rose-300 text-sm block mb-1">📕 توضيح هام: ماذا يعني اللون الأحمر وقيد "معلّقة"؟</span>
            كلمة <strong className="text-white">"معلّقة"</strong> باللون الأحمر تعني أن هذه الحصص المقررة بيداغوجياً <strong className="text-white">لم نجد لها مكاناً شاغراً متوافقاً في جدول الأسبوع</strong>.
            إذا قام النظام بفرض جدولتها في الفراغات المتبقية تلقائياً، فسينتج عن ذلك <strong className="text-rose-300">"تضارب تربوي خطير"</strong> (مثال: أستاذ واحد يبرمج له جدول ليدرّس قسمين مختلفين تماماً في نفس الغرفة وعين الساعة، أو أن القسم يدخل له أستاذان في آن واحد).
            لحماية دقة توقيت مؤسستكم وتجنب الأخطاء، يقوم الذكاء الاصطناعي بتعليق هذه الساعات الإضافية لتتمكن من مراجعتها!
          </div>

          <p className="mb-3 text-slate-300">
            الحصص المطالب مراجعة قيودها المادية لبرمجتها حالياً:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {report.stats.unplacedSessions?.map((sess, idx) => (
              <div key={idx} className="bg-rose-900/40 border border-rose-900/60 p-2.5 rounded-lg flex justify-between items-center text-right">
                <div>
                  <span className="font-bold text-white block">{sess.className} - {sess.subjectName}</span>
                  <span className="text-[10px] text-slate-400 font-sans block mt-0.5">
                    {sess.type === 'lecture' ? 'درس عادي' : sess.type === 'tp' ? 'أعمال تطبيقية' : sess.type === 'td' ? 'أعمال موجهة' : 'حصة استدراك'} 
                    {sess.group !== 'all' ? ` (الفوج ${sess.group})` : ''}
                  </span>
                </div>
                <span className="bg-rose-500/15 text-rose-300 text-[9px] px-2 py-0.5 rounded-full font-bold border border-rose-500/20">معلّقة</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[10px] text-rose-300/80 font-bold leading-relaxed">
            💡 كيف تحافظ على اكتمال الجدول وتحل هذه التعليقات؟ يرجى الدخول إلى شاشة مدخلات المؤسسة وتخفيف قيود "اليوم البيداغوجي المروّح للأساتذة" (أو استبدال الإسناد المزدوج)، فكلما زادت الساعات الشاغرة الموفرة، وجد النظام مساحة لتوزيعها بسلاسة وبدون أي تعليق!
          </p>
        </div>
      ) : null}

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        
        {/* KPI 1: Scheduled hours */}
        <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/60">
          <span className="block text-[10px] text-slate-400 font-bold mb-1">إجمالي الحصص الأسبوعية</span>
          <div className="flex items-baseline gap-1.5 justify-end">
            <span className="text-sm text-slate-400 font-sans">حصة</span>
            <span className="text-2xl font-bold text-white font-sans">{report.stats.totalHours}</span>
          </div>
          <p className="text-[9px] text-slate-400 mt-1">تغطي كافة المناهج المفتوحة</p>
        </div>

        {/* KPI 2: TP split hours */}
        <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/60">
          <span className="block text-[10px] text-slate-400 font-bold mb-1">حصص التفويج (الأفواج الفرعية)</span>
          <div className="flex items-baseline gap-1.5 justify-end">
            <span className="text-sm text-blue-300 font-sans">فوج</span>
            <span className="text-2xl font-bold text-blue-400 font-sans">{report.stats.splitHours}</span>
          </div>
          <p className="text-[9px] text-blue-300/80 mt-1">تنشيط مخبري متوازن (علوم، فيزياء)</p>
        </div>

        {/* KPI 3: Idle Gaps */}
        <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/60">
          <span className="block text-[10px] text-slate-400 font-bold mb-1">ساعات الفراغ (وسط اليوم للأساتذة)</span>
          <div className="flex items-baseline gap-1.5 justify-end">
            <span className="text-sm text-slate-400 font-sans">ساعة شواغر</span>
            <span className={`text-2xl font-bold font-sans ${report.stats.gapsCount <= 3 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {report.stats.gapsCount}
            </span>
          </div>
          <div className="mt-1">
            {report.stats.gapsCount <= 2 ? (
              <span className="inline-block px-1.5 py-0.5 rounded text-[8px] bg-emerald-500/10 text-emerald-400 font-bold">نموذجي جداً</span>
            ) : (
              <span className="inline-block px-1.5 py-0.5 rounded text-[8px] bg-amber-500/10 text-amber-400 font-bold">بين الفترتين</span>
            )}
          </div>
        </div>

        {/* KPI 4: Pupil Satisfaction */}
        <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/60">
          <span className="block text-[10px] text-slate-400 font-bold mb-1">مؤشر راحة التلاميذ</span>
          <div className="flex items-baseline justify-between mt-1">
            <div className={`px-2 py-0.5 rounded text-[10px] font-bold ${getSatisfiedColor(report.stats.studentSatisfaction)}`}>
              {report.stats.studentSatisfaction}%
            </div>
            <span className="text-xs text-slate-400">توزيع متتالي ممتاز</span>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden mt-3">
            <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${report.stats.studentSatisfaction}%` }}></div>
          </div>
        </div>

        {/* KPI 5: Teacher Satisfaction */}
        <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/60">
          <span className="block text-[10px] text-slate-400 font-bold mb-1">مؤشر رضا الأساتذة</span>
          <div className="flex items-baseline justify-between mt-1">
            <div className={`px-2 py-0.5 rounded text-[10px] font-bold ${getSatisfiedColor(report.stats.teacherSatisfaction)}`}>
              {report.stats.teacherSatisfaction}%
            </div>
            <span className="text-xs text-slate-400">جداول خالية من الفجوات</span>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden mt-3">
            <div className="bg-blue-400 h-full transition-all duration-500" style={{ width: `${report.stats.teacherSatisfaction}%` }}></div>
          </div>
        </div>
      </div>

      {/* Advice & recommendation panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        
        {/* Direct Advice */}
        <div className="bg-slate-800/40 p-5 rounded-2xl border border-slate-800 text-sm">
          <h3 className="text-md font-bold text-slate-200 mb-3 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-emerald-400" />
            <span>تقرير توازن التوزيع الزمني</span>
          </h3>
          <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
            {report.advice.map((item, idx) => (
              <li key={idx} className="flex gap-2 items-start justify-start">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Pedagogical Tips */}
        <div className="bg-slate-800/40 p-5 rounded-2xl border border-slate-800 text-sm">
          <h3 className="text-md font-bold text-slate-200 mb-3 flex items-center gap-2">
            <Compass className="w-4 h-4 text-blue-400" />
            <span>نصائح تربوية تنظيمية جزائرية</span>
          </h3>
          <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
            {report.pedagogicalTips.map((item, idx) => (
              <li key={idx} className="flex gap-2 items-start justify-start">
                <Compass className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Interactive Command Input Box */}
      <div className="border-t border-slate-800 pt-6">
        <h3 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-blue-400" />
          <span>توجيه المحور الذكي - اكتب تعليماتك للبناء التربوي</span>
        </h3>
        <p className="text-xs text-slate-400 mb-4 font-normal">
          يمكنك إدخال تعديلات محددة على جداول الأساتذة أو حصص الأقسام، دون الحاجة لتغيير كل شيء يدوياً. سيقوم المساعد الذكي بتحليل طلبك وترجمته إلى تعديلات وقواعد إسناد، ويعيد صياغة المخطط مع الاحتفاظ بنظام تعارضات آمن تماماً.
        </p>

        {/* AI feedback Alert box */}
        {aiMessage && (
          <div className="bg-blue-950/40 border border-blue-800 rounded-xl p-4 text-xs text-blue-300 leading-relaxed mb-4">
            <h4 className="font-bold mb-1 flex items-center gap-1.5 text-blue-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>استشارة المستشار البيداغوجي للذكاء الاصطناعي:</span>
            </h4>
            <p className="font-medium whitespace-pre-wrap">{aiMessage}</p>
          </div>
        )}

        {/* Form panel */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="مثال: انقل حصة الفيزياء للأولى متوسط 1 لتكون صبيحة الأحد، أو غير إسناد الرسم للمستوى الثالث..."
              rows={3}
              className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl text-xs text-slate-200 outline-none transition-colors leading-relaxed placeholder-slate-600 block resize-none"
              id="ai-prompt-input"
            />
            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              className="absolute left-2.5 bottom-2.5 px-4 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-800 disabled:text-slate-500 leading-none transition-all rounded-lg font-bold text-xs flex items-center gap-1.5 text-white cursor-pointer select-none"
              id="ai-prompt-submit"
            >
              {loading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  <span>معالجة التوجيه...</span>
                </>
              ) : (
                <>
                  <Send className="w-3 h-3" />
                  <span>تحديث بالذكاء الاصطناعي</span>
                </>
              )}
            </button>
          </div>

          {/* Prompt Templates selection buttons */}
          <div className="space-y-2">
            <span className="text-[10px] text-slate-500 font-bold block mb-1">تعليمات تجريبية سريعة بالذكاء الاصطناعي (اضغط للتجربة):</span>
            <div className="flex flex-wrap gap-2 text-[10px] leading-none font-semibold">
              {promptTemplates.map((tpl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleTemplateClick(tpl.text)}
                  className="px-3 py-2 bg-slate-800/50 border border-slate-700 hover:border-blue-500/50 hover:bg-slate-800 text-slate-300 rounded-lg transition-colors cursor-pointer text-right"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>
        </form>
      </div>

    </div>
  );
}
