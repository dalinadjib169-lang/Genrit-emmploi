export type Day = 'الأحد' | 'الإثنين' | 'الثلاثاء' | 'الأربعاء' | 'الخميس';

export const DAYS: Day[] = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];

export interface HourSlot {
  id: number; // 0 to 6
  name: string; // "08:00 - 09:00"
  period: 'morning' | 'afternoon';
}

export const HOUR_SLOTS: HourSlot[] = [
  { id: 0, name: '08:00 - 09:00', period: 'morning' },
  { id: 1, name: '09:00 - 10:00', period: 'morning' },
  { id: 2, name: '10:00 - 11:00', period: 'morning' },
  { id: 3, name: '11:00 - 12:00', period: 'morning' },
  // Lunch break 12:00 - 13:30
  { id: 4, name: '13:30 - 14:30', period: 'afternoon' },
  { id: 5, name: '14:30 - 15:30', period: 'afternoon' },
  { id: 6, name: '15:30 - 16:30', period: 'afternoon' },
];

export type Level = '1AM' | '2AM' | '3AM' | '4AM';

export const LEVELS: Level[] = ['1AM', '2AM', '3AM', '4AM'];

export interface Subject {
  id: string;
  name: string;
  color: string;
  isScienceOrTech?: boolean; // For TP double hours allowance
}

export interface ClassItem {
  id: string;
  name: string; // e.g., "1AM 1", "4AM 2"
  level: Level;
}

export interface Teacher {
  id: string;
  name: string;
  subjectId: string;
  pedagogicalDay: Day; // Day off for pedagogical work / rest
  pedagogicalPeriod: 'morning' | 'afternoon' | 'full'; // specific period off
}

export interface CurriculumHour {
  subjectId: string;
  lecture: number;   // Total general lecture hours (normally for all class)
  tp: number;        // Practical works (split groups G1 / G2)
  td: number;        // Directed works (usually math/languages)
  remedial: number;  // Remedial hours (الاستدراك)
}

// Assignment binding teacher to a class for a subject
export interface Assignment {
  classId: string;
  teacherId: string;
  subjectId: string;
}

export interface ScheduleCell {
  subjectId: string;
  teacherId: string;
  type: 'lecture' | 'tp' | 'td' | 'remedial';
  group: 'all' | 'G1' | 'G2';
}

// Timetable map: ClassId -> StringKey (Day_HourIndex) -> List of cells (normally 1, or 2 if split TP)
export type TimetableGrid = Record<string, ScheduleCell[]>;

// School schedule data structure wrapped together
export interface SchoolData {
  schoolName: string;
  classes: ClassItem[];
  teachers: Teacher[];
  assignments: Assignment[];
  curriculum: Record<Level, CurriculumHour[]>;
}

// AI advice model
export interface AIReport {
  stats: {
    totalHours: number;
    splitHours: number;
    gapsCount: number; // Empty hours in teacher schedules
    studentSatisfaction: number; // 0-100 score based on rules
    teacherSatisfaction: number; // 0-100 score based on rules
    unplacedCount?: number;
    unplacedSessions?: { className: string; subjectName: string; type: string; group: string }[];
  };
  advice: string[];
  pedagogicalTips: string[];
}

export interface SavedState {
  schoolData: SchoolData;
  grid: TimetableGrid;
}

// Standard Algerian Middle School Subjects
export const DEFAULT_SUBJECTS: Subject[] = [
  { id: 'ar', name: 'اللغة العربية', color: 'bg-emerald-100 border-emerald-300 text-emerald-800' },
  { id: 'math', name: 'الرياضيات', color: 'bg-indigo-100 border-indigo-300 text-indigo-800' },
  { id: 'fr', name: 'اللغة الفرنسية', color: 'bg-sky-100 border-sky-300 text-sky-800' },
  { id: 'en', name: 'اللغة الإنجليزية', color: 'bg-teal-100 border-teal-300 text-teal-800' },
  { id: 'is', name: 'التربية الإسلامية', color: 'bg-green-100 border-green-300 text-green-800' },
  { id: 'civ', name: 'التربية المدنية', color: 'bg-orange-100 border-orange-300 text-orange-800' },
  { id: 'hg', name: 'التاريخ والجغرافيا', color: 'bg-amber-100 border-amber-300 text-amber-800' },
  { id: 'sci', name: 'العلوم الطبيعية', color: 'bg-lime-100 border-lime-300 text-lime-800', isScienceOrTech: true },
  { id: 'phys', name: 'العلوم الفيزيائية والتشكيلية', color: 'bg-rose-100 border-rose-300 text-rose-800', isScienceOrTech: true },
  { id: 'info', name: 'الإعلام الآلي', color: 'bg-cyan-100 border-cyan-300 text-cyan-800' },
  { id: 'sport', name: 'التربية البدنية والرياضية', color: 'bg-yellow-100 border-yellow-300 text-yellow-800' },
  { id: 'art', name: 'التربية الفنية والموسيقية', color: 'bg-purple-100 border-purple-300 text-purple-800' },
];

