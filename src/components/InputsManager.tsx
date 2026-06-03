import React, { useState } from 'react';
import { 
  SchoolData, Level, Day, DAYS, LEVELS, 
  Teacher, ClassItem, Assignment, Subject, 
  CurriculumHour, DEFAULT_SUBJECTS 
} from '../types';
import { 
  Plus, Trash2, Edit, Save, BookOpen, 
  Users, Award, Settings, ShieldAlert, CheckCircle, RefreshCcw 
} from 'lucide-react';

interface InputsManagerProps {
  schoolData: SchoolData;
  setSchoolData: (data: SchoolData) => void;
  subjects: Subject[];
  onTriggerDemo: () => void;
}

export default function InputsManager({ schoolData, setSchoolData, subjects, onTriggerDemo }: InputsManagerProps) {
  const [activeTab, setActiveTab] = useState<'info' | 'teachers' | 'curriculum'>('info');

  // School name edit
  const handleSchoolNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSchoolData({
      ...schoolData,
      schoolName: e.target.value
    });
  };

  // Class management
  const [newClassName, setNewClassName] = useState('');
  const [newClassLevel, setNewClassLevel] = useState<Level>('1AM');

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;

    const newId = `class_${Date.now()}`;
    const newClass: ClassItem = {
      id: newId,
      name: newClassName.trim(),
      level: newClassLevel
    };

    // Auto-create blank assignments for this class for all subjects
    const newAssignments: Assignment[] = subjects.map(sub => ({
      classId: newId,
      subjectId: sub.id,
      teacherId: '' // Initially unassigned
    }));

    setSchoolData({
      ...schoolData,
      classes: [...schoolData.classes, newClass],
      assignments: [...schoolData.assignments, ...newAssignments]
    });

    setNewClassName('');
  };

  const handleDeleteClass = (classId: string) => {
    setSchoolData({
      ...schoolData,
      classes: schoolData.classes.filter(c => c.id !== classId),
      assignments: schoolData.assignments.filter(a => a.classId !== classId)
    });
  };

  // Teacher management
  const [newTeacherName, setNewTeacherName] = useState('');
  const [newTeacherSubject, setNewTeacherSubject] = useState(subjects[0]?.id || 'ar');
  const [newTeacherPedagogicalDay, setNewTeacherPedagogicalDay] = useState<Day>('الإثنين');
  const [newTeacherPedagogicalPeriod, setNewTeacherPedagogicalPeriod] = useState<'morning' | 'afternoon' | 'full'>('full');

  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeacherName.trim()) return;

    const newTeacher: Teacher = {
      id: `teacher_${Date.now()}`,
      name: newTeacherName.trim(),
      subjectId: newTeacherSubject,
      pedagogicalDay: newTeacherPedagogicalDay,
      pedagogicalPeriod: newTeacherPedagogicalPeriod
    };

    setSchoolData({
      ...schoolData,
      teachers: [...schoolData.teachers, newTeacher]
    });

    setNewTeacherName('');
  };

  const handleDeleteTeacher = (teacherId: string) => {
    // Also clear teacher from active assignments
    const updatedAssignments = schoolData.assignments.map(a => 
      a.teacherId === teacherId ? { ...a, teacherId: '' } : a
    );

    setSchoolData({
      ...schoolData,
      teachers: schoolData.teachers.filter(t => t.id !== teacherId),
      assignments: updatedAssignments
    });
  };

  // Change teacher pedagogical rest preferences
  const handleTeacherDayChange = (teacherId: string, day: Day) => {
    setSchoolData({
      ...schoolData,
      teachers: schoolData.teachers.map(t => 
        t.id === teacherId ? { ...t, pedagogicalDay: day } : t
      )
    });
  };

  const handleTeacherPeriodChange = (teacherId: string, period: 'morning' | 'afternoon' | 'full') => {
    setSchoolData({
      ...schoolData,
      teachers: schoolData.teachers.map(t => 
        t.id === teacherId ? { ...t, pedagogicalPeriod: period } : t
      )
    });
  };

  // Assignment changes
  const handleAssignmentChange = (classId: string, subjectId: string, teacherId: string) => {
    const exists = schoolData.assignments.some(a => a.classId === classId && a.subjectId === subjectId);
    let newAssignments: Assignment[];

    if (exists) {
      newAssignments = schoolData.assignments.map(a => 
        a.classId === classId && a.subjectId === subjectId ? { ...a, teacherId } : a
      );
    } else {
      newAssignments = [...schoolData.assignments, { classId, subjectId, teacherId }];
    }

    setSchoolData({
      ...schoolData,
      assignments: newAssignments
    });
  };

  // Curriculum hourly target editing
  const handleCurriculumChange = (level: Level, subjectId: string, field: keyof CurriculumHour, val: number) => {
    const levelCurriculum = schoolData.curriculum[level] || [];
    const updated = levelCurriculum.map(ch => {
      if (ch.subjectId === subjectId) {
        return { ...ch, [field]: val };
      }
      return ch;
    });

    setSchoolData({
      ...schoolData,
      curriculum: {
        ...schoolData.curriculum,
        [level]: updated
      }
    });
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-8 text-right" dir="rtl">
      {/* Header controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-200 pb-5 mb-6 gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">إعدادات مدخلات المتوسطة</h2>
          <p className="text-sm text-slate-500 mt-1">قم بتسمية المؤسسة، إدخال الأقسام، تحديد الأساتذة وضبط المنهج الأسبوعي بالكامل.</p>
        </div>
        <button
          onClick={onTriggerDemo}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold transition-all shadow-sm"
          id="btn-demo-mode"
        >
          <RefreshCcw className="w-4 h-4 text-emerald-600 animate-spin" />
          <span>زر تجربة التطبيق (ملء آلي)</span>
        </button>
      </div>

      {/* Navigation tabs */}
      <div className="flex border-b border-slate-200 mb-6 font-medium gap-1">
        <button
          onClick={() => setActiveTab('info')}
          className={`pb-3 px-4 flex items-center gap-2 text-xs md:text-sm border-b-2 transition-all font-bold ${
            activeTab === 'info' 
              ? 'border-blue-600 text-blue-600' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
          id="tab-info"
        >
          <Settings className="w-4 h-4" />
          <span>المعلومات والأقسام ({schoolData.classes.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('teachers')}
          className={`pb-3 px-4 flex items-center gap-2 text-xs md:text-sm border-b-2 transition-all font-bold ${
            activeTab === 'teachers' 
              ? 'border-blue-600 text-blue-600' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
          id="tab-teachers"
        >
          <Users className="w-4 h-4" />
          <span>الأساتذة والإسناد التربوي ({schoolData.teachers.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('curriculum')}
          className={`pb-3 px-4 flex items-center gap-2 text-xs md:text-sm border-b-2 transition-all font-bold ${
            activeTab === 'curriculum' 
              ? 'border-blue-600 text-blue-600' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
          id="tab-curriculum"
        >
          <BookOpen className="w-4 h-4" />
          <span>الحجم الساعي والمناهج الدراسية</span>
        </button>
      </div>

      {/* TAB 1: School Name and Classes */}
      {activeTab === 'info' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-500 mb-2">اسم المؤسسة المتوسطة (الرسمي)</label>
              <input
                type="text"
                value={schoolData.schoolName}
                onChange={handleSchoolNameChange}
                placeholder="مثال: متوسطة الشهيد العربي بن مهيدي"
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-slate-800 transition-all font-bold text-sm"
                id="input-school-name"
              />
            </div>
            
            {/* Quick stats grid */}
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-250 flex flex-col justify-between">
              <span className="text-xs text-slate-400 font-bold block mb-2">خلاصة النظام الحالية</span>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-2xl font-black text-blue-600 font-sans block">{schoolData.classes.length}</span>
                  <span className="text-[10px] text-slate-500 font-bold">الأقسام التربوية</span>
                </div>
                <div>
                  <span className="text-2xl font-black text-blue-600 font-sans block">{schoolData.teachers.length}</span>
                  <span className="text-[10px] text-slate-500 font-bold">الأساتذة المثبتين</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-6">
            <h3 className="text-sm font-extrabold text-slate-800 mb-4 flex items-center gap-2">
              <span>تعديل وضبط الأقسام التعليمية</span>
              <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">{schoolData.classes.length}</span>
            </h3>

            {/* Form to add class */}
            <form onSubmit={handleAddClass} className="flex flex-wrap gap-4 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-bold text-slate-500 mb-1.5">اسم القسم</label>
                <input
                  type="text"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="مثال: الأولى متوسط 1 أو 4AM 2"
                  className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 font-bold text-xs text-slate-800"
                />
              </div>
              <div className="w-[170px]">
                <label className="block text-xs font-bold text-slate-500 mb-1.5">المستوى البيداغوجي</label>
                <select
                  value={newClassLevel}
                  onChange={(e) => setNewClassLevel(e.target.value as Level)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-xs font-bold"
                >
                  {LEVELS.map(lvl => (
                    <option key={lvl} value={lvl}>{lvl} (متوسط)</option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs transition-all flex items-center gap-2 shadow-sm shadow-blue-100 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة قسم جديد</span>
                </button>
              </div>
            </form>

            {/* List of active classes */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {schoolData.classes.length === 0 ? (
                <div className="col-span-full py-8 text-center bg-slate-50 border border-dashed border-slate-250 rounded-xl text-slate-400 text-xs font-bold">
                  لا توجد أقسام مسجلة حتى الآن. انقر على زر "تعبئة تجريبية تلقائية" لملء المدخلات آلياً.
                </div>
              ) : (
                schoolData.classes.map(cls => (
                  <div 
                    key={cls.id} 
                    className="flex items-center justify-between p-3 bg-white hover:bg-blue-50 hover:border-blue-200 rounded-lg border border-slate-200 transition-all shadow-sm"
                  >
                    <div>
                      <span className="font-extrabold text-slate-850 text-xs block">{cls.name}</span>
                      <span className="block text-[9px] text-slate-400 font-sans font-semibold mt-0.5">{cls.level}</span>
                    </div>
                    <button
                      onClick={() => handleDeleteClass(cls.id)}
                      className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded transition-all"
                      title="حذف هذا القسم"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Teachers & Schedule Alignment */}
      {activeTab === 'teachers' && (
        <div className="space-y-8">
          <div>
            <h3 className="text-sm font-extrabold text-slate-800 mb-4 flex items-center gap-2 col-span-full">
              <span>الهيئة التدريسية واليوم البيداغوجي المخصص للراحة</span>
              <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">{schoolData.teachers.length}</span>
            </h3>

            {/* Form to add teacher */}
            <form onSubmit={handleAddTeacher} className="grid grid-cols-1 sm:grid-cols-12 gap-4 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="sm:col-span-4">
                <label className="block text-xs font-bold text-slate-500 mb-1.5">الاسم واللقب</label>
                <input
                  type="text"
                  value={newTeacherName}
                  onChange={(e) => setNewTeacherName(e.target.value)}
                  placeholder="مثال: أ. بن عيسى"
                  className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 font-bold text-xs text-slate-800"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-bold text-slate-500 mb-1.5">المادة المدرسية</label>
                <select
                  value={newTeacherSubject}
                  onChange={(e) => setNewTeacherSubject(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-xs font-bold"
                >
                  {subjects.map(sub => (
                    <option key={sub.id} value={sub.id}>{sub.name}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-bold text-slate-500 mb-1.5">اليوم البيداغوجي (يوم الراحة)</label>
                <div className="flex gap-2">
                  <select
                    value={newTeacherPedagogicalDay}
                    onChange={(e) => setNewTeacherPedagogicalDay(e.target.value as Day)}
                    className="w-1/2 px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-xs font-bold"
                  >
                    {DAYS.map(day => (
                      <option key={day} value={day}>{day}</option>
                    ))}
                  </select>
                  <select
                    value={newTeacherPedagogicalPeriod}
                    onChange={(e) => setNewTeacherPedagogicalPeriod(e.target.value as any)}
                    className="w-1/2 px-3 py-2 bg-white border border-slate-200 rounded-lg outline-none text-xs font-bold"
                  >
                    <option value="full">يوم كامل</option>
                    <option value="morning">صبيحة فقط</option>
                    <option value="afternoon">مساءً فقط</option>
                  </select>
                </div>
              </div>
              <div className="sm:col-span-2 flex items-end">
                <button
                  type="submit"
                  className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-sm shadow-blue-100 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة معلم</span>
                </button>
              </div>
            </form>

            {/* List of Teachers with pedagogical parameters */}
            <div className="max-h-[350px] overflow-y-auto border border-slate-200 rounded-xl shadow-sm">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                    <th className="p-3">اسم الأستاذ</th>
                    <th className="p-3">المادة</th>
                    <th className="p-3">اليوم البيداغوجي للراحة الأسبوعية</th>
                    <th className="p-3 text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150">
                  {schoolData.teachers.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-slate-400 font-bold text-xs">
                        لا يوجد أساتذة مسجلين حالياً. الرجاء الإضافة أو تفعيل وضع التعبئة التجريبية التلقائية.
                      </td>
                    </tr>
                  ) : (
                    schoolData.teachers.map(teacher => {
                      const sub = subjects.find(s => s.id === teacher.subjectId);
                      return (
                        <tr key={teacher.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="p-3 font-extrabold text-slate-750">{teacher.name}</td>
                          <td className="p-3">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${sub ? `${sub.color} border` : 'bg-slate-100'}`}>
                              {sub?.name || 'مجهولة'}
                            </span>
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <select
                                value={teacher.pedagogicalDay}
                                onChange={(e) => handleTeacherDayChange(teacher.id, e.target.value as Day)}
                                className="px-3 py-1 bg-white border border-slate-200 rounded-lg outline-none text-[11px] font-bold focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                              >
                                {DAYS.map(day => (
                                  <option key={day} value={day}>{day}</option>
                                ))}
                              </select>
                              <select
                                value={teacher.pedagogicalPeriod}
                                onChange={(e) => handleTeacherPeriodChange(teacher.id, e.target.value as any)}
                                className="px-2 py-1 bg-white border border-slate-200 rounded-lg outline-none text-[11px] font-bold focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                              >
                                <option value="full">يوم كامل</option>
                                <option value="morning">الفترة الصباحية</option>
                                <option value="afternoon">الفترة المسائية</option>
                              </select>
                            </div>
                          </td>
                          <td className="p-3 text-center">
                            <button
                              onClick={() => handleDeleteTeacher(teacher.id)}
                              className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded transition-colors inline-block"
                              title="حذف الأستاذ كلياً"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Assignments Grid (إسناد الأساتذة للأقسام) */}
          <div className="border-t border-slate-200 pt-6">
            <h3 className="text-sm font-extrabold text-slate-800 mb-2 flex items-center gap-2">
              <Award className="w-4 h-4 text-blue-600" />
              <span>جداول الإسناد التربوي (توزيع الأساتذة على الحصص)</span>
            </h3>
            <p className="text-[11px] text-slate-500 mb-4 font-normal">حدد لكل مادة في كل قسم الأستاذ المسؤول عنها. المعلم الشاغر سيتم استبعاده من تفعيل الحصة تلقائياً في جدول الحصص.</p>

            <div className="overflow-x-auto border border-slate-200 rounded-xl shadow-sm">
              <table className="w-full text-right text-[11px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-650 font-bold">
                    <th className="p-3 sticky right-0 bg-slate-50 border-l border-slate-200">القسم الموجه</th>
                    {subjects.map(sub => (
                      <th key={sub.id} className="p-3 font-bold text-center min-w-[130px]">{sub.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150">
                  {schoolData.classes.length === 0 ? (
                    <tr>
                      <td colSpan={subjects.length + 1} className="p-8 text-center text-slate-400 font-bold">
                        الرجاء إضافة أقسام أولاً لتمكين جدول الإسناد.
                      </td>
                    </tr>
                  ) : (
                    schoolData.classes.map(cls => (
                      <tr key={cls.id} className="hover:bg-blue-50/20 transition-colors">
                        <td className="p-3 font-extrabold text-slate-800 sticky right-0 bg-white border-l border-slate-150 shadow-sm max-w-[150px]">
                          {cls.name}
                        </td>
                        {subjects.map(sub => {
                           const assign = schoolData.assignments.find(a => a.classId === cls.id && a.subjectId === sub.id);
                           const currentTeacherId = assign ? assign.teacherId : '';

                           // Filter teachers teaching this specific subject
                           const subjectTeachers = schoolData.teachers.filter(t => t.subjectId === sub.id);

                           return (
                             <td key={sub.id} className="p-2 text-center">
                               <select
                                 value={currentTeacherId}
                                 onChange={(e) => handleAssignmentChange(cls.id, sub.id, e.target.value)}
                                 className={`w-full px-2 py-1.5 border rounded-lg text-xs outline-none transition-all font-bold ${
                                   currentTeacherId 
                                     ? 'bg-blue-50/50 border-blue-200 text-blue-800 focus:ring-2 focus:ring-blue-100' 
                                     : 'bg-amber-50/30 border-amber-200 text-amber-800 focus:ring-2 focus:ring-amber-50'
                                 }`}
                               >
                                 <option value="" className="text-slate-400 bg-white">شاغر (بلا أستاذ)</option>
                                 {subjectTeachers.map(teacher => (
                                   <option key={teacher.id} value={teacher.id} className="bg-white text-slate-700">
                                     {teacher.name}
                                   </option>
                                 ))}
                               </select>
                             </td>
                           );
                        })}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Curriculum Volume target configuring */}
      {activeTab === 'curriculum' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-extrabold text-slate-800 mb-2">أحجام الساعات الأسبوعية المنهجية (حسب قوانين وزارة التربية الجزائرية)</h3>
            <p className="text-xs text-slate-500 mb-2">معدلات الحصص الأسبوعية لكل مستوى دراسي. يمكنك التعديل عليها لتناسب الاحتياج الاستثنائي للمؤسسة.</p>
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-800 mb-4 font-bold flex items-start gap-2 leading-relaxed">
              <span className="shrink-0 text-base">💡</span>
              <span>تنبيه بيداغوجي جزائري: الأعمال الموجهة (TD) لمواد الرياضيات، اللغة العربية، والفرنسية تفوج تلقائياً (فوج G1 و G2 منفصلين) مما يعطي ساعة كاملة لكل فوج. على سبيل المثال: مقرر 4 ساعات عادية + 1 ساعة أعمال موجهة لـ 4AM ينتج عنه 6 ساعات عمل حقيقية في جدول الأستاذ (4 ساعات للقسم بالكامل + 1 ساعة للفوج الأول G1 + 1 ساعة للفوج الثاني G2).</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {LEVELS.map(level => (
                <div key={level} className="bg-slate-50/50 rounded-xl p-5 border border-slate-200 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold bg-blue-600 text-white px-3 py-1 rounded-md block w-fit mb-4">
                      المستوى: {level === '1AM' ? 'أولى متوسط (1AM)' : level === '2AM' ? 'ثانية متوسط (2AM)' : level === '3AM' ? 'ثالثة متوسط (3AM)' : 'رابعة متوسط (4AM)'}
                    </span>
                    
                    <div className="max-h-[350px] overflow-y-auto rounded-lg border border-slate-200 shadow-inner">
                      <table className="w-full text-right text-[11px] bg-white">
                        <thead className="sticky top-0 bg-slate-100 border-b border-slate-200 font-bold text-slate-600">
                          <tr>
                            <th className="p-2.5">المادة</th>
                            <th className="p-2.5 text-center">الحصة العامة (نظري)</th>
                            <th className="p-2.5 text-center">أعمال تطبيقية (أفواج TP)</th>
                            <th className="p-2.5 text-center">أعمال موجهة (TD)</th>
                            <th className="p-2.5 text-center">الاستدراك</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {schoolData.curriculum[level]?.map(curr => {
                            const sub = subjects.find(s => s.id === curr.subjectId);
                            return (
                              <tr key={curr.subjectId} className="hover:bg-slate-50/50 transition-colors">
                                <td className="p-2 font-bold text-slate-700">{sub?.name || curr.subjectId}</td>
                                <td className="p-2 text-center">
                                  <input
                                    type="number"
                                    step="0.5"
                                    min="0"
                                    value={curr.lecture}
                                    onChange={(e) => handleCurriculumChange(level, curr.subjectId, 'lecture', parseFloat(e.target.value) || 0)}
                                    className="w-14 px-1.5 py-1 border border-slate-200 rounded text-center text-xs font-sans font-bold outline-none focus:border-blue-500"
                                  />
                                </td>
                                <td className="p-2 text-center">
                                  <input
                                    type="number"
                                    step="0.5"
                                    min="0"
                                    value={curr.tp}
                                    onChange={(e) => handleCurriculumChange(level, curr.subjectId, 'tp', parseFloat(e.target.value) || 0)}
                                    className={`w-14 px-1.5 py-1 border border-slate-200 rounded text-center text-xs font-sans font-bold outline-none focus:border-blue-500 ${curr.tp > 0 ? 'bg-blue-50 text-blue-700' : ''}`}
                                  />
                                </td>
                                <td className="p-2 text-center">
                                  <input
                                    type="number"
                                    step="0.5"
                                    min="0"
                                    value={curr.td}
                                    onChange={(e) => handleCurriculumChange(level, curr.subjectId, 'td', parseFloat(e.target.value) || 0)}
                                    className={`w-14 px-1.5 py-1 border border-slate-200 rounded text-center text-xs font-sans font-bold outline-none focus:border-blue-500 ${curr.td > 0 ? 'bg-sky-50 text-sky-700' : ''}`}
                                  />
                                </td>
                                <td className="p-2 text-center">
                                  <input
                                    type="number"
                                    step="1"
                                    min="0"
                                    value={curr.remedial}
                                    onChange={(e) => handleCurriculumChange(level, curr.subjectId, 'remedial', parseInt(e.target.value, 15) || 0)}
                                    className={`w-14 px-1.5 py-1 border border-slate-200 rounded text-center text-xs font-sans font-bold outline-none focus:border-blue-500 ${curr.remedial > 0 ? 'bg-yellow-50 text-yellow-700' : ''}`}
                                  />
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
