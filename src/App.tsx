import React, { useState, useEffect, useMemo } from 'react';
import { 
  SchoolData, TimetableGrid, Subject, AIReport, 
  DEFAULT_SUBJECTS, DEFAULT_CURRICULUM 
} from './types';
import { generateTimetables } from './utils/scheduler';
import { getDemoSchoolData } from './utils/demoData';

import InputsManager from './components/InputsManager';
import SchedulesView from './components/SchedulesView';
import AIAssistant from './components/AIAssistant';

import { 
  School, Calendar, HelpCircle, Save, CheckCircle, 
  Sparkles, Check, AlertCircle, Info, RefreshCw
} from 'lucide-react';

const LOCAL_STORAGE_KEY = 'algerian_middle_school_scheduler_data_v1';
const LOCAL_STORAGE_GRID_KEY = 'algerian_middle_school_grid_data_v1';

export default function App() {
  // 1. Core States
  const [schoolData, setSchoolData] = useState<SchoolData>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error("Error reading schoolData from localStorage:", e);
    }
    return {
      schoolName: 'الجمهورية الجزائرية - متوسطة نموذجية',
      classes: [],
      teachers: [],
      assignments: [],
      curriculum: JSON.parse(JSON.stringify(DEFAULT_CURRICULUM))
    };
  });

  const [grid, setGrid] = useState<TimetableGrid>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_GRID_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error("Error reading grid from localStorage:", e);
    }
    return {};
  });

  const [alertMessage, setAlertMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);
  const [isFreshlyGenerated, setIsFreshlyGenerated] = useState(false);

  // Auto-Save schoolData changes to localStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(schoolData));
  }, [schoolData]);

  // Save Grid changes to localStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_GRID_KEY, JSON.stringify(grid));
  }, [grid]);

  // Show auto-dismiss status alerts
  const showAlert = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setAlertMessage({ text, type });
    setTimeout(() => {
      setAlertMessage(null);
    }, 4500);
  };

  // 2. Scheduler Trigger
  // Computes active schedules and ratings dynamically based on current schoolData inputs
  const schedulerResult = useMemo(() => {
    if (schoolData.classes.length === 0 || schoolData.teachers.length === 0) {
      return {
        grid: {},
        report: {
          stats: { totalHours: 0, splitHours: 0, gapsCount: 0, studentSatisfaction: 0, teacherSatisfaction: 0 },
          advice: ["يرجى إدخال الأقسام وتعيين أساتذة لكل مادة مدرسة للبدء في توليد الجداول."],
          pedagogicalTips: ["اليوم البيداغوجي لأساتذة المادة يتم توحيده وطنياً لغرض الندوات البيداغوجية المتكررة."]
        }
      };
    }
    return generateTimetables(schoolData);
  }, [schoolData]);

  // Active report analysis
  const activeReport: AIReport = schedulerResult.report;

  // Manual regenerate schedules handler
  const handleGenerateSchedules = () => {
    if (schoolData.classes.length === 0) {
      showAlert("الرجاء إضافة أقسام (classes) أولاً لتجربة التوليد.", "error");
      return;
    }
    if (schoolData.teachers.length === 0) {
      showAlert("الرجاء إضافة هيئة تدريسية وتعيين أساتذة (teachers) أولاً لتوليد المخطط.", "error");
      return;
    }

    const { grid: nextGrid } = generateTimetables(schoolData);
    setGrid(nextGrid);
    setIsFreshlyGenerated(true);
    showAlert("تم توليد ومطابقة جداول المؤسسة لـ 5 أيام خالية من التعارضات بنجاح!", "success");
  };

  // Quick Demo Tryout Initializer
  const handleTriggerDemo = () => {
    const demo = getDemoSchoolData();
    setSchoolData(demo);
    
    // Auto generate schedule for the newly populated demo dataset
    const result = generateTimetables(demo);
    setGrid(result.grid);
    setIsFreshlyGenerated(true);

    showAlert("تم تفعيل وضع التجربة الفوري! تم ملء 8 أقسام و 15 أستاذاً وتوزيع المناهج الوطنية آلياً بنجاح.", "success");
  };

  // AI-Assisted Interactive Schedule Modifcation Handler
  const handleApplyAIModification = async (userPrompt: string): Promise<{ success: boolean; message?: string }> => {
    try {
      const response = await fetch('/api/ai-interpret', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          schoolData,
          userPrompt,
          currentReport: activeReport
        })
      });

      if (!response.ok) {
        throw new Error("فشلت استجابة خادم الذكاء الاصطناعي");
      }

      const data = await response.json();
      
      if (data.modifiedSchoolData) {
        // Adopt modified school data structure
        setSchoolData(data.modifiedSchoolData);
        
        // Re-generate timetables immediately with the updated constraints/assignments
        const result = generateTimetables(data.modifiedSchoolData);
        setGrid(result.grid);
        setIsFreshlyGenerated(true);
      }

      showAlert("استجاب الذكاء الاصطناعي وتم مطابقة الرغبات البيداغوجية بنجاح!", "success");
      return { success: true, message: data.userMessage };

    } catch (err: any) {
      console.error(err);
      showAlert("فشل ذكاء الآلة في تحديث جدول البيانات. يرجى مراجعة الصياغة والمحاولة مجدداً.", "error");
      return { success: false };
    }
  };

  // Check if grid has elements to inspect
  const hasGeneratedGrids = Object.keys(grid).length > 0 && schoolData.classes.length > 0;

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-16" dir="rtl">
      
      {/* Toast alert system */}
      {alertMessage && (
        <div 
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl border shadow-lg max-w-md animate-bounce ${
            alertMessage.type === 'success' 
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
              : alertMessage.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-indigo-50 border-indigo-200 text-indigo-800'
          }`}
        >
          {alertMessage.type === 'success' && <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />}
          {alertMessage.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />}
          {alertMessage.type === 'info' && <Info className="w-5 h-5 text-indigo-600 shrink-0" />}
          <span className="text-xs font-bold leading-relaxed">{alertMessage.text}</span>
        </div>
      )}

      {/* Main header block */}
      <header className="bg-white border-b border-slate-200 py-5 shadow-sm sticky top-0 z-40 mb-8">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md shadow-blue-200/50">
              أسبوعي
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-md text-[10px] font-bold tracking-wider">
                  منهاج وزارة التربية الوطنية الجزائرية
                </span>
                <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md text-[9px] font-bold">
                  توزيع وحفظ تلقائي ذكي
                </span>
              </div>
              <h1 className="text-xl md:text-2xl font-black mt-1 text-slate-800">مولد ومخطط استعمال الزمن الرقمي لمرحلة المتوسط</h1>
            </div>
          </div>

          {/* Quick trigger actions */}
          <div className="flex items-center gap-3.5 self-start md:self-auto">
            <button
              onClick={handleTriggerDemo}
              className="px-4 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-950 rounded-lg text-xs font-bold transition-all border border-slate-200 cursor-pointer shadow-sm"
            >
              تعبئة تجريبية تلقائية
            </button>

            <button
              onClick={handleGenerateSchedules}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs transition-all shadow-md shadow-blue-100"
              id="btn-generate-main"
            >
              <Sparkles className="w-4 h-4 text-blue-200" />
              <span>توليد جدول الحصص الآن</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main workspace layout */}
      <main className="max-w-7xl mx-auto px-4 md:px-6">
        
        {/* Helper tutorial alert when empty */}
        {schoolData.classes.length === 0 && (
          <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-6 text-right mb-8 flex flex-col md:flex-row gap-5 items-start justify-between">
            <div className="flex gap-4 items-start">
              <div className="p-2.5 bg-blue-100 text-blue-700 rounded-lg shrink-0">
                <Info className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">مرحباً بك في المولد الذكي لاستعمال الزمن المدرسي!</h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  هذا التطبيق مجهز بالكامل وصالح لإدارة وتوليد جداول المتوسطات بالجزائر. يراعي آلياً راحة الأستاذ (تقليل الفجوات)، راحة التلميذ (توازن الحصص الموزعة)، واليوم البيداغوجي الموجه لإعفاء وندوات الأساتذة بانسجام تام. 
                </p>
                <div className="flex flex-wrap gap-4 mt-3 text-xs font-semibold text-slate-700">
                  <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-600" /> إعفاء الثلاثاء مساءً للراحة</span>
                  <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-600" /> تفويج علوم وفيزياء تلقائياً</span>
                  <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-600" /> جداول مترابطة وخالية تماماً من التعارضات</span>
                </div>
              </div>
            </div>
            
            <button
              onClick={handleTriggerDemo}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs transition-all shadow-md shadow-blue-100 shrink-0 self-end md:self-center"
            >
              اضغط لملء المعطيات وتوليد الجدول فوراً
            </button>
          </div>
        )}

        {/* Inputs section */}
        <InputsManager 
          schoolData={schoolData} 
          setSchoolData={setSchoolData}
          subjects={DEFAULT_SUBJECTS}
          onTriggerDemo={handleTriggerDemo}
        />

        {/* Schedules Grid Render View */}
        {hasGeneratedGrids ? (
          <div className="space-y-8 animate-fade-in">
            <SchedulesView 
              schoolData={schoolData} 
              grid={grid} 
              subjects={DEFAULT_SUBJECTS} 
            />

            {/* AI Assistant panel */}
            <AIAssistant 
              schoolData={schoolData}
              report={activeReport}
              onApplyAIModification={handleApplyAIModification}
            />
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-12 text-center text-slate-400">
            <Calendar className="w-12 h-12 mx-auto text-slate-200 mb-4" />
            <h3 className="text-md font-bold text-slate-800 mb-2">في انتظار توليد جدول التوقيت الأول</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              قم بتهيئة المدخلات أعلاه أو اضغط مباشرة على زر <strong>"ملء المعطيات آلياً"</strong> ثم اضغط على الزر الأخضر <strong>"توليد جدول الحصص الآن"</strong> لمشاهدة وتصدير المخرجات.
            </p>
          </div>
        )}

      </main>

      {/* Footer copyright */}
      <footer className="mt-16 text-center text-[10px] text-slate-400 font-medium">
        المخططات التربوية لمرحلة المتوسط - مطور وفق تشريعات وزارة التربية الوطنية بالجزائر. يدعم التصدير وتصحيح التضاد التربوي بالتنسيق مع Gemini.
      </footer>

    </div>
  );
}
