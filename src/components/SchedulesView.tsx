import React, { useState } from 'react';
import { 
  SchoolData, TimetableGrid, Subject, Day, 
  DAYS, HOUR_SLOTS, ClassItem, Teacher, AIReport
} from '../types';
import { 
  Printer, Grid, UserCheck, Columns, AlertCircle, BookOpen,
  Award, Clock, BrainCircuit, CheckCircle, Sparkles, 
  ChevronDown, Check, FileText, Star, ShieldAlert
} from 'lucide-react';

interface SchedulesViewProps {
  schoolData: SchoolData;
  grid: TimetableGrid;
  subjects: Subject[];
  report?: AIReport;
}

export default function SchedulesView({ schoolData, grid, subjects, report }: SchedulesViewProps) {
  const [viewType, setViewType] = useState<'class' | 'teacher' | 'general'>('class');
  const [generalViewSubtype, setGeneralViewSubtype] = useState<'class' | 'teacher'>('class');
  
  // Selection states
  const [selectedClassId, setSelectedClassId] = useState<string>(schoolData.classes[0]?.id || '');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(schoolData.teachers[0]?.id || '');

  // Teacher AI advice states
  const [teacherAIAdvice, setTeacherAIAdvice] = useState<Record<string, {
    suitabilityScore: number;
    adequacyText: string;
    pedagogicalAnalysis: string;
    supplementaryHoursExplanation: string;
    concreteRecommendations: string[];
  }>>({});
  const [loadingTeacherAdvice, setLoadingTeacherAdvice] = useState<string | null>(null);
  const [teacherAIError, setTeacherAIError] = useState<string | null>(null);

  // Teacher AI Advisory fetching logic
  const handleFetchTeacherAIAdvice = async (teacherId: string) => {
    const teacher = schoolData.teachers.find(t => t.id === teacherId);
    if (!teacher) return;
    
    // Evaluate assigned classes names
    const teacherAssignments = schoolData.assignments.filter(a => a.teacherId === teacherId);
    const assignedClassIds = teacherAssignments.map(a => a.classId);
    const assignedClasses = schoolData.classes
      .filter(c => assignedClassIds.includes(c.id))
      .map(c => c.name);

    let scheduledHours = 0;
    let teacherGaps = 0;
    
    // Count exact scheduled hours
    DAYS.forEach(day => {
      HOUR_SLOTS.forEach(slot => {
        let isPresentAtHour = false;
        schoolData.classes.forEach(cls => {
          const cells = grid[`${cls.id}_${day}_${slot.id}`] || [];
          if (cells.some(cell => cell.teacherId === teacherId)) {
            isPresentAtHour = true;
          }
        });
        if (isPresentAtHour) {
          scheduledHours += 1;
        }
      });
    });

    // Count gaps in daily scheds
    DAYS.forEach(day => {
      const dayActiveHours = HOUR_SLOTS.map(sl => {
        return schoolData.classes.some(cls => {
          const cells = grid[`${cls.id}_${day}_${sl.id}`] || [];
          return cells.some(cell => cell.teacherId === teacherId);
        });
      });
      
      const firstActive = dayActiveHours.indexOf(true);
      const lastActive = dayActiveHours.lastIndexOf(true);
      
      if (firstActive !== -1 && lastActive !== -1 && lastActive > firstActive) {
        for (let i = firstActive + 1; i < lastActive; i++) {
          if (!dayActiveHours[i]) {
            teacherGaps += 1;
          }
        }
      }
    });

    setLoadingTeacherAdvice(teacherId);
    setTeacherAIError(null);
    
    try {
      const response = await fetch('/api/ai-teacher-advisory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          teacher,
          assignedClasses,
          scheduledHours,
          teacherGaps,
          schoolData
        })
      });
      
      if (!response.ok) {
        throw new Error("فشلت استجابة المستشار التربوي للأساتذة");
      }
      
      const resData = await response.json();
      setTeacherAIAdvice(prev => ({
        ...prev,
        [teacherId]: resData
      }));
    } catch (err: any) {
      console.error("AI teacher advisory fetch error:", err);
      setTeacherAIError("عذراً، لم نتمكن من الحصول على الاستشارة من مستشار التربية حالياً.");
    } finally {
      setLoadingTeacherAdvice(null);
    }
  };

  // Handle fallback selections when lists update
  React.useEffect(() => {
    if (schoolData.classes.length > 0 && !schoolData.classes.find(c => c.id === selectedClassId)) {
      setSelectedClassId(schoolData.classes[0].id);
    }
    if (schoolData.teachers.length > 0 && !schoolData.teachers.find(t => t.id === selectedTeacherId)) {
      setSelectedTeacherId(schoolData.teachers[0].id);
    }
  }, [schoolData]);

  // Translate cell types to Arabic indicators
  const getTypeBadgeLabel = (type: string, group: string) => {
    let grp = group === 'all' ? '' : ` (${group})`;
    switch(type) {
      case 'tp': return `أعمال تطبيقية${grp}`;
      case 'td': return `أعمال موجهة${grp}`;
      case 'remedial': return `حصة استدراك${grp}`;
      default: return `درس عادي${grp}`;
    }
  };

  // NATIVE PRINT FUNCTION (Bypasses Canvas and PDF compression failures for clean vector output)
  const handlePrint = () => {
    let printTitle = '';
    let printSub = '';
    let tableHtml = '';

    const currentYear = new Date().getFullYear();

    if (viewType === 'class') {
      const cls = schoolData.classes.find(c => c.id === selectedClassId);
      printTitle = `جدول حصص توقيت القسم: : ${cls?.name || ''}`;
      printSub = `المستوى الدراسي: ${cls?.level || ''}`;
      
      tableHtml = `
        <table class="print-table">
          <thead>
            <tr>
              <th>اليوم / الساعة</th>
              ${HOUR_SLOTS.map(s => `<th>${s.name}<br/><span style="font-size: 8px; font-weight: normal;">${s.period === 'morning' ? 'صباحاً' : 'مساءً'}</span></th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${DAYS.map(day => {
              return `
                <tr>
                  <td class="day-cell">${day}</td>
                  ${HOUR_SLOTS.map(slot => {
                    const cells = grid[`${selectedClassId}_${day}_${slot.id}`] || [];
                    
                    // Locked Tuesday afternoon
                    if (day === 'الثلاثاء' && slot.id >= 4) {
                      return `<td class="locked-cell">راحة أسبوعية بيداغوجية</td>`;
                    }

                    if (cells.length === 0) {
                      return `<td>--</td>`;
                    }

                    return `
                      <td>
                        ${cells.map(cell => {
                          const sub = subjects.find(s => s.id === cell.subjectId);
                          const teach = schoolData.teachers.find(t => t.id === cell.teacherId);
                          const gBadge = cell.group !== 'all' ? ` <span class="group-tag">${cell.group}</span>` : '';
                          return `
                            <div class="print-cell-item font-semibold">
                              <strong>${sub?.name || ''}</strong>${gBadge}<br/>
                              <span style="font-size: 9px; color: #555;">${teach?.name || 'شاغر'}</span><br/>
                              <span style="font-size: 8px;" class="type-badge">${getTypeBadgeLabel(cell.type, 'all')}</span>
                            </div>
                          `;
                        }).join('<div style="border-top: 1px dashed #ccc; margin: 4px 0;"></div>')}
                      </td>
                    `;
                  }).join('')}
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      `;
    } else if (viewType === 'teacher') {
      const teacher = schoolData.teachers.find(t => t.id === selectedTeacherId);
      const subInfo = subjects.find(s => s.id === teacher?.subjectId);
      printTitle = `جدول حصص توقيت الأستاذ(ة): ${teacher?.name || ''}`;
      printSub = `مادة التخصص: ${subInfo?.name || ''} | اليوم البيداغوجي المخصص للراحة: ${teacher?.pedagogicalDay || ''} (${teacher?.pedagogicalPeriod === 'full' ? 'كامل الأسبوع' : teacher?.pedagogicalPeriod === 'morning' ? 'الفترة الصباحية' : 'الفترة المسائية'})`;

      tableHtml = `
        <table class="print-table">
          <thead>
            <tr>
              <th>اليوم / الساعة</th>
              ${HOUR_SLOTS.map(s => `<th>${s.name}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${DAYS.map(day => {
              const opDay = teacher?.pedagogicalDay === day;
              
              return `
                <tr>
                  <td class="day-cell">${day}</td>
                  ${HOUR_SLOTS.map(slot => {
                    const isMorning = slot.id <= 3;
                    const isDayRest = opDay && (
                      teacher?.pedagogicalPeriod === 'full' ||
                      (teacher?.pedagogicalPeriod === 'morning' && isMorning) ||
                      (teacher?.pedagogicalPeriod === 'afternoon' && !isMorning)
                    );

                    if (day === 'الثلاثاء' && slot.id >= 4) {
                      return `<td class="locked-cell">راحة بيداغوجية للمتوسطة</td>`;
                    }

                    if (isDayRest) {
                      return `<td class="pedagogic-rest">يوم بيداغوجي (إعفاء)</td>`;
                    }

                    // Scan grid for this teacher
                    const teacherLessons: { clsName: string; subName: string; group: string; type: string }[] = [];
                    schoolData.classes.forEach(c => {
                      const cells = grid[`${c.id}_${day}_${slot.id}`] || [];
                      cells.forEach(cell => {
                        if (cell.teacherId === selectedTeacherId) {
                          const sub = subjects.find(s => s.id === cell.subjectId);
                          teacherLessons.push({
                            clsName: c.name,
                            subName: sub?.name || '',
                            group: cell.group,
                            type: cell.type
                          });
                        }
                      });
                    });

                    if (teacherLessons.length === 0) {
                      return `<td>--</td>`;
                    }

                    return `
                      <td>
                        ${teacherLessons.map(tl => {
                          const gBadge = tl.group !== 'all' ? ` <span class="group-tag">${tl.group}</span>` : '';
                          return `
                            <div class="print-cell-item">
                              <span style="font-weight: bold; color: #1a1a1a;">${tl.clsName}</span>${gBadge}<br/>
                              <small style="font-size: 9px; color: #444;">${getTypeBadgeLabel(tl.type, 'all')}</small>
                            </div>
                          `;
                        }).join('<div style="border-top: 1px dashed #ddd; margin: 3px 0;"></div>')}
                      </td>
                    `;
                  }).join('')}
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      `;
    } else {
      // General Institution Schedule
      if (generalViewSubtype === 'class') {
        printTitle = "الجدول العام لجدولة توقيت المؤسسة (الأقسام)";
        printSub = "مخطط الإسناد العام لكافة الأقسام المفتوحة";

        tableHtml = `
          <table class="print-table compact">
            <thead>
              <tr>
                <th>القسم الدراسي</th>
                ${DAYS.map(day => `<th colspan="7">${day}</th>`).join('')}
              </tr>
              <tr>
                <th></th>
                ${DAYS.map(day => HOUR_SLOTS.map(sl => `<th style="font-size: 8px; padding: 3px;">H${sl.id + 1}</th>`).join('')).join('')}
              </tr>
            </thead>
            <tbody>
              ${schoolData.classes.map(cls => {
                return `
                  <tr>
                    <td class="day-cell" style="font-size: 10px; font-weight: bold; max-width: 90px;">${cls.name}</td>
                    ${DAYS.map(day => {
                      return HOUR_SLOTS.map(slot => {
                        // Locked Tuesday
                        if (day === 'الثلاثاء' && slot.id >= 4) {
                          return `<td class="locked-cell" style="background-color: #f1f5f9; font-size: 8px;">مغلق</td>`;
                        }

                        const cells = grid[`${cls.id}_${day}_${slot.id}`] || [];
                        if (cells.length === 0) {
                          return `<td style="font-size: 9px; color: #bbb;">--</td>`;
                        }

                        return `
                          <td style="font-size: 9px; line-height: 1.1; padding: 4px 2px;">
                            ${cells.map(cell => {
                              const sub = subjects.find(s => s.id === cell.subjectId);
                              const tInit = cell.teacherId ? schoolData.teachers.find(t => t.id === cell.teacherId)?.name.split(' ')[1] || 'أستاذ' : 'شاغر';
                              const gTag = cell.group !== 'all' ? `(${cell.group})` : '';
                              return `<div style="font-weight: 600;">${sub?.name.slice(0, 10)}${gTag}</div><div style="font-size:7px; color: #666;">${tInit}</div>`;
                            }).join('<hr style="margin:2px 0; border:0; border-top:1px solid #eee;"/>')}
                          </td>
                        `;
                      }).join('');
                    }).join('')}
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        `;
      } else {
        printTitle = "الجدول العام لجدولة توقيت المؤسسة (الأساتذة)";
        printSub = "مخطط إسناد وتوزيع حصص وانشغالات السادة الأساتذة المكلفين";

        tableHtml = `
          <table class="print-table compact">
            <thead>
              <tr>
                <th>الأستاذ</th>
                ${DAYS.map(day => `<th colspan="7">${day}</th>`).join('')}
              </tr>
              <tr>
                <th>المادة المسندة</th>
                ${DAYS.map(day => HOUR_SLOTS.map(sl => `<th style="font-size: 8px; padding: 3px;">H${sl.id + 1}</th>`).join('')).join('')}
              </tr>
            </thead>
            <tbody>
              ${schoolData.teachers.map(teacher => {
                const subInfo = subjects.find(s => s.id === teacher.subjectId);
                return `
                  <tr>
                    <td class="day-cell" style="font-size: 10.5px; font-weight: bold; max-width: 100px; text-align: right; background: #fafafa;">
                      <div style="color: #111;">${teacher.name}</div>
                      <div style="font-size: 8px; font-weight: normal; color: #555; margin-top: 1px;">${subInfo?.name || teacher.subjectId}</div>
                    </td>
                    ${DAYS.map(day => {
                      const isPedDay = teacher.pedagogicalDay === day;

                      return HOUR_SLOTS.map(slot => {
                        const isMorning = slot.id <= 3;
                        const hasPedRest = isPedDay && (
                          teacher.pedagogicalPeriod === 'full' ||
                          (teacher.pedagogicalPeriod === 'morning' && isMorning) ||
                          (teacher.pedagogicalPeriod === 'afternoon' && !isMorning)
                        );

                        // Tuesday Afternoon locked
                        if (day === 'الثلاثاء' && slot.id >= 4) {
                          return `<td class="locked-cell" style="background-color: #f1f5f9; font-size: 8px;">مغلق</td>`;
                        }

                        if (hasPedRest) {
                          return `<td style="background-color: #fffbeb; color: #b45309; font-size: 8px; font-weight: bold; padding: 4px 2px;">بيداغوجي</td>`;
                        }

                        // Scan grid for active teacher sessions
                        const matchedSessions: { clsName: string; type: string; group: string }[] = [];
                        schoolData.classes.forEach(c => {
                          const cells = grid[`${c.id}_${day}_${slot.id}`] || [];
                          cells.forEach(cell => {
                            if (cell.teacherId === teacher.id) {
                              matchedSessions.push({
                                clsName: c.name,
                                type: cell.type,
                                group: cell.group
                              });
                            }
                          });
                        });

                        if (matchedSessions.length === 0) {
                          return `<td style="font-size: 9px; color: #bbb;">--</td>`;
                        }

                        return `
                          <td style="font-size: 9px; line-height: 1.1; padding: 4px 2px;">
                            ${matchedSessions.map(ms => {
                              const gTag = ms.group !== 'all' ? `(${ms.group})` : '';
                              return `<div style="font-weight: 600;">${ms.clsName}${gTag}</div><div style="font-size:7px; color:#555;">${ms.type === 'tp' ? 'تطبيقي' : ms.type === 'td' ? 'موجه' : ms.type === 'remedial' ? 'استدراك' : 'عادي'}</div>`;
                            }).join('<hr style="margin:2px 0; border:0; border-top:1px solid #eee;"/>')}
                          </td>
                        `;
                      }).join('');
                    }).join('')}
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        `;
      }
    }

    // Spawn standard Algerian middle school print container window
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("الرجاء السماح للنوافذ المنبثقة لتوليد المخطط القابل للطباعة.");
      return;
    }

    printWindow.document.write(`
      <html lang="ar" dir="rtl">
        <head>
          <meta charset="UTF-8">
          <title>${printTitle}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
            body {
              font-family: 'Inter', system-ui, -apple-system, sans-serif;
              margin: 20px;
              color: #1a1a1a;
              background: #fff;
              direction: rtl;
              text-align: right;
            }
            .header-container {
              display: flex;
              justify-content: space-between;
              align-items: center;
              border-bottom: 2px solid #000;
              padding-bottom: 12px;
              margin-bottom: 20px;
            }
            .ministry-title {
              text-align: center;
              font-size: 12px;
              font-weight: bold;
              line-height: 1.6;
              margin-bottom: 15px;
            }
            .school-stamp-header {
              font-size: 11px;
              line-height: 1.5;
            }
            .main-title-block {
              text-align: center;
              margin: 20px 0;
            }
            .main-title-block h1 {
              font-size: 20px;
              margin: 0 0 5px 0;
              color: #0b1e36;
              font-weight: bold;
            }
            .main-title-block p {
              font-size: 12px;
              margin: 0;
              color: #555;
            }
            
            /* Print tables standard layout */
            .print-table {
              width: 100%;
              border-collapse: collapse;
              margin: 20px 0;
              font-size: 11px;
              table-layout: fixed;
            }
            .print-table.compact {
              font-size: 8px;
            }
            .print-table th, .print-table td {
              border: 1px solid #1a1a1a;
              text-align: center;
              padding: 8px 4px;
              word-wrap: break-word;
            }
            .print-table th {
              background-color: #f4f5f7;
              font-weight: bold;
              font-size: 10px;
            }
            .day-cell {
              font-weight: bold;
              background-color: #fafbfc;
              font-size: 11px;
              width: 90px;
            }
            .locked-cell {
              background-color: #e2e8f0;
              color: #4a5568;
              font-style: italic;
              font-size: 10px;
            }
            .pedagogic-rest {
              background-color: #fef3c7;
              color: #92400e;
              font-weight: bold;
              font-size: 10px;
            }
            .group-tag {
              display: inline-block;
              background-color: #312e81;
              color: white;
              padding: 1px 3px;
              border-radius: 3px;
              font-size: 7px;
              font-weight: bold;
            }
            .type-badge {
              font-size: 7.5px;
              color: #1e3a8a;
              background-color: #eff6ff;
              padding: 1px 4px;
              border-radius: 4px;
              border: 0.5px solid #bfdbfe;
            }
            
            /* Seal block */
            .signatures-block {
              display: flex;
              justify-content: space-between;
              margin-top: 50px;
              padding: 0 30px;
            }
            .signature-box {
              text-align: center;
              width: 250px;
              border: 1px solid #ccc;
              padding: 15px;
              border-radius: 8px;
              font-size: 11px;
            }
            .signature-space {
              height: 70px;
              margin-top: 10px;
              border-bottom: 1px dashed #aaa;
            }
            
            @media print {
              body {
                margin: 0;
                padding: 10px;
              }
              .no-print {
                display: none;
              }
              @page {
                size: A4 landscape;
                margin: 0.5cm;
              }
              .print-table th {
                background-color: #eaebed !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
              .locked-cell {
                background-color: #e2e8f0 !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
              .pedagogic-rest {
                background-color: #fef3c7 !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
            }
          </style>
        </head>
        <body>
          <div class="no-print" style="margin-bottom: 15px; background: #eef2f6; padding: 10px; border-radius: 8px; font-weight: bold; text-align: center; display: flex; justify-content: space-between; align-items: center;">
            <span>مخطط جاهز للطباعة مباشرة والتصدير لـ PDF</span>
            <button onclick="window.print()" style="padding: 6px 16px; bg: #000; background: #1e3a8a; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: bold;">انقر هنا للطباعة السريعة</button>
          </div>

          <div class="ministry-title">
            الجمهورية الجزائرية الديمقراطية الشعبية<br/>
            وزارة التربية الوطنية<br/>
            مديرية التربية لولاية الجزائر شرق
          </div>

          <div class="header-container">
            <div class="school-stamp-header">
              <strong>المؤسسة الأسبوعية:</strong> ${schoolData.schoolName}<br/>
              <strong>الموسم الدراسي:</strong> ${currentYear} / ${currentYear + 1}
            </div>
            <div style="text-align: left; font-size: 11px;">
              <strong>تاريخ التوليد:</strong> ${new Date().toLocaleDateString('ar-DZ')}<br/>
              <strong>إصدار الجدول:</strong> رقم 1 (بمساندة خلايا الذكاء الاصطناعي)
            </div>
          </div>

          <div class="main-title-block">
            <h1>${printTitle}</h1>
            <p>${printSub}</p>
          </div>

          ${tableHtml}

          <div class="signatures-block">
            <div class="signature-box">
              <strong>رئيس المؤسسة والختم البيداغوجي</strong>
              <div class="signature-space"></div>
              <small>التاريخ والختم والامضاء</small>
            </div>
            <div class="signature-box">
              <strong>تأشيرة مفتش التربية الوطنية والتوجيه الأسبوعي</strong>
              <div class="signature-space"></div>
              <small>اعتماد المخطط التربوي</small>
            </div>
          </div>

          <script>
            // Auto open the system print dialog immediately
            window.onload = function() {
              setTimeout(function(){
                window.print();
              }, 400);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6" dir="rtl">
      {/* Selection row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">جداول استعمال الزمن المولد تفصيلياً</h2>
          <p className="text-xs text-slate-500 mt-1">تصفح الجداول المترابطة بالتأمين ضد التعارض، مستوفية نصاب المعلم وراحة تلميذ المدرسة.</p>
        </div>

        {/* View togglers */}
        <div className="flex gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 self-start text-[11px] font-bold">
          <button
            onClick={() => setViewType('class')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all cursor-pointer ${
              viewType === 'class' ? 'bg-white text-blue-600 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-850'
            }`}
          >
            <Columns className="w-3.5 h-3.5 text-blue-500" />
            <span>جدول الأقسام</span>
          </button>
          <button
            onClick={() => setViewType('teacher')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all cursor-pointer ${
              viewType === 'teacher' ? 'bg-white text-blue-600 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-850'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 text-blue-500" />
            <span>جدول الأساتذة</span>
          </button>
          <button
            onClick={() => setViewType('general')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all cursor-pointer ${
              viewType === 'general' ? 'bg-white text-blue-600 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-850'
            }`}
          >
            <Grid className="w-3.5 h-3.5 text-blue-500" />
            <span>أرضية المؤسسة الكاملة</span>
          </button>
        </div>
      </div>

      {/* Selector dropdown and actions row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-200">
        <div className="flex items-center gap-3">
          {viewType === 'class' && (
            <>
              <label className="text-xs font-bold text-slate-500">القسم المعروض:</label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg outline-none text-xs font-bold text-slate-800 transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-100 select-class"
              >
                {schoolData.classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.level})</option>
                ))}
              </select>
            </>
          )}

          {viewType === 'teacher' && (
            <>
              <label className="text-xs font-bold text-slate-500">الأستاذ المعروض:</label>
              <select
                value={selectedTeacherId}
                onChange={(e) => setSelectedTeacherId(e.target.value)}
                className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg outline-none text-xs font-bold text-slate-800 transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-100 select-teacher"
              >
                {schoolData.teachers.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </>
          )}

          {viewType === 'general' && (
            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
              <div className="flex gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs font-bold w-full md:w-auto shrink-0">
                <button
                  type="button"
                  onClick={() => setGeneralViewSubtype('class')}
                  className={`px-3 py-1.5 rounded-md transition-all cursor-pointer whitespace-nowrap text-[11px] ${
                    generalViewSubtype === 'class' ? 'bg-white text-blue-600 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  الجدول مقارن للأقسام
                </button>
                <button
                  type="button"
                  onClick={() => setGeneralViewSubtype('teacher')}
                  className={`px-3 py-1.5 rounded-md transition-all cursor-pointer whitespace-nowrap text-[11px] ${
                    generalViewSubtype === 'teacher' ? 'bg-white text-blue-600 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  الجدول مقارن للأساتذة
                </button>
              </div>
              <div className="text-[11px] bg-blue-50/55 text-blue-700 px-3 py-1.5 rounded-lg border border-blue-150 font-medium flex items-center gap-1.5 leading-tight">
                <AlertCircle className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span>
                  {generalViewSubtype === 'class' 
                    ? "مصفوفة فحص كامل حصص الأقسام في جدول واحد مترابط بالتأمين التام للتلاميذ."
                    : "مصفوفة فحص كامل انشغالات وحضور المعلمين على مستوى المؤسسة لتنظيم التناوب واللقاءات."
                  }
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Action print button */}
        <button
          onClick={handlePrint}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs transition-all shadow-md shadow-blue-100 self-end md:self-auto cursor-pointer"
          id="btn-print-active-timetable"
        >
          <Printer className="w-4 h-4" />
          <span>تصدير كـ PDF ومخطط للطباعة والتحميل</span>
        </button>
      </div>

      {/* TIMETABLE RENDER INTERFACE */}
      {/* 1. Class view */}
      {viewType === 'class' && (
        <div className="overflow-x-auto border border-slate-100 rounded-2xl">
          <table className="w-full text-center text-sm border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-500 font-bold">
                <th className="p-4 border-l border-slate-100 w-[120px]">اليوم</th>
                {HOUR_SLOTS.map(s => (
                  <th key={s.id} className="p-4">
                    <span className="block text-slate-700 font-bold">{s.name}</span>
                    <span className="text-[10px] text-slate-400 font-normal">
                      {s.period === 'morning' ? 'الحصة الصباحية' : 'الحصة المسائية'}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {schoolData.classes.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-16 text-slate-400">
                    لم يتم تسجيل أي صفوف دراسية. يرجى تهيئة البيانات كأول خطوة.
                  </td>
                </tr>
              ) : (
                DAYS.map(day => (
                  <tr key={day} className="hover:bg-slate-50/20">
                    <td className="p-4 font-bold bg-slate-50/50 border-l border-slate-100 text-slate-800">{day}</td>
                    {HOUR_SLOTS.map(slot => {
                      // Tuesday afternoon rule
                      if (day === 'الثلاثاء' && slot.id >= 4) {
                        return (
                          <td key={slot.id} className="p-4 bg-slate-100 text-slate-400 font-medium text-xs border border-dashed border-slate-200">
                            نصف يوم راحة بيداغوجية لقوانين التربية
                          </td>
                        );
                      }

                      const cells = grid[`${selectedClassId}_${day}_${slot.id}`] || [];
                      
                      if (cells.length === 0) {
                        return <td key={slot.id} className="p-4 text-slate-300 text-xs font-sans">-- فارغ --</td>;
                      }

                      return (
                        <td key={slot.id} className="p-3 border-r border-slate-50">
                          <div className="flex flex-col gap-2">
                            {cells.map((cell, idx) => {
                              const sub = subjects.find(s => s.id === cell.subjectId);
                              const teacher = schoolData.teachers.find(t => t.id === cell.teacherId);
                              return (
                                <div 
                                  key={idx} 
                                  className={`p-3 rounded-xl border text-right transition-colors ${sub?.color || 'bg-slate-100 border-slate-200'}`}
                                >
                                  <div className="flex justify-between items-start mb-1">
                                    <span className="font-bold text-sm tracking-tight">{sub?.name || cell.subjectId}</span>
                                    {cell.group !== 'all' && (
                                      <span className="bg-blue-600 text-white rounded-md text-[8px] font-bold px-1.5 py-0.5">
                                        الفوج {cell.group}
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-xs text-slate-500 block">{teacher?.name || 'مدرس شاغر'}</span>
                                  <span className="text-[9px] bg-white/60 border border-black/5 px-2 py-0.5 rounded-full block w-fit mt-1.5 shadow-sm">
                                    {getTypeBadgeLabel(cell.type, 'all')}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 2. Teacher view */}
      {viewType === 'teacher' && (() => {
        const currentTeacher = schoolData.teachers.find(t => t.id === selectedTeacherId);
        if (!currentTeacher) {
          return (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-12 text-center text-slate-400">
              الرجاء إضافة معلمين لعرض جداول حصصهم.
            </div>
          );
        }

        // 1. Calculate assigned classes names
        const teacherAssignments = schoolData.assignments.filter(a => a.teacherId === selectedTeacherId);
        const assignedClassIds = teacherAssignments.map(a => a.classId);
        const assignedClassesObj = schoolData.classes.filter(c => assignedClassIds.includes(c.id));
        const assignedClassesNames = assignedClassesObj.map(c => c.name);

        // 2. Compute exact unique scheduled hours on the grid
        let totalScheduledHours = 0;
        DAYS.forEach(day => {
          HOUR_SLOTS.forEach(slot => {
            let isPresentAtHour = false;
            schoolData.classes.forEach(cls => {
              const cells = grid[`${cls.id}_${day}_${slot.id}`] || [];
              if (cells.some(cell => cell.teacherId === selectedTeacherId)) {
                isPresentAtHour = true;
              }
            });
            if (isPresentAtHour) {
              totalScheduledHours += 1;
            }
          });
        });

        // 3. Count gap hours in table
        let totalGaps = 0;
        DAYS.forEach(day => {
          const dayActiveHours = HOUR_SLOTS.map(sl => {
            return schoolData.classes.some(cls => {
              const cells = grid[`${cls.id}_${day}_${sl.id}`] || [];
              return cells.some(cell => cell.teacherId === selectedTeacherId);
            });
          });
          
          const firstActive = dayActiveHours.indexOf(true);
          const lastActive = dayActiveHours.lastIndexOf(true);
          
          if (firstActive !== -1 && lastActive !== -1 && lastActive > firstActive) {
            for (let i = firstActive + 1; i < lastActive; i++) {
              if (!dayActiveHours[i]) {
                totalGaps += 1;
              }
            }
          }
        });

        // 4. Algorithmic Quota assessment (baseline Core Algerian Quota: 18 hours/week)
        const isExceededQuota = totalScheduledHours > 18;
        const isPerfectQuota = totalScheduledHours === 18;
        const isUnderQuota = totalScheduledHours < 18 && totalScheduledHours > 0;
        const isUnassigned = totalScheduledHours === 0;

        let quotaStatusText = "";
        let quotaBadgeColor = "";
        let quotaDescription = "";

        if (isPerfectQuota) {
          quotaStatusText = "مطابق للنصاب القانوني تماماً (18 ساعة أسبوعياً)";
          quotaBadgeColor = "bg-emerald-100 text-emerald-800 border-emerald-300";
          quotaDescription = "الجدول نموذج، مستقر ويحقق النصاب الوزاري بالكامل مع جودة تدريسية فائقة.";
        } else if (isExceededQuota) {
          quotaStatusText = `تجاوز النصاب القانوني (+${totalScheduledHours - 18} ساعة إضافية)`;
          quotaBadgeColor = "bg-rose-100 text-rose-800 border-rose-300 animate-pulse";
          quotaDescription = `الأستاذ يدرّس ${totalScheduledHours} ساعة، وهو ما يتخطى النصاب بمقدار ${totalScheduledHours - 18} ساعة إضافية أسبوعياً يستحق عليها المقابل المالي.`;
        } else if (isUnderQuota) {
          quotaStatusText = `دون النصاب القانوني (${totalScheduledHours} ساعة من 18)`;
          quotaBadgeColor = "bg-amber-100 text-amber-800 border-amber-300";
          quotaDescription = `حجم ساعي مريح للأستاذ بـ ${18 - totalScheduledHours} ساعات شاغرة، مما يتيح له وقتاً كافياً للتوجيه وحصص الدعم.`;
        } else {
          quotaStatusText = "غير مسند بعد / جدول شاغر (0 ساعة)";
          quotaBadgeColor = "bg-slate-100 text-slate-700 border-slate-300";
          quotaDescription = "الأستاذ لم يُسند له أي حصص بعد في هذا الجدول، أو يوجد حظر كامل بسبب التضارب البيداغوجي.";
        }

        const activeAdvice = teacherAIAdvice[selectedTeacherId];

        return (
          <div className="space-y-6 mb-8 text-right" dir="rtl" id="teacher-ai-card-section">
            
            {/* Quick statistical dashboard cards (Deterministic / Real time) */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              
              {/* Card 1: Assigned classes */}
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-slate-400 font-bold text-[10px] block mb-1">الصفوف والأقسام المسندة</span>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {assignedClassesNames.length > 0 ? (
                      assignedClassesNames.map((n, i) => (
                        <span key={i} className="bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded text-[10px] font-bold">
                          {n}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400 text-xs font-semibold">لا يوجد أقسام مسندة</span>
                    )}
                  </div>
                </div>
                <div className="text-[10px] text-slate-400 mt-2.5">
                  إجمالي الصفوف: {assignedClassesNames.length}
                </div>
              </div>

              {/* Card 2: Hours count */}
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-slate-400 font-bold text-[10px] block mb-1">الساعات المجدولة فعلياً</span>
                  <div className="flex items-baseline gap-1.5 mt-1.5">
                    <span className="text-3xl font-black text-slate-800 font-sans">{totalScheduledHours}</span>
                    <span className="text-xs text-slate-400 font-bold">حصص / ساعة</span>
                  </div>
                </div>
                <div className="text-[10px] text-slate-400 mt-2.5">
                  توزيع أسبوعي فعلي بالجدول
                </div>
              </div>

              {/* Card 3: Algerian Quota Compliance */}
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-slate-400 font-bold text-[10px] block mb-1">امتثال النصاب الجاري (18 ساعة)</span>
                  <span className={`inline-block border px-2.5 py-1 rounded-full text-[10px] font-extrabold mt-2 ${quotaBadgeColor}`}>
                    {quotaStatusText}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium leading-relaxed mt-2.5">
                  {quotaDescription}
                </p>
              </div>

              {/* Card 4: Schedule Gaps analysis */}
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-slate-400 font-bold text-[10px] block mb-1">ساعات الفراغ البينية وسط اليوم</span>
                  <div className="flex items-baseline gap-1.5 mt-1.5">
                    <span className={`text-3xl font-black font-sans ${totalGaps > 1 ? 'text-rose-600' : totalGaps === 1 ? 'text-amber-500' : 'text-emerald-500'}`}>
                      {totalGaps}
                    </span>
                    <span className="text-xs text-slate-400 font-bold">ساعات فراغ</span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 font-medium leading-relaxed mt-2">
                  {totalGaps === 0 
                    ? "نموذجي جداً! الأستاذ يدرّس حصصاً متتالية بغير انتظار محبط." 
                    : `يوجد ${totalGaps} حصص انتظار فارغة خلال الأسبوع تؤثر على حافز الأستاذ الاستقراري.`}
                </p>
              </div>

            </div>

            {/* AI Custom Guidance Trigger Area */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-850 shadow-md">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex gap-3 items-center">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white shrink-0 shadow-inner">
                    <BrainCircuit className="w-5 h-5 text-blue-200 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-100 flex items-center gap-1.5">
                      <span>الاستشارة والتقييم البيداغوجي الفردي لمجلس التفتيش الذكي</span>
                      <span className="bg-blue-600 text-white rounded text-[8px] font-extrabold px-1.5 py-0.5 animate-pulse">جديد</span>
                    </h4>
                    <p className="text-[11px] text-slate-400 font-normal leading-relaxed mt-1">
                      انقر لتوليد شهادة تحليل دقيقة بالذكاء الاصطناعي تخص تفاصيل الجدول الموزع للأستاذ {currentTeacher.name}، ومطابقتها بضوابط قطاع التربية الوطنية بالجزائر.
                    </p>
                  </div>
                </div>

                {!activeAdvice && (
                  <button
                    onClick={() => handleFetchTeacherAIAdvice(selectedTeacherId)}
                    disabled={loadingTeacherAdvice === selectedTeacherId}
                    className="flex items-center gap-2 px-4.5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold leading-none text-xs transition-all rounded-xl cursor-pointer select-none"
                    id="btn-generate-teacher-advisory"
                  >
                    {loadingTeacherAdvice === selectedTeacherId ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        <span>جاري التحليل واستدعاء المستشار...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-blue-200" />
                        <span>توليد استشارة ذكاء اصطناعي للأستاذ</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Error block */}
              {teacherAIError && (
                <div className="mt-4 bg-rose-950/40 border border-rose-800/60 rounded-xl p-4 text-xs text-rose-300 leading-relaxed">
                  {teacherAIError}
                </div>
              )}

              {/* Loaded Advice Showcase */}
              {activeAdvice && (
                <div className="mt-6 border-t border-slate-800 pt-5 space-y-5 animate-fade-in text-slate-350">
                  
                  {/* Suitability score and adequacy message */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
                    <div>
                      <span className="block text-[10px] text-slate-400 font-semibold mb-1.5">مؤشر راحة وملاءمة توقيت الأستاذ</span>
                      <div className="flex items-center gap-3">
                        <span className="text-2xl font-black text-white font-sans">{activeAdvice.suitabilityScore}%</span>
                        <div className="flex-1 bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-emerald-500 h-full transition-all duration-500" 
                            style={{ width: `${activeAdvice.suitabilityScore}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <span className="block text-[10px] text-slate-400 font-semibold mb-1">التقييم العام للمفتش البيداغوجي الذكي</span>
                      <p className="text-white text-xs font-bold flex items-center gap-1.5">
                        <Star className="w-4 h-4 text-amber-400 shrink-0 fill-amber-400" />
                        <span>{activeAdvice.adequacyText}</span>
                      </p>
                    </div>
                  </div>

                  {/* Main Analysis and Algerian Law evaluation */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs text-slate-300">
                    <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-800">
                      <h5 className="font-bold text-slate-100 mb-2 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-blue-400" />
                        <span>تحليل بيداغوجي للموزع الساعي</span>
                      </h5>
                      <p className="leading-relaxed text-slate-300 font-normal whitespace-pre-wrap">{activeAdvice.pedagogicalAnalysis}</p>
                    </div>

                    <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-800">
                      <h5 className="font-bold text-slate-100 mb-2 flex items-center gap-1.5">
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                        <span>المطابقة مع النصاب القانوني والتشريعي بمتوسطة الجزائر</span>
                      </h5>
                      <p className="leading-relaxed text-slate-300 font-normal whitespace-pre-wrap">{activeAdvice.supplementaryHoursExplanation}</p>
                    </div>
                  </div>

                  {/* Action Recommendations list */}
                  <div className="bg-blue-950/20 border border-blue-900/40 p-5 rounded-2xl text-xs text-blue-200">
                    <h5 className="font-black text-blue-400 mb-2.5 flex items-center gap-1.5">
                      <BrainCircuit className="w-4 h-4" />
                      <span>توصيات تربوية عملية موجهة لمدير المتوسطة وللأستاذ:</span>
                    </h5>
                    <ul className="space-y-2">
                      {activeAdvice.concreteRecommendations.map((rec, rIdx) => (
                        <li key={rIdx} className="flex gap-2 items-start justify-start leading-relaxed text-slate-200">
                          <Check className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={() => handleFetchTeacherAIAdvice(selectedTeacherId)}
                      disabled={loadingTeacherAdvice === selectedTeacherId}
                      className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px] transition-all flex items-center gap-1 leading-none cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 text-blue-400" />
                      <span>تحديث وإعادة التحليل الذكي</span>
                    </button>
                  </div>

                </div>
              )}

            </div>

            {/* Teacher schedule timetable itself */}
            <div className="overflow-x-auto border border-slate-100 rounded-2xl bg-white shadow-sm">
              <table className="w-full text-center text-sm border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-500 font-bold">
                    <th className="p-4 border-l border-slate-100 w-[120px]">اليوم</th>
                    {HOUR_SLOTS.map(s => (
                      <th key={s.id} className="p-4">
                        <span className="block text-slate-700 font-bold">{s.name}</span>
                        <span className="text-[10px] text-slate-400 font-normal">
                          H{s.id + 1}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {schoolData.teachers.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-16 text-slate-400">
                        الرجاء إضافة معلمين لعرض جداول حصصهم.
                      </td>
                    </tr>
                  ) : (
                    DAYS.map(day => {
                      const teacher = schoolData.teachers.find(t => t.id === selectedTeacherId);
                      const isPedagogicalDay = teacher?.pedagogicalDay === day;

                      return (
                        <tr key={day} className="hover:bg-slate-50/20">
                          <td className="p-4 font-bold bg-slate-50/50 border-l border-slate-100 text-slate-800">{day}</td>
                          {HOUR_SLOTS.map(slot => {
                            const isMorning = slot.id <= 3;
                            const hasPedagogicalRest = isPedagogicalDay && (
                              teacher?.pedagogicalPeriod === 'full' ||
                              (teacher?.pedagogicalPeriod === 'morning' && isMorning) ||
                              (teacher?.pedagogicalPeriod === 'afternoon' && !isMorning)
                            );

                            if (day === 'الثلاثاء' && slot.id >= 4) {
                              return (
                                <td key={slot.id} className="p-4 bg-slate-100 text-slate-400 font-medium text-xs">
                                  راحة بيداغوجية للمتوسطة
                                </td>
                              );
                            }

                            if (hasPedagogicalRest) {
                              return (
                                <td key={slot.id} className="p-4 bg-amber-50 text-amber-800 border border-dashed border-amber-200 text-xs font-bold leading-relaxed font-sans">
                                  اليوم البيداغوجي (محظور حصص)
                                </td>
                              );
                            }

                            // Collect lessons this teacher conducts at this hour across ALL classes
                            const matches: { clsName: string; subName: string; group: string; color: string; type: string }[] = [];
                            schoolData.classes.forEach(cls => {
                              const cells = grid[`${cls.id}_${day}_${slot.id}`] || [];
                              cells.forEach(cell => {
                                if (cell.teacherId === selectedTeacherId) {
                                  const sub = subjects.find(s => s.id === cell.subjectId);
                                  matches.push({
                                    clsName: cls.name,
                                    subName: sub?.name || cell.subjectId,
                                    group: cell.group,
                                    color: sub?.color || 'bg-slate-100 border-slate-200',
                                    type: cell.type
                                  });
                                }
                              });
                            });

                            if (matches.length === 0) {
                              return <td key={slot.id} className="p-4 text-slate-300 text-xs font-sans">-- متاح --</td>;
                            }

                            return (
                              <td key={slot.id} className="p-3 border-r border-slate-50">
                                <div className="flex flex-col gap-2">
                                  {matches.map((m, idx) => (
                                    <div 
                                      key={idx} 
                                      className={`p-3 rounded-xl border text-right font-medium transition-colors ${m.color}`}
                                    >
                                      <div className="flex justify-between items-center mb-1">
                                        <span className="font-bold text-sm text-slate-800">{m.clsName}</span>
                                        {m.group !== 'all' && (
                                          <span className="bg-blue-600 text-white rounded text-[8px] font-bold px-1.5 py-0.5 animate-pulse">
                                            الفوج {m.group}
                                          </span>
                                        )}
                                      </div>
                                      <span className="text-xs text-slate-600">{m.subName}</span>
                                      <span className="text-[8px] font-sans font-semibold text-slate-400 block mt-1">
                                        {getTypeBadgeLabel(m.type, 'all')}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

          </div>
        );
      })()}

      {/* 3. General matrix view */}
      {viewType === 'general' && (
        <div className="overflow-x-auto border border-slate-100 rounded-2xl bg-white shadow-sm">
          <table className="w-full text-center text-xs border-collapse min-w-[1200px]" dir="rtl">
            <thead>
              <tr className="bg-slate-100 text-slate-600 font-bold border-b border-slate-200">
                <th className="p-3 sticky right-0 bg-slate-100 border-l border-slate-200 z-10 w-[110px]" rowSpan={2}>
                  {generalViewSubtype === 'class' ? 'القسم' : 'الأستاذ'}
                </th>
                {DAYS.map(day => (
                  <th key={day} className="p-3 border-l border-slate-200 bg-slate-100" colSpan={7}>{day}</th>
                ))}
              </tr>
              <tr className="bg-slate-50 text-slate-400 font-bold border-b border-slate-150">
                {DAYS.map(day => 
                  HOUR_SLOTS.map(slot => (
                    <th key={`${day}_${slot.id}`} className="p-2 border-l border-slate-150 bg-slate-50" style={{ fontSize: '9px' }}>
                      P{slot.id + 1}
                    </th>
                  ))
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {generalViewSubtype === 'class' ? (
                schoolData.classes.length === 0 ? (
                  <tr>
                    <td colSpan={36} className="p-16 text-slate-400">
                      الرجاء إضافة صفوف دراسية لملء جدول المخطط العام للمؤسسة.
                    </td>
                  </tr>
                ) : (
                  schoolData.classes.map(cls => (
                    <tr key={cls.id} className="hover:bg-slate-50/40 transition-colors">
                      <td className="p-3 font-bold sticky right-0 bg-white border-l border-slate-200 shadow-sm font-sans text-right max-w-[120px] text-slate-800 z-10">
                        {cls.name}
                      </td>
                      {DAYS.map(day => {
                        return HOUR_SLOTS.map(slot => {
                          // Tuesday Afternoon مغلق
                          if (day === 'الثلاثاء' && slot.id >= 4) {
                            return (
                              <td key={`${day}_${slot.id}`} className="p-2 bg-slate-100 text-[10px] text-slate-400 font-normal">
                                مجلس
                              </td>
                            );
                          }

                          const cells = grid[`${cls.id}_${day}_${slot.id}`] || [];
                          if (cells.length === 0) {
                            return <td key={`${day}_${slot.id}`} className="p-2 text-slate-300">--</td>;
                          }

                          return (
                            <td key={`${day}_${slot.id}`} className="p-1.5 border-l border-slate-100">
                              <div className="flex flex-col gap-1 text-[10px]">
                                {cells.map((cell, cIdx) => {
                                  const sub = subjects.find(s => s.id === cell.subjectId);
                                  const teacher = schoolData.teachers.find(t => t.id === cell.teacherId);
                                  const simpleTeacherName = teacher ? teacher.name.split(' ')[1] || teacher.name : '';
                                  return (
                                    <div 
                                      key={cIdx} 
                                      className={`p-1.5 rounded-lg border text-right font-semibold leading-none ${sub?.color || 'bg-slate-50'}`}
                                    >
                                      <div className="font-bold text-[9px]">{sub?.name.slice(0, 10)} {cell.group !== 'all' ? `(${cell.group})` : ''}</div>
                                      <div className="text-[8px] text-slate-400 mt-0.5 font-normal">{simpleTeacherName}</div>
                                    </div>
                                  );
                                })}
                              </div>
                            </td>
                          );
                        });
                      })}
                    </tr>
                  ))
                )
              ) : (
                schoolData.teachers.length === 0 ? (
                  <tr>
                    <td colSpan={36} className="p-16 text-slate-400">
                      الرجاء إضافة أساتذة لعرض المخطط العام للأساتذة.
                    </td>
                  </tr>
                ) : (
                  schoolData.teachers.map(teacher => {
                    const subInfo = subjects.find(s => s.id === teacher.subjectId);
                    return (
                      <tr key={teacher.id} className="hover:bg-slate-50/40 transition-colors">
                        <td className="p-3 font-bold sticky right-0 bg-white border-l border-slate-200 shadow-sm text-right max-w-[120px] text-slate-800 z-10">
                          <div>{teacher.name}</div>
                          <div className="text-[9px] text-slate-400 mt-0.5 font-normal">{subInfo?.name || teacher.subjectId}</div>
                        </td>
                        {DAYS.map(day => {
                          const isPedDay = teacher.pedagogicalDay === day;

                          return HOUR_SLOTS.map(slot => {
                            const isMorning = slot.id <= 3;
                            const hasPedRest = isPedDay && (
                              teacher.pedagogicalPeriod === 'full' ||
                              (teacher.pedagogicalPeriod === 'morning' && isMorning) ||
                              (teacher.pedagogicalPeriod === 'afternoon' && !isMorning)
                            );

                            // Tuesday Afternoon locked
                            if (day === 'الثلاثاء' && slot.id >= 4) {
                              return (
                                <td key={`${day}_${slot.id}`} className="p-2 bg-slate-100 text-[10px] text-slate-400 font-normal">
                                  مجلس
                                </td>
                              );
                            }

                            if (hasPedRest) {
                              return (
                                <td key={`${day}_${slot.id}`} className="p-1.5 bg-amber-50/40 text-[9px] text-amber-700 font-bold border-l border-slate-100">
                                  بيداغوجي
                                </td>
                              );
                            }

                            // Scan grid for this teacher
                            const matchedSessions: { clsName: string; type: string; group: string; color: string }[] = [];
                            schoolData.classes.forEach(c => {
                              const cells = grid[`${c.id}_${day}_${slot.id}`] || [];
                              cells.forEach(cell => {
                                if (cell.teacherId === teacher.id) {
                                  const sColor = subjects.find(s => s.id === cell.subjectId)?.color || 'bg-slate-100';
                                  matchedSessions.push({
                                    clsName: c.name,
                                    type: cell.type,
                                    group: cell.group,
                                    color: sColor
                                  });
                                }
                              });
                            });

                            if (matchedSessions.length === 0) {
                              return <td key={`${day}_${slot.id}`} className="p-2 text-slate-200">--</td>;
                            }

                            return (
                              <td key={`${day}_${slot.id}`} className="p-1 border-l border-slate-100">
                                <div className="flex flex-col gap-1 text-[9px]">
                                  {matchedSessions.map((ms, msIdx) => (
                                    <div 
                                      key={msIdx} 
                                      className={`p-1 rounded-md border text-right font-semibold leading-tight ${ms.color}`}
                                    >
                                      <div className="font-bold">{ms.clsName}</div>
                                      <div className="text-[8px] text-slate-500 font-normal">
                                        {ms.group !== 'all' ? `(${ms.group}) ` : ''}
                                        {ms.type === 'tp' ? 'علمي/تطبيقي' : ms.type === 'td' ? 'موجه' : ms.type === 'remedial' ? 'استدراك' : 'عادي'}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </td>
                            );
                          });
                        })}
                      </tr>
                    );
                  })
                )
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
