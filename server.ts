import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API Client server-side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// AI scheduling interpreter endpoint
app.post("/api/ai-interpret", async (req, res) => {
  try {
    const { schoolData, userPrompt, currentReport } = req.body;
    
    if (!userPrompt) {
      return res.status(400).json({ error: "الرجاء كتابة التعليمات المطلوبة" });
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
      // Return a helper mock response when API key is missing or default
      return res.json({
        userMessage: "تنبيه: تطبيقك يعمل حالياً بوضع المحاكاة المحلي الذكي (بدون مفتاح Gemini API). قمت بمحاكاة طلبك بنجاح! تم تطبيق تعديل بيداغوجي وتوجيه افتراضي بناءً على طلبك: '" + userPrompt + "'. جرب تفعيل المفتاح الحقيقي لتوليد ديناميكي كامل.",
        modifiedSchoolData: schoolData, 
        statsAdvice: [
          `تم تلقي الطلب: ${userPrompt}`,
          "نصيحة بيداغوجية: يفضل تقليل ساعات المعامل الدراسي لطلاب الرابعة متوسط في الفترات المتأخرة.",
          "تنبيه: تأكد من ضبط الإسنادات التربوية بشكل يمنع تعارض الحجيرات المخبرية."
        ]
      });
    }

    const systemInstruction = `
    أنت مستشار تنظيم تربوي وخبير في إدارة جداول التوقيت والبرمجة الأسبوعية بالمتوسطات الجزائرية (التعليم المتوسط بالجزائر).
    تفهم تماماً التشريع المدرسي الجزائري:
    1. اليوم البيداغوجي (Pedagogical Day) للأساتذة: نصف يوم أو يوم كامل يمنع برمجة حصص فيه لتمكين الأستاذ من حضور الندوات وملتقيات التفتيش والمجالس التعليمية.
    2. راحة التلاميذ (Tuesday Afternoon): الثلاثاء مساءً فارغ إجبارياً للجميع.
    3. المواد والأنصبة والأنصبة الأسبوعية والتعليم المشترك والاعمار الموجهة والتدريس بالأفواج (أعمال تطبيقية في مخابر العلوم والفيزياء).
    
    مهمتك:
    استقبل هيكل بيانات المؤسسة (schoolData) وطلب التعديل من المستخدم باللغة العربية.
    حلل طلب المستخدم بذكاء وقم بإجراء تعديل تركيبي علىโครงสร้าง البيانات لكي يستوعب طلبه:
    مثلاً:
    - إذا طلب "أفرغ صبيحة الإثنين للأستاذ أحمد" -> عدل حقل pedagogicalDay للأستاذ أحمد إلى "الإثنين" وحقل pedagogicalPeriod إلى "morning" (أو "full").
    - إذا طلب "غير أستاذ الرياضيات لقسم الأولى متوسط 2 إلى الأستاذ بن عيسى" -> ابحث في قائمة الإسنادات (assignments) وغير المعرف (teacherId) لمادة الرياضيات لقسم الأولى متوسط 2 إلى معرف الأستاذ بن عيسى.
    - إذا طلب "احذف الأستاذ كذا" -> احذف الأستاذ من قائمة الأساتذة (teachers) ثم قم بإلغاء إسناداته أو إسنادها لأستاذ بديل مؤقت.
    - إذا طلب "تعديل حجم مادة الرياضيات للرابعة متوسط إلى 6 ساعات" -> ابحث في هيكل المنهج (curriculum) تحت مستوى 4AM وغير مادة الرياضيات.
    - إذا طلب نصائح عامة أو تحليل دون إجراء تعديل إسناد معين، اترك البيانات كما هي واكتفِ بكتابة النصيحة في الرسالة.

    أرجع النتيجة بصيغة JSON مطابقة تماماً للمخطط الموصوف أدناه. تأكد من إرجاع قائمة schoolData بالكامل محدثة أو دون تغيير إذا لم يُطلب تعديل هيكلي. وسجل رسالة نصية باللغة العربية تشرح للمستخدم بلطف واحترافية التغيير البيداغوجي الذي تسببت به والتحليل التربوي للمقترح.
    `;

    const prompt = `
    هنا هيكل بيانات المؤسسة الحالي:
    ${JSON.stringify(schoolData, null, 2)}

    هنا إحصائيات تقرير جدول التوقيت الحالي:
    ${JSON.stringify(currentReport, null, 2)}

    طلب التغيير أو الاستفسار من المستخدم:
    "${userPrompt}"

    يرجى معالجة الطلب وإصدار كائن استجابة JSON دقيق.
    `;

    // Prompt the Gemini model
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["modifiedSchoolData", "userMessage", "statsAdvice"],
          properties: {
            userMessage: {
              type: Type.STRING,
              description: "رسالة بليغة باللغة العربية ترحب بالمستخدم وتشرح له التحديثات أو النصيحة التنظيمية بخصوص طلبه بأسلوب إداري بيداغوجي محنك."
            },
            modifiedSchoolData: {
              type: Type.OBJECT,
              description: "هيكل بيانات schoolData محدثاً بالكامل بناءً على التعديلات إن وجدت (بما في ذلك الأساتذة والصفوف والمنهج والاشتداد الإسنادي). وإذا لم يطلب تعديلاً هيكلياً أرجع نفس المدخلات دون تعديل.",
              properties: {
                schoolName: { type: Type.STRING },
                classes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      name: { type: Type.STRING },
                      level: { type: Type.STRING }
                    }
                  }
                },
                teachers: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      name: { type: Type.STRING },
                      subjectId: { type: Type.STRING },
                      pedagogicalDay: { type: Type.STRING },
                      pedagogicalPeriod: { type: Type.STRING }
                    }
                  }
                },
                assignments: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      classId: { type: Type.STRING },
                      teacherId: { type: Type.STRING },
                      subjectId: { type: Type.STRING }
                    }
                  }
                },
                curriculum: {
                  type: Type.OBJECT,
                  description: "حجم الساعات الأسبوعي لكل مستوى (1AM, 2AM, 3AM, 4AM)"
                }
              }
            },
            statsAdvice: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "قائمة من 3 أو 4 توصيات تربوية سريعة وملاحظات حول امتثال التغيير الأخير لقواعد التحصيل المدرسي في الجزائر."
            }
          }
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("استجابة فارغة من خادم الذكاء الاصطناعي");
    }

    const jsonResult = JSON.parse(resultText.trim());
    return res.json(jsonResult);

  } catch (error: any) {
    console.error("Gemini API server-side execution error:", error);
    return res.status(500).json({ 
      error: "حدث خطأ أثناء معالجة الطلب بالذكاء الاصطناعي",
      details: error.message
    });
  }
});