// Default Algerian curriculum hourly volume per level per subject
export const DEFAULT_CURRICULUM: Record<Level, CurriculumHour[]> = {
  '1AM': [
    { subjectId: 'ar', lecture: 4, tp: 0, td: 1, remedial: 1 },
    { subjectId: 'math', lecture: 3, tp: 0, td: 1, remedial: 1 },
    { subjectId: 'fr', lecture: 3, tp: 0, td: 1, remedial: 0 },
    { subjectId: 'en', lecture: 2, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'is', lecture: 1, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'civ', lecture: 1, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'hg', lecture: 2, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'sci', lecture: 1.5, tp: 0.5, td: 0, remedial: 0 }, // 1.5h standard, 0.5h practical (split)
    { subjectId: 'phys', lecture: 1.5, tp: 0.5, td: 0, remedial: 0 },
    { subjectId: 'info', lecture: 0.5, tp: 0.5, td: 0, remedial: 0 },
    { subjectId: 'sport', lecture: 2, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'art', lecture: 1, tp: 0, td: 0, remedial: 0 },
  ],
  '2AM': [
    { subjectId: 'ar', lecture: 4, tp: 0, td: 1, remedial: 1 },
    { subjectId: 'math', lecture: 3, tp: 0, td: 1, remedial: 1 },
    { subjectId: 'fr', lecture: 3, tp: 0, td: 1, remedial: 0 },
    { subjectId: 'en', lecture: 2, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'is', lecture: 1, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'civ', lecture: 1, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'hg', lecture: 2, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'sci', lecture: 1.5, tp: 0.5, td: 0, remedial: 0 },
    { subjectId: 'phys', lecture: 1.5, tp: 0.5, td: 0, remedial: 0 },
    { subjectId: 'info', lecture: 0.5, tp: 0.5, td: 0, remedial: 0 },
    { subjectId: 'sport', lecture: 2, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'art', lecture: 1, tp: 0, td: 0, remedial: 0 },
  ],
  '3AM': [
    { subjectId: 'ar', lecture: 4, tp: 0, td: 1, remedial: 1 },
    { subjectId: 'math', lecture: 3, tp: 0, td: 1, remedial: 1 },
    { subjectId: 'fr', lecture: 3, tp: 0, td: 1, remedial: 0 },
    { subjectId: 'en', lecture: 2, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'is', lecture: 1, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'civ', lecture: 1, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'hg', lecture: 2, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'sci', lecture: 1.5, tp: 0.5, td: 0, remedial: 0 },
    { subjectId: 'phys', lecture: 1.5, tp: 0.5, td: 0, remedial: 0 },
    { subjectId: 'info', lecture: 0.5, tp: 0.5, td: 0, remedial: 0 },
    { subjectId: 'sport', lecture: 2, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'art', lecture: 1, tp: 0, td: 0, remedial: 0 },
  ],
  '4AM': [
    { subjectId: 'ar', lecture: 5, tp: 0, td: 1, remedial: 1 },
    { subjectId: 'math', lecture: 4, tp: 0, td: 1, remedial: 1 },
    { subjectId: 'fr', lecture: 3, tp: 0, td: 1, remedial: 0 },
    { subjectId: 'en', lecture: 3, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'is', lecture: 1, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'civ', lecture: 1, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'hg', lecture: 3, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'sci', lecture: 2, tp: 1, td: 0, remedial: 0 }, // 2h standard lectures and 1h core laboratory works (often 2h total with split)
    { subjectId: 'phys', lecture: 2, tp: 1, td: 0, remedial: 0 },
    { subjectId: 'info', lecture: 0.5, tp: 0.5, td: 0, remedial: 0 },
    { subjectId: 'sport', lecture: 2, tp: 0, td: 0, remedial: 0 },
    { subjectId: 'art', lecture: 1, tp: 0, td: 0, remedial: 0 },
  ],
};
