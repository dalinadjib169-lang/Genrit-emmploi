import { SchoolData, DEFAULT_CURRICULUM, Teacher, ClassItem, Assignment } from '../types';

export const getDemoSchoolData = (): SchoolData => {
  // Let's create standard classes for 4 levels (2 classes per level)
  const classes: ClassItem[] = [
    { id: 'c_1am_1', name: 'الأولى متوسط 1', level: '1AM' },
    { id: 'c_1am_2', name: 'الأولى متوسط 2', level: '1AM' },
    { id: 'c_2am_1', name: 'الثانية متوسط 1', level: '2AM' },
    { id: 'c_2am_2', name: 'الثانية متوسط 2', level: '2AM' },
    { id: 'c_3am_1', name: 'الثالثة متوسط 1', level: '3AM' },
    { id: 'c_3am_2', name: 'الثالثة متوسط 2', level: '3AM' },
    { id: 'c_4am_1', name: 'الرابعة متوسط 1', level: '4AM' },
    { id: 'c_4am_2', name: 'الرابعة متوسط 2', level: '4AM' },
  ];

  // Teachers of various subjects with specific pedagogical days according to Algerian norms
  const teachers: Teacher[] = [
    // Arabic
    { id: 't_ar_1', name: 'أ. بن رحمان (عربية)', subjectId: 'ar', pedagogicalDay: 'الإثنين', pedagogicalPeriod: 'full' },
    { id: 't_ar_2', name: 'أ. حداد (عربية)', subjectId: 'ar', pedagogicalDay: 'الأربعاء', pedagogicalPeriod: 'full' },
    { id: 't_ar_3', name: 'أ. بوزيد (عربية)', subjectId: 'ar', pedagogicalDay: 'الخميس', pedagogicalPeriod: 'morning' },
    
    // Mathematics
    { id: 't_math_1', name: 'أ. بلقاسم (رياضيات)', subjectId: 'math', pedagogicalDay: 'الثلاثاء', pedagogicalPeriod: 'morning' },
    { id: 't_math_2', name: 'أ. منصوري (رياضيات)', subjectId: 'math', pedagogicalDay: 'الأحد', pedagogicalPeriod: 'full' },
    { id: 't_math_3', name: 'أ. عثماني (رياضيات)', subjectId: 'math', pedagogicalDay: 'الإثنين', pedagogicalPeriod: 'full' },

    // French
    { id: 't_fr_1', name: 'أ. مخلوف (فرنسية)', subjectId: 'fr', pedagogicalDay: 'الإثنين', pedagogicalPeriod: 'afternoon' },
    { id: 't_fr_2', name: 'أ. زيتوني (فرنسية)', subjectId: 'fr', pedagogicalDay: 'الخميس', pedagogicalPeriod: 'full' },

    // English
    { id: 't_en_1', name: 'أ. غانم (إنجليزية)', subjectId: 'en', pedagogicalDay: 'الأحد', pedagogicalPeriod: 'afternoon' },
    { id: 't_en_2', name: 'أ. سايح (إنجليزية)', subjectId: 'en', pedagogicalDay: 'الأربعاء', pedagogicalPeriod: 'full' },

    // Islamic Education & Civics (often combined or separate)
    { id: 't_is_1', name: 'أ. تومي (تربية إسلامية)', subjectId: 'is', pedagogicalDay: 'الأربعاء', pedagogicalPeriod: 'morning' },
    { id: 't_civ_1', name: 'أ. غربي (تربية مدنية)', subjectId: 'civ', pedagogicalDay: 'الخميس', pedagogicalPeriod: 'afternoon' },

    // History & Geography
    { id: 't_hg_1', name: 'أ. سليماني (إجتماعيات)', subjectId: 'hg', pedagogicalDay: 'الأحد', pedagogicalPeriod: 'full' },
    { id: 't_hg_2', name: 'أ. يحياوي (إجتماعيات)', subjectId: 'hg', pedagogicalDay: 'الثلاثاء', pedagogicalPeriod: 'morning' },

    // Natural Sciences (العلوم الطبيعية)
    { id: 't_sci_1', name: 'أ. بن عيسى (علوم ط)', subjectId: 'sci', pedagogicalDay: 'الإثنين', pedagogicalPeriod: 'full' },
    { id: 't_sci_2', name: 'أ. زروقي (علوم ط)', subjectId: 'sci', pedagogicalDay: 'الأربعاء', pedagogicalPeriod: 'full' },

    // Physics
    { id: 't_phys_1', name: 'أ. قدور (فيزياء)', subjectId: 'phys', pedagogicalDay: 'الثلاثاء', pedagogicalPeriod: 'morning' },
    { id: 't_phys_2', name: 'أ. عمور (فيزياء)', subjectId: 'phys', pedagogicalDay: 'الأحد', pedagogicalPeriod: 'full' },

    // Informatics / computer science
    { id: 't_info_1', name: 'أ. جبار (إعلام آلي)', subjectId: 'info', pedagogicalDay: 'الخميس', pedagogicalPeriod: 'full' },

    // Sports (الرياضة)
    { id: 't_sport_1', name: 'أ. مرواني (رياضة)', subjectId: 'sport', pedagogicalDay: 'الثلاثاء', pedagogicalPeriod: 'morning' },
    { id: 't_sport_2', name: 'أ. دحماني (رياضة)', subjectId: 'sport', pedagogicalDay: 'الإثنين', pedagogicalPeriod: 'full' },

    // Art/Music (التربية الفنية)
    { id: 't_art_1', name: 'أ. قاسم (رسم وموسيقى)', subjectId: 'art', pedagogicalDay: 'الأربعاء', pedagogicalPeriod: 'afternoon' },
  ];

  // Assign teachers to classes to create a realistic structure (Isnad)
  const assignments: Assignment[] = [
    // 1AM 1
    { classId: 'c_1am_1', teacherId: 't_ar_1', subjectId: 'ar' },
    { classId: 'c_1am_1', teacherId: 't_math_1', subjectId: 'math' },
    { classId: 'c_1am_1', teacherId: 't_fr_1', subjectId: 'fr' },
    { classId: 'c_1am_1', teacherId: 't_en_1', subjectId: 'en' },
    { classId: 'c_1am_1', teacherId: 't_is_1', subjectId: 'is' },
    { classId: 'c_1am_1', teacherId: 't_civ_1', subjectId: 'civ' },
    { classId: 'c_1am_1', teacherId: 't_hg_1', subjectId: 'hg' },
    { classId: 'c_1am_1', teacherId: 't_sci_1', subjectId: 'sci' },
    { classId: 'c_1am_1', teacherId: 't_phys_1', subjectId: 'phys' },
    { classId: 'c_1am_1', teacherId: 't_info_1', subjectId: 'info' },
    { classId: 'c_1am_1', teacherId: 't_sport_1', subjectId: 'sport' },
    { classId: 'c_1am_1', teacherId: 't_art_1', subjectId: 'art' },

    // 1AM 2
    { classId: 'c_1am_2', teacherId: 't_ar_1', subjectId: 'ar' },
    { classId: 'c_1am_2', teacherId: 't_math_2', subjectId: 'math' },
    { classId: 'c_1am_2', teacherId: 't_fr_1', subjectId: 'fr' },
    { classId: 'c_1am_2', teacherId: 't_en_1', subjectId: 'en' },
    { classId: 'c_1am_2', teacherId: 't_is_1', subjectId: 'is' },
    { classId: 'c_1am_2', teacherId: 't_civ_1', subjectId: 'civ' },
    { classId: 'c_1am_2', teacherId: 't_hg_1', subjectId: 'hg' },
    { classId: 'c_1am_2', teacherId: 't_sci_1', subjectId: 'sci' },
    { classId: 'c_1am_2', teacherId: 't_phys_1', subjectId: 'phys' },
    { classId: 'c_1am_2', teacherId: 't_info_1', subjectId: 'info' },
    { classId: 'c_1am_2', teacherId: 't_sport_1', subjectId: 'sport' },
    { classId: 'c_1am_2', teacherId: 't_art_1', subjectId: 'art' },

    // 2AM 1
    { classId: 'c_2am_1', teacherId: 't_ar_2', subjectId: 'ar' },
    { classId: 'c_2am_1', teacherId: 't_math_1', subjectId: 'math' },
    { classId: 'c_2am_1', teacherId: 't_fr_2', subjectId: 'fr' },
    { classId: 'c_2am_1', teacherId: 't_en_2', subjectId: 'en' },
    { classId: 'c_2am_1', teacherId: 't_is_1', subjectId: 'is' },
    { classId: 'c_2am_1', teacherId: 't_civ_1', subjectId: 'civ' },
    { classId: 'c_2am_1', teacherId: 't_hg_2', subjectId: 'hg' },
    { classId: 'c_2am_1', teacherId: 't_sci_2', subjectId: 'sci' },
    { classId: 'c_2am_1', teacherId: 't_phys_2', subjectId: 'phys' },
    { classId: 'c_2am_1', teacherId: 't_info_1', subjectId: 'info' },
    { classId: 'c_2am_1', teacherId: 't_sport_2', subjectId: 'sport' },
    { classId: 'c_2am_1', teacherId: 't_art_1', subjectId: 'art' },

    // 2AM 2
    { classId: 'c_2am_2', teacherId: 't_ar_2', subjectId: 'ar' },
    { classId: 'c_2am_2', teacherId: 't_math_2', subjectId: 'math' },
    { classId: 'c_2am_2', teacherId: 't_fr_2', subjectId: 'fr' },
    { classId: 'c_2am_2', teacherId: 't_en_2', subjectId: 'en' },
    { classId: 'c_2am_2', teacherId: 't_is_1', subjectId: 'is' },
    { classId: 'c_2am_2', teacherId: 't_civ_1', subjectId: 'civ' },
    { classId: 'c_2am_2', teacherId: 't_hg_2', subjectId: 'hg' },
    { classId: 'c_2am_2', teacherId: 't_sci_2', subjectId: 'sci' },
    { classId: 'c_2am_2', teacherId: 't_phys_2', subjectId: 'phys' },
    { classId: 'c_2am_2', teacherId: 't_info_1', subjectId: 'info' },
    { classId: 'c_2am_2', teacherId: 't_sport_2', subjectId: 'sport' },
    { classId: 'c_2am_2', teacherId: 't_art_1', subjectId: 'art' },

    // 3AM 1
    { classId: 'c_3am_1', teacherId: 't_ar_3', subjectId: 'ar' },
    { classId: 'c_3am_1', teacherId: 't_math_3', subjectId: 'math' },
    { classId: 'c_3am_1', teacherId: 't_fr_1', subjectId: 'fr' },
    { classId: 'c_3am_1', teacherId: 't_en_1', subjectId: 'en' },
    { classId: 'c_3am_1', teacherId: 't_is_1', subjectId: 'is' },
    { classId: 'c_3am_1', teacherId: 't_civ_1', subjectId: 'civ' },
    { classId: 'c_3am_1', teacherId: 't_hg_1', subjectId: 'hg' },
    { classId: 'c_3am_1', teacherId: 't_sci_1', subjectId: 'sci' },
    { classId: 'c_3am_1', teacherId: 't_phys_1', subjectId: 'phys' },
    { classId: 'c_3am_1', teacherId: 't_info_1', subjectId: 'info' },
    { classId: 'c_3am_1', teacherId: 't_sport_1', subjectId: 'sport' },
    { classId: 'c_3am_1', teacherId: 't_art_1', subjectId: 'art' },

    // 3AM 2
    { classId: 'c_3am_2', teacherId: 't_ar_3', subjectId: 'ar' },
    { classId: 'c_3am_2', teacherId: 't_math_3', subjectId: 'math' },
    { classId: 'c_3am_2', teacherId: 't_fr_2', subjectId: 'fr' },
    { classId: 'c_3am_2', teacherId: 't_en_2', subjectId: 'en' },
    { classId: 'c_3am_2', teacherId: 't_is_1', subjectId: 'is' },
    { classId: 'c_3am_2', teacherId: 't_civ_1', subjectId: 'civ' },
    { classId: 'c_3am_2', teacherId: 't_hg_2', subjectId: 'hg' },
    { classId: 'c_3am_2', teacherId: 't_sci_2', subjectId: 'sci' },
    { classId: 'c_3am_2', teacherId: 't_phys_2', subjectId: 'phys' },
    { classId: 'c_3am_2', teacherId: 't_info_1', subjectId: 'info' },
    { classId: 'c_3am_2', teacherId: 't_sport_1', subjectId: 'sport' },
    { classId: 'c_3am_2', teacherId: 't_art_1', subjectId: 'art' },

    // 4AM 1
    { classId: 'c_4am_1', teacherId: 't_ar_2', subjectId: 'ar' },
    { classId: 'c_4am_1', teacherId: 't_math_2', subjectId: 'math' },
    { classId: 'c_4am_1', teacherId: 't_fr_1', subjectId: 'fr' },
    { classId: 'c_4am_1', teacherId: 't_en_1', subjectId: 'en' },
    { classId: 'c_4am_1', teacherId: 't_is_1', subjectId: 'is' },
    { classId: 'c_4am_1', teacherId: 't_civ_1', subjectId: 'civ' },
    { classId: 'c_4am_1', teacherId: 't_hg_1', subjectId: 'hg' },
    { classId: 'c_4am_1', teacherId: 't_sci_1', subjectId: 'sci' },
    { classId: 'c_4am_1', teacherId: 't_phys_1', subjectId: 'phys' },
    { classId: 'c_4am_1', teacherId: 't_info_1', subjectId: 'info' },
    { classId: 'c_4am_1', teacherId: 't_sport_2', subjectId: 'sport' },
    { classId: 'c_4am_1', teacherId: 't_art_1', subjectId: 'art' },

    // 4AM 2
    { classId: 'c_4am_2', teacherId: 't_ar_3', subjectId: 'ar' },
    { classId: 'c_4am_2', teacherId: 't_math_3', subjectId: 'math' },
    { classId: 'c_4am_2', teacherId: 't_fr_2', subjectId: 'fr' },
    { classId: 'c_4am_2', teacherId: 't_en_2', subjectId: 'en' },
    { classId: 'c_4am_2', teacherId: 't_is_1', subjectId: 'is' },
    { classId: 'c_4am_2', teacherId: 't_civ_1', subjectId: 'civ' },
    { classId: 'c_4am_2', teacherId: 't_hg_2', subjectId: 'hg' },
    { classId: 'c_4am_2', teacherId: 't_sci_2', subjectId: 'sci' },
    { classId: 'c_4am_2', teacherId: 't_phys_2', subjectId: 'phys' },
    { classId: 'c_4am_2', teacherId: 't_info_1', subjectId: 'info' },
    { classId: 'c_4am_2', teacherId: 't_sport_1', subjectId: 'sport' },
    { classId: 'c_4am_2', teacherId: 't_art_1', subjectId: 'art' },
  ];

  return {
    schoolName: 'متوسطة الشهيد العربي بن مهيدي النموذجية',
    classes,
    teachers,
    assignments,
    curriculum: JSON.parse(JSON.stringify(DEFAULT_CURRICULUM)),
  };
};