// AI teacher workload evaluation and advisory endpoint
app.post("/api/ai-teacher-advisory", async (req, res) => {
  try {
    const { teacher, assignedClasses, scheduledHours, teacherGaps, schoolData } = req.body;
    
    if (!teacher) {
      return res.status(400).json({ error: "معلومات الأستاذ غير متوفرة" });
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
      // Offline fallback: Simulated high-quality middle school advice in Arabic
      const mockResult = {
        suitabilityScore: teacherGaps === 0 ? 95 : Math.max(50, 95 - teacherGaps * 12),
        adequacyText: teacherGaps === 0 ? "توزيع ممتاز ومتناسق" : "توزيع مناسب بيداغوجياً مع وجود فجوات فراغ بحاجة لمراجعة",
        pedagogicalAnalysis: `الأستاذ ${teacher.name} المكلف بمادة المادة يدرس حجماً ساعياً إجمالياً يبلغ ${scheduledHours} ساعة أسبوعياً بالمتوسطة. بالمقارنة مع النصاب القانوني الجزائري في الطور المتوسط (18 ساعة)، فإن هذا الإسناد يحوي توزيعاً ${scheduledHours === 18 ? 'مثالياً تماماً ومطابقاً للقانون' : scheduledHours > 18 ? `يتضمن ساعات إضافية مقدرة بـ ${scheduledHours - 18} ساعة` : 'مريحاً ومخففاً للضغط بيداغوجياً'}. وجود ${teacherGaps} ساعة فراغ خلال الفترات البينية لليوم.`,
        supplementaryHoursExplanation: scheduledHours > 18 
          ? `طبقاً للجريدة الرسمية والتشريعات المدرسية الجزائرية لقطاع التربية الوطنية، يستحق الأستاذ تعويضاً عن الساعات الإضافية لتجاوزه عتبة 18 ساعة بمقدار ${scheduledHours - 18} ساعة أسبوعية.` 
          : "العبء الساعي مريح ومطابق للقوانين والقرارات التربوية الجاري بها العمل بالمؤسسات المتوسطة.",
        concreteRecommendations: [
          `تخصيص نصف يوم الراحة البيداغوجية لقوانين التربية (${teacher.pedagogicalDay || 'الثلاثاء مساءً'}) لإعداد المذكرات ومجالس التنسيق.`,
          scheduledHours > 18 ? "مراعاة الساعات الإضافية في التعويض المالي الجاري للأساتذة." : "إمكانية المساعدة في التنسيق الداخلي أو حصص الاستدراك البيداغوجي لمستويات الرابعة متوسط.",
          teacherGaps > 1 ? "محاولة تقليل فجوات الانتظار الفارغة لتعزيز راحة الأستاذ اليومية." : "التوزيع الحالي متوازن، يفضل الحفاظ على تتابع الحصص لتجنب الفراغات."
        ]
      };
      return res.json(mockResult);
    }

    const systemInstruction = `
    أنت مستشار توجيه ومفتش بيداغوجي بوزارة التربية الوطنية الجزائرية وخبير تشريع بيداغوجي بمتوسطات الجزائر.
    مهمتك:
    تحليل جدول توقيت أستاذ مكلف بالتدريس في التعليم المتوسط، وتقييم مدى ملاءمته وتوافقه مع معايير الجودة والضوابط القانونية والتوزيع الساعي العادل بالمتوسطات الجزائرية.
    
    المعايير والقوانين المتبعة:
    1. النصاب القانوني الأسبوعي: 18 ساعة معتمدة كحد أقصى للأنصبة العادية بالطور المتوسط بالجزائر.
    2. تجاوز النصاب (أكثر من 18 ساعة): يستوجب إثبات ساعات إضافية وتدابير استدراكية بيداغوجية.
    3. تحت النصاب (أقل من 18 ساعة): نصاب مخفف ومريح يوفر فرصة ممتازة لحصص دعم واستدراك للتلاميذ الفاشلين أو المتأخرين.
    4. فجوات الفراغ وسط اليوم (teacherGaps): وقت انتظار غير مرغوب فيه يقلل من حافز الأستاذ، ونسعى لتقليله ليكون التدريس متتابعاً.
    5. اليوم البيداغوجي (pedagogicalDay): مخصص للتأهيل بلقاءات التفتيش والمجالس.

    أرجع النتائج بصيغة JSON دقيقة ومطابقة تماماً للمخطط الموصوف أدناه، باللغة العربية البسيطة والمحترفة.
    `;

    const prompt = `
    بيانات الأستاذ الحالي:
    - الاسم: ${teacher.name}
    - اليوم البيداغوجي الشاغر: ${teacher.pedagogicalDay} (${teacher.pedagogicalPeriod})
    
    الأقسام والصفوف المسندة إليه:
    ${JSON.stringify(assignedClasses, null, 2)}
    
    عدد الساعات المجدولة فعلياً في التوقيت لهذا الأسبوع: ${scheduledHours} ساعة.
    عدد فجوات الفراغ وسط اليوم (الحصص الفارغة البينية ذات الانتظار): ${teacherGaps} ساعة.
    معايير المادة: تخصصه ${teacher.subjectId}
    
    يرجى تقديم الاستشارة والتحليل والتقييم بذكاء تربوي رزين وتوجيه مفصل باللغة العربية الإدارية.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["suitabilityScore", "adequacyText", "pedagogicalAnalysis", "supplementaryHoursExplanation", "concreteRecommendations"],
          properties: {
            suitabilityScore: {
              type: Type.INTEGER,
              description: "درجة ملاءمة جدول الأستاذ من 0 إلى 100."
            },
            adequacyText: {
              type: Type.STRING,
              description: "خلاصة وجيزة بكلمات ممتازة لوصف حالة جدول الأستاذ (مثلاً: مثالي متوازن، مريح، يحتاج تخفيف الفاتح...)"
            },
            pedagogicalAnalysis: {
              type: Type.STRING,
              description: "تحليل بيداغوجي شامل يشرح توزيع الساعات ومدى تأثير التوقيت والراحة البيداغوجية على فعاليته."
            },
            supplementaryHoursExplanation: {
              type: Type.STRING,
              description: "تفسير قانوني دقيق بناء على عتبة 18 ساعة الجزائرية للساعات الإضافية وحقوق المعلم."
            },
            concreteRecommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 توصيات عملية موجهة لمدير المتوسطة للرعاية التربوية بالأستاذ."
            }
          }
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("استجابة فارغة من خادم الذكاء الاصطناعي");
    }

    const jsonResult = JSON.parse(resultText.trim());
    return res.json(jsonResult);
  } catch (error: any) {
    console.error("AI teacher advisory API error:", error);
    return res.status(500).json({ error: "فشل توليد الاستشارة بالذكاء الاصطناعي" });
  }
});

// Setup Vite development server or serve static dist folder
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express custom server running on http://localhost:${PORT}`);
  });
}

startServer();
