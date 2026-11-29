export const LESSON_CONTENT_BY_ID = {
  // =========================================================================
  // الوحدة الأولى: أساسيات الأمن السيبراني (3 دروس متكاملة)
  // =========================================================================
  'u1-l1': {
    unitNum: 1,
    lessonNum: 1,
    tag: 'الركائز الثلاث للأمان',
    intro: {
      hook: 'تخيل إنك فتحت تطبيق البنك على موبايلك عشان تحوّل 500 جنيه لصاحبك. إيه الحاجات اللي لو حصلت تخليك تقول "التطبيق ده مش آمن"؟',
      story:
        'في ثلاث كوارث ممكن تحصل في اللحظة دي: الأولى إن حد غريب يشوف رصيدك ورقم بطاقتك وبياناتك الخاصة، التانية إن التحويل يتعدّل في النص بدل 500 جنيه يبقى 50,000 جنيه أو يروح لحساب تاني، والتالتة إن التطبيق يقع ويقولك "الخدمة غير متاحة" وقت ما أنت محتاج تدفع ضروري! أي نظام في الدنيا — من موبايلك لحد أكبر بنوك العالم — أمانه بيتقاس بـ 3 كلمات بس اسمهم مثلث الأمان (CIA Triad).',
      objectives: [
        'تفهم معنى السرية (Confidentiality) وإيه الفرق بينها وبين الخصوصية.',
        'تفرّق بين السلامة (Integrity) والتوافر (Availability) بأمثلة واقعية.',
        'تعرف إزاي الهجمات بتضرب كل ركن من التلاتة وإزاي بنحميه.'
      ]
    },
    theory: {
      analogyTitle: 'تشبيه بسيط: ظرف الجواب السري!',
      analogyText:
        'تخيل إنك بتبعت جواب مهم بالبريد: (1) تقفل الظرف بالشمع عشان محدش غير المستلم يقراه ← دي السرية. (2) تتأكد إن محدش فتحه وغير الأرقام اللي جواه ← دي السلامة. (3) ساعي البريد يوصّله في ميعاده وما يضيعش في الطريق ← ده التوافر. لو ضاع ركن واحد من التلاتة، الرسالة باظت!',
      concepts: [
        {
          code: 'C — Confidentiality',
          title: '1) السرية: محدش يشوف غير المصرح له',
          accent: '#10e88a',
          explain:
            'السرية معناها إن المعلومات الحساسة (زي كلمة السر، صورك، بيانات المرضى، أو أسرار الشركة) تفضل مستورة وما يشوفهاش غير الأشخاص اللي معاهم إذن رسمي بس.',
          example:
            'مثال واقعي: لما بتتصفح موقع بـ HTTPS، بياناتك بتتشفر في الطريق؛ فلو حد بيتنصت على شبكة الواي فاي في المقهى، يشوف حروف ملخبطة مش باسوردك الحقيقي.',
          defense: 'نحميها بـ: التشفير (Encryption)، كلمات مرور قوية، المصادقة الثنائية 2FA، وتحديد الصلاحيات.'
        },
        {
          code: 'I — Integrity',
          title: '2) السلامة: البيانات ما تتغيرش في الخفاء',
          accent: '#00f0ff',
          explain:
            'السلامة معناها إن المعلومة تفضل صحيحة وأصلية زي ما اتكتبت بالظبط، ومحدش يقدر يعدّل فيها أو يزوّرها أو يحذفها بدون علمك وصلاحية.',
          example:
            'مثال واقعي: دكتور كتب في ملف مريض "جرعة 5 ملجم"، أو موقع حط لك رابط تنزيل برنامج. لو هاكر عدّل الجرعة لـ 50 ملجم أو استبدل البرنامج بملف خبيث، كده السلامة اتضربت!',
          defense: 'نحميها بـ: البصمة الرقمية (Hashing مثل SHA-256)، التوقيعات الرقمية، ومنع التعديل غير المصرح به.'
        },
        {
          code: 'A — Availability',
          title: '3) التوافر: النظام شغال وقت ما تحتاجه',
          accent: '#a855f7',
          explain:
            'التوافر معناه إن الموقع أو السيرفر أو الملفات تكون موجودة وشغالة بكفاءة في أي وقت المستخدم الطبيعي يحتاجها فيه، وما تتعطلش بسبب هجوم أو عطل مفاجئ.',
          example:
            'مثال واقعي: يوم إعلان نتائج الثانوية أو وقت حجز تذاكر مهم، لو مهاجم أغرق السيرفر بملايين الطلبات الوهمية (هجوم DDoS) عشان يوقّعه، كده البيانات ما اتسرقتش ولا اتعدلت، لكن التوافر انهار!',
          defense: 'نحميها بـ: النسخ الاحتياطي (Backups)، توزيع الأحمال وخدمات الـ CDN/WAF، وتحديث الأنظمة.'
        }
      ],
      mistakes: [
        {
          wrong: 'كثير من المبتدئين بيفتكروا إن الأمن السيبراني = السرية وبس (منع السرقة).',
          right: 'الحقيقة إن برمجيات الفدية (Ransomware) مثلًا بتضرب التوافر، وتغيير درجات الطلاب بيضرب السلامة؛ يعني الثلاث ركائز بنفس الأهمية!'
        },
        {
          wrong: 'الظن بأن زيادة الأمان على الآخر دايمًا أفضل.',
          right: 'لو قفّلت النظام بـ 10 خطوات تحقق معقدة جدًا لدرجة تعطل الموظفين، كده أضريت التوافر؛ لازم توازن بين الأمان وسهولة الاستخدام.'
        }
      ],
      snippetTitle: 'كيف تُطبّق الثلاث ركائز معًا في أي موقع بسيط؟',
      snippet:
        '1. Confidentiality -> اتصال HTTPS مشفر + صلاحيات دخول (2FA)\n2. Integrity       -> التحقق ببصمة SHA-256 + منع تعديل القاعدة من المدخلات\n3. Availability    -> نسخ احتياطي يومي + حماية من إغراق الطلبات (WAF)'
    },
    visualizeIntro:
      'جرّب تضغط على كل ركن من أركان المثلث التلاتة في المختبر ده وشوف إيه الخطر اللي بيضربه وإيه أداة الحماية اللي بتوقفه.',
    interactiveType: 'cia',
    practice: {
      intro:
        'عشان المعلومة تثبت في دماغك، طبّق القاعدتين دول عمليًا النهارده: واحدة على جهازك الشخصي والتانية جوه الطرفية التدريبية.',
      steps: [
        'السرية: افتح إعدادات أي حساب مهم عندك (مثل Gmail) وتأكد إن التحقق بخطوتين (2FA) مفعّل.',
        'السلامة: لما تنزّل ملف مهم من الإنترنت، اتعلم إنك تتأكد من البصمة الرقمية SHA-256 بتاعته (ودي موجودة في طرفيتنا بأمر sha256sum).',
        'التوافر: اعمل نسخة احتياطية من ملفاتك الدراسية المهمة في مكان تاني (سحابة أو فلاشة) عشان لو الجهاز باظ ما تضيعش.'
      ],
      cmd: 'whoami && id',
      cmdExplain:
        'أمر whoami بيعرض اسم الحساب الحالي اللي شغال بيه، وid بيعرض رقم هويتك والمجموعات اللي ليك صلاحية عليها؛ ودي أول خطوة للتحقق من السرية والصلاحيات في Linux.'
    },
    lessonQuiz: [
      {
        q: 'موظف استلم رسالة فيها رابط تحميل برنامج، وبعد ما نزّله اكتشف إن الملف الأصلي اتبدّل بنسخة ملغومة. أي ركن من مثلث الأمان اتضرب هنا؟',
        options: ['التوافر فقط', 'السرية فقط', 'السلامة (Integrity)', 'تشفير الشبكة'],
        correct: 2,
        explain: 'ممتاز! تبديل الملف أو تعديل محتواه بدون إذن يعني إن سلامة البيانات (Integrity) اتضربت.'
      },
      {
        q: 'لماذا لا يكفي منع القراءة فقط (السرية) لحماية قاعدة بيانات مستشفى؟',
        options: [
          'لأن تعديل فصيلة دم مريض أو تعطيل السيستم وقت الطوارئ ممكن يسبب كارثة حتى لو محدش سرق البيانات',
          'لأن المستشفيات لا تستخدم الإنترنت أصلًا',
          'لأن السرية خاصة بالصور والفيديوهات فقط',
          'لأن النسخ الاحتياطي يمنع الاختراق لوحده'
        ],
        correct: 0,
        explain: 'صح! نظام المستشفى محتاج السرية لحفظ خصوصية المرضى، والسلامة عشان الجرعات والتحاليل ما تتغيرش، والتوافر عشان النظام يفضل شغال 24 ساعة.'
      },
      {
        q: 'لو جهازك اتصاب ببرمجية فدية قفلت كل ملفاتك وطلبت فلوس عشان ترجعها، أي ركن تأثر بشكل مباشر؟',
        options: ['السرية فقط', 'التوافر (Availability)', 'سرعة المعالج', 'جودة الشاشة'],
        correct: 1,
        explain: 'صحيح! لما الملفات تتقفل وما تقدرش توصلها وقت ما تحتاجها، ركن التوافر اتضرب (ولو المهاجم سرق نسخة قبل التشفير بتتضرب السرية كمان).'
      }
    ],
    summary: {
      takeaways: [
        'مثلث الأمان (CIA Triad) هو البوصلة اللي بنقيس بيها أمان أي نظام.',
        'السرية (C): محدش يشوف البيانات غير صاحب الحق (تشفير + صلاحيات).',
        'السلامة (I): البيانات تفضل سليمة ومش متزورة (بصمات SHA-256 + تحقق).',
        'التوافر (A): النظام يفضل شغال وقت الحاجة (نسخ احتياطي + حماية من الإغراق).'
      ],
      examTip:
        'في أسئلة الامتحانات والمقابلات: لو السؤال ذكر "تعديل/تلاعب/تغيير رقم" ← اختار السلامة (Integrity). لو ذكر "توقف الخدمة/بطء شديد/فقدان ملفات" ← اختار التوافر (Availability). لو ذكر "تسريب/تجسس/قراءة سرية" ← اختار السرية (Confidentiality).'
    }
  },

  'u1-l2': {
    unitNum: 1,
    lessonNum: 2,
    tag: 'فهم التهديدات والهجمات',
    intro: {
      hook: 'لما تسمع إن "شركة كبيرة اتعرضت لهجوم سيبراني"، هل المهاجمين دايمًا قاعدين يكتبوا أكواد معقدة في غرف مظلمة؟ الحقيقة هتفاجئك!',
      story:
        'أكثر من 80% من الاختراقات بتبدأ بطريقة أبسط بكتير مما تتخيل: رسالة بريد أو واتساب بتستعجل موظف عشان يضغط رابط مزيف، أو كلمة سر ضعيفة مكررة، أو برنامج قديم ما اتحدثش من سنين! في الدرس ده هتفهم الخريطة الكاملة: يعني إيه ثغرة وتهديد وخطر، وإيه أشهر 4 طرق بيحاول المهاجم يدخل بيها لأي نظام.',
      objectives: [
        'تفرّق بوضوح بين الثلاث مصطلحات: الثغرة (Vulnerability) والتهديد (Threat) والخطر (Risk).',
        'تتعرف على أشهر أسطح الهجوم: التصيد، البرمجيات الخبيثة، التخمين، وتعطيل الخدمة.',
        'تكتشف ليه العنصر البشري (أنت كمستخدم) هو الهدف الأول للمهاجمين.'
      ]
    },
    theory: {
      analogyTitle: 'تشبيه البيت والقفل المكسور!',
      analogyText:
        'تخيل بيتك فيه شباك قفله بايظ ← القفل البايظ ده اسمه "ثغرة" (Vulnerability). وجود حرامي بيلف في الشارع بالليل وعايز يسرق ← الحرامي ده اسمه "تهديد" (Threat). احتمال إن الحرامي يلاقي الشباك المكسور ويدخل يسرق اللابتوب بتاعك ← ده اسمه "الخطر" (Risk). لو صلّحت القفل أو ركبت كاميرا وإنذار، إنت قلّلت الخطر جدًا حتى لو الحرامي لسه في الشارع!',
      concepts: [
        {
          code: '1. Social Engineering',
          title: 'الهندسة الاجتماعية والتصيد (Phishing)',
          accent: '#ffb800',
          explain:
            'بدل ما المهاجم يتعب نفسه ويكسر القفل الحديدي، بيخبط على الباب ويقولك "أنا بتاع الصيانة أو خدمة عملاء البنك" ويخليك تفتحله بإيدك! بيستخدم الخوف (حسابك هيتقفل خلال ساعتين) أو الطمع (كسبت جائزة).',
          example:
            'مثال واقعي: رسالة بتقول "تم تعليق حسابك في PayPal، سجّل دخولك الآن" والرابط هو paypa1-alerts.example (استخدم رقم 1 بدل حرف l!).',
          defense: 'نحمي نفسنا بـ: فحص اسم النطاق حرف حرف، عدم التسرع مع الرسائل العاجلة، وتفعيل 2FA.'
        },
        {
          code: '2. Malware & Ransomware',
          title: 'البرمجيات الخبيثة (Malware)',
          accent: '#ff4d6d',
          explain:
            'أي برنامج أو ملف بيتزرع في جهازك بدون إذنك عشان يتجسس عليك، أو يسرق كلمات السر، أو يشفّر ملفاتك ويطلب فدية (Ransomware). غالبًا بتيجي من برامج مقرصنة (كراكات) أو مرفقات بريد مجهولة.',
          example:
            'مثال واقعي: طالب نزّل لعبة مدفوعة مجانًا من موقع عشوائي بصيغة .exe، وفي الخلفية نزل برنامج بيسرق الجلسات والكوكيز من المتصفح.',
          defense: 'نحمي نفسنا بـ: التحميل من المصادر الرسمية فقط، تحديث النظام، وتجنب الكراكات.'
        },
        {
          code: '3. Brute Force',
          title: 'هجوم التخمين الآلي (Brute Force)',
          accent: '#00f0ff',
          explain:
            'تخيل روبوت بيجرب 500 كلمة مرور شائعة في الدقيقة (123456، password، تاريخ ميلادك) لحد ما يلاقي الكلمة الصح ويدخل الحساب.',
          example:
            'مثال واقعي: صفحة تسجيل دخول ما بتعملش حظر بعد 5 محاولات غلط؛ فيقدر المهاجم يجرب قوائم كلمات مسربة عليها بسهولة.',
          defense: 'نحمي نفسنا بـ: كلمة مرور طويلة 12+ حرف غير مكررة، وتحديد عدد المحاولات (Rate Limiting) على السيرفر.'
        },
        {
          code: '4. Threat Surface',
          title: 'ما هو "سطح الهجوم" (Attack Surface)؟',
          accent: '#10e88a',
          explain:
            'كل باب أو شباك مفتوح في جهازك أو شركتك يقدر أي حد يوصله من بره يعتبر جزء من سطح الهجوم: الإيميلات، صفحات تسجيل الدخول، المنافذ المفتوحة في الشبكة، وحتى فلاشة USB بتحطها في الجهاز!',
          example:
            'مثال واقعي: كل ما قفلت برامج ومنافذ ما بتستخدمهاش، كل ما قلّلت الأبواب اللي ممكن يجي منها هجوم.',
          defense: 'نحمي نفسنا بـ: مبدأ تقليل سطح الهجوم (إغلاق غير المستخدم وحذف الحسابات القديمة).'
        }
      ],
      mistakes: [
        {
          wrong: 'الاعتقاد إن "أنا مش شخص مشهور أو غني، فالمهاجمين مش هيهتموا بجهازي".',
          right: 'معظم الهجمات دلوقتي آلية (Bots) بتدور عشوائيًا على أي جهاز ضعيف تستخدمه كوسيلة لهجمات تانية، أو تسرق حساباتك وتستغلها ضد معارفك!'
        },
        {
          wrong: 'الخلط بين "الثغرة" و"الهجوم".',
          right: 'الثغرة هي الضعف الموجود جوه النظام (زي عدم تحديث برنامج)، أما الهجوم فهو الفعل اللي بيستغل الضعف ده.'
        }
      ],
      snippetTitle: 'معادلة تقييم الخطر (Risk Equation)',
      snippet:
        'Vulnerability (ثغرة في النظام) + Threat (مهاجم يحاول الاستغلال) = Risk (خطر فعلي)\nتحديث البرامج يغلق الثغرات ← وبالتالي يقل الخطر تلقائيًا!'
    },
    visualizeIntro:
      'استكشف الأنواع الأربعة للتهديدات في المختبر ده: اضغط على كل تهديد لتعرف كيف يبدأ الهجوم وكيف يُصدّ من البداية.',
    interactiveType: 'threats',
    practice: {
      intro:
        'التطبيق هنا بسيط ومباشر: هتبدأ بتقليص "سطح الهجوم" بتاعك ومراقبة أي علامات غريبة في الرسائل.',
      steps: [
        'افحص قائمة البرامج والتطبيقات على موبايلك أو جهازك، واحذف أي تطبيق قديم أو مجهول المصدر ما عدتش تستخدمه.',
        'افتح إيميلك في خانة الرسائل المزعجة (Spam)، وحاول تلاحظ بعينك 3 رسائل تصيد: إزاي العنوان مخادع؟ وإيه كلمات الاستعجال المستخدمة؟ (من غير ما تضغط أي رابط طبعًا!).',
        'بعد الدرس ده، تقدر تزور "الميدان التطبيقي -> أدوات الفحص -> تحليل التصيد" لتطبيق الفحص عمليًا على 4 رسائل تدريب آمنة.'
      ],
      cmd: 'grep "FAILED" /var/log/auth.log',
      cmdExplain:
        'هذا الأمر يبحث في سجل محاولات الدخول بالخادم (/var/log/auth.log) عن كلمة FAILED عشان يوريك لو في مهاجم بيعمل هجوم تخمين (Brute Force) دلوقتي.'
    },
    lessonQuiz: [
      {
        q: 'جهاز شركة شغال بنظام قديم جدًا فيه ثغرة معروفة لم يتم تحديثه منذ عامين. ما الاسم الأدق لهذا الضعف غير المحدّث؟',
        options: ['ثغرة (Vulnerability)', 'هجوم حجب خدمة (DDoS)', 'بصمة رقمية (Hash)', 'مصادقة ثنائية'],
        correct: 0,
        explain: 'تمام! وجود ضعف أو عيب برمجي في النظام غير المحدّث يُسمى ثغرة (Vulnerability)، ولو استغلها مهاجم يتحول لهجوم.'
      },
      {
        q: 'صلك رسالة عاجلة: "اربح هاتفًا الآن، أدخل بريدك وكلمة سر حسابك قبل انتهاء الساعة". ما نوع هذا الهجوم؟',
        options: ['هجوم تخمين آلي', 'تصيد وهندسة اجتماعية (Phishing)', 'تحليل جنائي رقمي', 'تشفير متماثل'],
        correct: 1,
        explain: 'صحيح! استغلال الطمع والاستعجال لخداع الشخص وإدخال بياناته هو تصيد وهندسة اجتماعية.'
      },
      {
        q: 'لماذا يعتبر حذف البرامج والمنافذ التي لا نحتاجها خطوة أمنية ذكية؟',
        options: [
          'لأنه يزود استهلاك الإنترنت',
          'لأنه يمنع إنشاء أي كلمات مرور',
          'لأنه يقلل سطح الهجوم (Attack Surface) ويغلق الأبواب غير الضرورية',
          'لأنه يحوّل HTTPS إلى HTTP'
        ],
        correct: 2,
        explain: 'رائع! تقليل سطح الهجوم معناه تقليل عدد الثغرات والأبواب اللي ممكن يستغلها أي مهاجم.'
      },
      {
        q: 'أي من التالي يمثل الخطر الأكبر لانتشار البرمجيات الخبيثة (Malware) عند الطلاب؟',
        options: [
          'تحديث نظام التشغيل باستمرار',
          'استخدام اتصال HTTPS',
          'تفعيل مدير كلمات المرور',
          'تحميل برامج وألعاب مقرصنة (كراكات) من مواقع غير موثوقة'
        ],
        correct: 3,
        explain: 'بالظبط! المواقع التي تقدم برامج مجانية مقرصنة هي من أشهر طرق حقن برمجيات التجسس والفدية.'
      }
    ],
    summary: {
      takeaways: [
        'الثغرة = قفل مكسور، التهديد = اللص، الخطر = احتمال دخول اللص من القفل المكسور.',
        'الهندسة الاجتماعية بتخدع الإنسان نفسه (تأكّد من الروابط ولا تستعجل).',
        'التصيد (Phishing) والتخمين (Brute Force) والبرمجيات الخبيثة (Malware) هم أشهر 3 مداخل.',
        'كل ما قفّلت برامج ومنافذ غير لازمة، قلّلت سطح الهجوم.'
      ],
      examTip:
        'تذكّر: التكنولوجيا لوحدها ما بتمنعش الهندسة الاجتماعية بنسبة 100%؛ الوعي الأمني للمستخدم + تفعيل 2FA هما خط الدفاع الحقيقي ضد الخداع.'
    }
  },

  'u1-l3': {
    unitNum: 1,
    lessonNum: 3,
    tag: 'نظافة وأمان الحسابات',
    intro: {
      hook: 'هل سمعت قبل كده إن حساب حد اتسرق رغم إنه عمره ما ضغط على رابط تصيد ولا نزّل فيروس؟ إزاي ده بيحصل؟',
      story:
        'محمود استخدم نفس كلمة السر القوية (من وجهة نظره!) في 6 مواقع: الجيميل، فيسبوك، وموقع منتدى ألعاب صغير قديم. بعد سنتين، موقع الألعاب الصغير ده اتهكر وتسربت منه قاعدة البيانات! المهاجم خد الإيميل وكلمة السر من المنتدى وراح جرّبهم على الجيميل والبنك بتاع محمود، وفتحوا معاه في ثانية! الهجوم ده اسمه (Credential Stuffing) وده السبب إن أمان حساباتك محتاج طريقة أذكى من مجرد كلمة سر صعبة.',
      objectives: [
        'تفهم الفرق بين كلمة السر القصيرة المعقدة والعبارة السرية الطويلة (Passphrase).',
        'تتغلب على فكرة "ما أنا هنسى كل الباسوردات دي إزاي؟" باستخدام مدير كلمات المرور.',
        'تعرف أنواع المصادقة الثنائية (2FA) وأيها الأقوى لحماية حساباتك المهمة.'
      ]
    },
    theory: {
      analogyTitle: 'تشبيه سلسلة المفاتيح والخزنة!',
      analogyText:
        'تخيل عندك شقة، ومكتب، وعربية، وخزنة في البنك. هل منطقي تعملهم كلهم بنفس المفتاح؟ لو مفتاح الشقة ضاع في مكان ما، الحرامي هياخده يفتح بيه العربية والخزنة كمان! الصح إن كل مكان ليه مفتاحه الخاص، وبتحط المفاتيح دي جوه صندوق حديدي مقفول بقفلين (ده هو مدير كلمات المرور + 2FA).',
      concepts: [
        {
          code: '1. Passphrase > Complex Short',
          title: 'طول الكلمة أهم من تعقيدها',
          accent: '#10e88a',
          explain:
            'كثير من الناس بتكتب كلمة زي "Ah@99!" وتفتكرها قوية عشان فيها رموز، لكن طولها 7 حروف بس والكمبيوتر الحديث يخمنها في دقائق! بينما عبارة من 4 كلمات عشوائية طويلة (مثل Blue-Coffee-Train-42!) طولها 23 حرفًا وسهلة الحفظ ومستحيل تتخمن بـ Brute Force.',
          example:
            'مثال: كلمة "P@ssw0rd" تتكسر في ثواني لأنها شائعة وقصيرة، لكن عبارة "River!Mango-Desk-88" تستغرق آلاف السنين في التخمين.',
          defense: 'القاعدة: 12 إلى 16 حرفًا على الأقل، والأفضل عبارة سرية طويلة + عدم استخدام اسمك أو تاريخ ميلادك.'
        },
        {
          code: '2. Unique Per Site',
          title: 'كلمة مرور مختلفة لكل موقع',
          accent: '#00f0ff',
          explain:
            'لو موقع واحد تافه اتسرقت بياناته (Data Breach)، المهاجمين بينشروا القوائم وتبدأ برامج آلية تجرب نفس الإيميل والباسورد على كل المواقع المشهورة (Credential Stuffing).',
          example:
            'لو بريدك الرئيسي (Gmail/Outlook) بيستخدم باسورد فريد ما استعملتوش في أي مكان تاني، تسريب أي موقع خارجي مش هيقدر يمس بريدك!',
          defense: 'استخدم مدير كلمات مرور (Password Manager) زي Bitwarden أو المدمج في المتصفح بأمان لتوليد وحفظ باسورد مختلف لكل حساب.'
        },
        {
          code: '3. 2FA / MFA Hierarchy',
          title: 'المصادقة الثنائية (2FA) ودرجات قوتها',
          accent: '#a855f7',
          explain:
            'المصادقة الثنائية يعني الدخول بيحتاج حاجتين: (حاجة تعرفها = كلمة السر) + (حاجة معاك = رمز مؤقت على موبايلك). حتى لو المهاجم سرق كلمة السر، ما يقدرش يدخل!',
          example:
            'أضعف نوع: رسالة SMS (ممكن تتعرض لسرقة الشريحة SIM Swap). النوع الأفضل: تطبيق مصادقة زي Google Authenticator / Microsoft Authenticator (رمز كل 30 ثانية). الأقوى: مفتاح أمان مادي (Hardware Key).',
          defense: 'فعّل تطبيق المصادقة على إيميلك وحساباتك المهمة بدل الاكتفاء بالرسائل النصية.'
        }
      ],
      mistakes: [
        {
          wrong: 'حفظ كل كلمات المرور في ملف نصي اسمه passwords.txt على سطح المكتب!',
          right: 'أي شخص أو برمجية خبيثة تقرأ الملف مكشوفة فورًا، عكس مدير كلمات المرور اللي بيشفّر كل حاجة بمفتاح رئيسي واحد قوي (Master Password).'
        },
        {
          wrong: 'تغيير رقم واحد في نهاية نفس الكلمة لكل موقع (مثل Ahmed1, Ahmed2, Ahmed3).',
          right: 'المهاجم لما يعرف نمطك (Ahmed1) من موقع مسرّب، بيجرب فورًا Ahmed2 وAhmed3 على حساباتك التانية!'
        }
      ],
      snippetTitle: 'الترتيب الذهبي لتأمين أي حساب مهم',
      snippet:
        '1. Master Password طويل وفريد لإيميلك الرئيسي\n2. تفعيل App-based 2FA (TOTP) بدل SMS قدر الإمكان\n3. باسورد عشوائي ومختلف لكل موقع عبر Password Manager\n4. مراجعة الأجهزة المتصلة وإغلاق الجلسات القديمة (Active Sessions)'
    },
    visualizeIntro:
      'جرّب بنفسك في المختبر ده: اختبر كلمات مرور مختلفة (من الضعيفة جدًا للعبارة الطويلة)، وشوف إزاي تكرار نفس كلمة السر في موقعين بيخلي اختراق حساب واحد يفتح التاني!',
    interactiveType: 'account',
    practice: {
      intro:
        'ده أهم تطبيق عملي هينفعك في حياتك اليومية فورًا — تقدر تنفذه على حساباتك دلوقتي في 5 دقايق:',
      steps: [
        'تأكد إن بريدك الإلكتروني الرئيسي (اللي مربوط بيه كل حساباتك) ليه كلمة مرور خاصة بيه لوحده وما استخدمتهاش في أي موقع تاني.',
        'فعّل المصادقة الثنائية (2FA) عبر تطبيق Authenticator واحفظ أكواد الاسترداد الاحتياطية (Backup Codes) في مكان آمن.',
        'جرّب أداة "فحص كلمات المرور" في الميدان التطبيقي -> أدوات الفحص لترى كيف يحوّل السيرفر كلمة المرور إلى بصمة SHA-256 + Salt.'
      ],
      cmd: 'sha256sum /var/log/auth.log',
      cmdExplain:
        'السيرفرات الآمنة ما بتخزنش كلمة مرورك نفسها في قاعدة البيانات، بل بتخزّن بصمة تجزئة أحادية الاتجاه مع Salt. هذا الأمر يحسب البصمة الرقمية للملف عشان تفهم فكرة التجزئة عمليًا.'
    },
    lessonQuiz: [
      {
        q: 'أي كلمة مرور من التالي أصعب في الكسر ضد هجوم التخمين الآلي (Brute Force)؟',
        options: [
          'A#9k!1',
          '1234567890',
          'Blue-Mango-River-74!',
          'Ahmed2025'
        ],
        correct: 2,
        explain: 'رائع! العبارة الطويلة (20 خانة مع تنوع الرموز والأرقام) أقوى بآلاف المرات من كلمة قصيرة معقدة من 6 خانات.'
      },
      {
        q: 'لو استخدمت نفس كلمة المرور القوية جدًا في 10 مواقع مختلفة، وتعرّض موقع واحد صغير للتسريب، ما الخطر المباشر؟',
        options: [
          'المهاجمون يجربون نفس الإيميل والكلمة المسربة على باقي حساباتك المهمة (Credential Stuffing)',
          'شاشة الموبايل ستنطفئ نهائيًا',
          'لن تتأثر باقي الحسابات أبدًا ما دامت الكلمة قوية',
          'سيتم تغيير اسم المستخدم تلقائيًا'
        ],
        correct: 0,
        explain: 'بالظبط! قوة الكلمة لا تحميك إذا أعدت استخدامها في أكثر من موقع وتسربت من موقع ضعيف.'
      },
      {
        q: 'أي وسيلة مصادقة ثنائية (2FA) تُعتبر أكثر أمانًا ضد هجمات اعتراض رسائل الشبكة؟',
        options: [
          'إرسال الرمز في رسالة نصية SMS فقط',
          'تطبيق المصادقة (Authenticator App) أو مفتاح الأمان المادي',
          'حفظ الرمز في تعليق على الصفحة',
          'كتابة تاريخ الميلاد كسؤال سري'
        ],
        correct: 1,
        explain: 'صح! تطبيقات المصادقة (TOTP) تولّد رمزًا محليًا كل 30 ثانية بدون الاعتماد على شبكة الاتصالات (SMS).'
      }
    ],
    summary: {
      takeaways: [
        'طول كلمة المرور (Passphrase من 12–16+ خانة) أهم من مجرد إضافة رموز لكلمة قصيرة.',
        'كلمة مرور فريدة لكل موقع تمنع كارثة سقوط كل حساباتك مع تسريب واحد.',
        'مدير كلمات المرور + تطبيق 2FA هما أفضل ثنائي لأمان حساباتك.',
        'راجع الجلسات النشطة (Active Sessions) بشكل دوري واقفل الأجهزة اللي مش بتستخدمها.'
      ],
      examTip:
        'مصطلح مهم جدًا في الامتحانات: هجوم تجربة بيانات مسربة من موقع على مواقع أخرى يُسمى Credential Stuffing، وأفضل دفاع ضده هو Unique Passwords + MFA.'
    }
  }
};

export const UNIT_LESSON_CONTENT = {
  1: {
    sector: 'core',
    tag: 'أساسيات الأمان',
    scenarioAr: 'تسرّبت كلمة مرور موظف عبر رسالة مزيفة، وتمكّن المهاجم من الدخول وتعديل بيانات العملاء لأنه لم يكن هناك تحقق ثنائي (2FA).',
    scenarioEn: 'An employee password leaked via phishing and the attacker modified records due to missing 2FA.',
    pointsAr: [
      'السرية (Confidentiality): منع غير المصرح لهم من قراءة البيانات.',
      'السلامة (Integrity): التأكد من عدم تعديل البيانات أو تزويرها.',
      'التوافر (Availability): بقاء النظام والخدمة متاحين للمستخدمين وقت الحاجة.'
    ],
    pointsEn: [
      'Confidentiality: Keep data hidden from unauthorized access.',
      'Integrity: Ensure data cannot be altered without authorization.',
      'Availability: Keep services reliable and accessible.'
    ],
    snippet: 'Control: Password (14+ chars) + TOTP 2FA\nRisk Reduced: Account Takeover (-99%)',
    interactiveType: 'cia',
    practiceCmd: 'whoami && id'
  },
  2: {
    sector: 'network',
    tag: 'الشبكات وTCP/IP',
    scenarioAr: 'اتصل مستخدم بشبكة مقهى عامة وفتح موقعًا يعمل بـ HTTP بدل HTTPS؛ فأصبحت بيانات دخوله مقروءة على الشبكة.',
    scenarioEn: 'A user connected over public Wi-Fi to plain HTTP, exposing credentials on the wire.',
    pointsAr: [
      'نظام DNS يترجم اسم الموقع (مثل example.com) إلى عنوان IP رقمي.',
      'بروتوكول TCP يتحقق من وصول الحزم بترتيب سليم عبر المصافحة الثلاثية.',
      'المنفذ 443 يقدّم تصفحًا مشفرًا (HTTPS) عكس المنفذ 80 (HTTP).'
    ],
    pointsEn: [
      'DNS translates domain names to IP addresses.',
      'TCP guarantees ordered delivery via 3-way handshake.',
      'Port 443 enforces TLS encryption unlike plain port 80.'
    ],
    snippet: '$ nslookup example.com\n$ curl -I https://example.com -> HTTP/2 200',
    interactiveType: 'ports',
    practiceCmd: 'ping -c 4 example.com'
  },
  3: {
    sector: 'core',
    tag: 'صلاحيات Linux',
    scenarioAr: 'وضع مطور ملف مفاتيح بصلاحية 777 على خادم مشترك؛ فتمكن أي حساب آخر على الخادم من قراءته وتعديله.',
    scenarioEn: 'A developer set chmod 777 on a secret file, letting any local user read and overwrite it.',
    pointsAr: [
      'صلاحيات Linux تنقسم إلى: المالك (Owner)، المجموعة (Group)، والبقية (Others).',
      'القيم الرقمية: القراءة r=4، الكتابة w=2، التنفيذ x=1.',
      'الصلاحية 750 تعطي المالك rwx والمجموعة r-x وتمنع البقية.'
    ],
    pointsEn: [
      'Linux permissions divide into Owner, Group, and Others.',
      'Numeric weights: Read r=4, Write w=2, Execute x=1.',
      '750 grants Owner full control, Group read/exec, and blocks Others.'
    ],
    snippet: '$ ls -la /home/student\n-rw------- 1 student lab 128 .secret_flag\n$ chmod 750 deploy.sh',
    interactiveType: 'chmod',
    practiceCmd: 'ls -la'
  },
  4: {
    sector: 'core',
    tag: 'البرمجة والأتمتة',
    scenarioAr: 'يحتوي سجل الدخول على 50 ألف سطر؛ الفحص اليدوي يستغرق ساعات بينما سكربت بسيط يستخرج العناوين المشبوهة في ثانية.',
    scenarioEn: 'A 50,000-line auth log is impossible to triage manually, while a short script flags attackers in 1s.',
    pointsAr: [
      'استخدام | (Pipe) في Bash يمرر مخرجات أمر كمدخل للأمر التالي.',
      'استخدام set في Python يزيل تكرار عناوين الـ IP بسرعة عالية.',
      'نظّف المدخلات دائمًا في سكربتاتك ولا تشغّل نصوصًا خارجية عبر eval.'
    ],
    pointsEn: [
      'Bash pipes (|) chain command outputs into filters like grep.',
      'Python sets deduplicate IOCs and IP lists instantly.',
      'Always sanitize untrusted inputs in automation scripts.'
    ],
    snippet: '$ grep -rn "FAILED" /var/log/auth.log\n198.51.100.44 - FAILED LOGIN x12',
    interactiveType: 'logs',
    practiceCmd: 'grep "FAILED" /var/log/auth.log'
  },
  5: {
    sector: 'network',
    tag: 'الاختبار الأخلاقي',
    scenarioAr: 'قبل فحص أي نظام، يجب توثيق النطاق المصرح به (Scope) لتجنب المساءلة القانونية أو تعطيل خدمات حية.',
    scenarioEn: 'Before scanning any target, written authorization and a defined Scope are mandatory.',
    pointsAr: [
      'الاستطلاع (Recon) يحدد المنافذ والخدمات المكشوفة قبل البحث عن الثغرات.',
      'خيار -sV في Nmap يحدد اسم الخدمة وإصدارها بدقة.',
      'تقرير الاختبار الجيد يشرح الأثر الفعلي وخطوات المعالجة العملية.'
    ],
    pointsEn: [
      'Reconnaissance maps exposed ports and service banners.',
      'Nmap -sV identifies running software versions.',
      'A professional report pairs findings with clear remediation.'
    ],
    snippet: '$ nmap -sV lab.internal\n22/tcp   open  ssh   OpenSSH 8.9\n443/tcp  open  https nginx 1.24',
    interactiveType: 'ports',
    practiceCmd: 'nmap lab.internal'
  },
  6: {
    sector: 'web',
    tag: 'أمن تطبيقات الويب',
    scenarioAr: 'دمج التطبيق اسم المستخدم مباشرة في استعلام SQL؛ فتمكن المهاجم من كتابة شرط منطقي للدخول كمدير دون كلمة مرور.',
    scenarioEn: 'Direct string concatenation in SQL let an attacker bypass login with a boolean payload.',
    pointsAr: [
      'Prepared Statements تفصل بنية الاستعلام عن بيانات المستخدم وتمنع SQLi.',
      'استخدام textContent أو HTML Escaping يمنع تشغيل سكربتات XSS.',
      'ترويسة CSP وعلم HttpOnly يحميان الكوكيز في المتصفح.'
    ],
    pointsEn: [
      'Prepared Statements separate SQL syntax from user input.',
      'Escaping output and textContent stop stored/reflected XSS.',
      'CSP headers and HttpOnly cookies limit browser impact.'
    ],
    snippet: "Unsafe: \"SELECT * FROM users WHERE user='\" + input + \"'\"\nSafe:   db.prepare('SELECT * FROM users WHERE user = ?')",
    interactiveType: 'sqlxss',
    practiceCmd: 'curl -I https://example.com'
  },
  7: {
    sector: 'web',
    tag: 'التشفير والتجزئة',
    scenarioAr: 'خزّن موقع قديم كلمات المرور بـ Base64 ظنًا أنه تشفير؛ وبمجرد تسرب القاعدة تم فك كل الكلمات في لحظات.',
    scenarioEn: 'A legacy app encoded passwords with Base64 instead of hashing, exposing all accounts upon leak.',
    pointsAr: [
      'Base64 هو ترميز (Encoding) لنقل البيانات وليس تشفيرًا أمنيًا.',
      'SHA-256 دالة تجزئة أحادية الاتجاه للتحقق من سلامة الملفات والأدلة.',
      'لحفظ كلمات المرور يُستخدم bcrypt أو Argon2 مع Salt عشوائي.'
    ],
    pointsEn: [
      'Base64 is reversible encoding, never encryption.',
      'SHA-256 produces a one-way integrity fingerprint.',
      'Use salted Argon2 or bcrypt for password storage.'
    ],
    snippet: '$ echo "Q1lCRVJ7QkFTRTY0fQ==" | base64 -d\nCYBER{BASE64}\n$ sha256sum evidence.bin',
    interactiveType: 'hash',
    practiceCmd: 'sha256sum /var/log/auth.log'
  },
  8: {
    sector: 'dfir',
    tag: 'تحليل البرمجيات الخبيثة',
    scenarioAr: 'وصل ملف مرفق مريب عبر البريد؛ فتحه على جهاز العمل يهدد الشبكة، بينما فحصه في Sandbox يكشف سلوكه بأمان.',
    scenarioEn: 'Opening a suspicious attachment on a host risks infection; inspecting it inside a sandbox keeps systems safe.',
    pointsAr: [
      'التحليل الثابت يفحص بصمة SHA-256 والنصوص داخل الملف دون تشغيله.',
      'التحليل الديناميكي يراقب الملف داخل بيئة عزل (VM أو Sandbox).',
      'استخراج مؤشرات الاختراق (IOCs) يساعد على رصد التهديد في باقي الأجهزة.'
    ],
    pointsEn: [
      'Static analysis inspects hashes and strings without running the binary.',
      'Dynamic analysis observes behavior safely inside an isolated VM.',
      'IOCs such as hashes and C2 domains feed defensive detection.'
    ],
    snippet: '$ sha256sum suspicious.bin\n$ strings suspicious.bin | grep http',
    interactiveType: 'logs',
    practiceCmd: 'sha256sum /var/log/scan.txt'
  },
  9: {
    sector: 'dfir',
    tag: 'التحقيق الجنائي الرقمي',
    scenarioAr: 'أثناء التحقيق في اختراق خادم، نسخ المحقق القرص أولًا وحفظ بصمته حتى لا تتغير التواريخ الأصلية أثناء الفحص.',
    scenarioEn: 'During an incident, the responder imaged the disk and verified hashes before analyzing artifacts.',
    pointsAr: [
      'العمل دائمًا على نسخة جنائية مطابقة (Forensic Image) وليس الأصل.',
      'سلسلة حفظ الأدلة (Chain of Custody) توثق كل من تعامل مع الدليل.',
      'تطابق SHA-256 قبل وبعد النسخ يثبت سلامة الدليل بنسبة 100%.'
    ],
    pointsEn: [
      'Always analyze a forensic copy rather than live original media.',
      'Chain of Custody tracks every handler of digital evidence.',
      'Matching SHA-256 hashes proves zero evidence tampering.'
    ],
    snippet: 'Evidence SHA-256: 9f86d081884c7d659a2feaa0c55ad015...\nTimeline: 10:02 Auth Fail -> 10:04 Lateral Shell',
    interactiveType: 'hash',
    practiceCmd: 'cat /var/log/auth.log'
  },
  10: {
    sector: 'dfir',
    tag: 'الأُطر والمعايير',
    scenarioAr: 'ربط فريق الأمن تنبيهات السيرفر بتكتيكات MITRE ATT&CK فاكتشف ثغرة في مراقبة مرحلة الحركة الجانبية.',
    scenarioEn: 'Mapping alerts to MITRE ATT&CK revealed a blind spot in detecting Lateral Movement.',
    pointsAr: [
      'إطار MITRE ATT&CK يصنّف أساليب المهاجمين الواقعية (TTPs).',
      'وظائف NIST CSF الخمس: التحديد، الحماية، الكشف، الاستجابة، التعافي.',
      'توحيد التسميات بين فرق الأمن يسرّع سد فجوات الرصد.'
    ],
    pointsEn: [
      'MITRE ATT&CK catalogs adversary tactics and techniques (TTPs).',
      'NIST CSF: Identify, Protect, Detect, Respond, Recover.',
      'Shared taxonomy reveals coverage gaps across sensors.'
    ],
    snippet: 'Technique: T1110 (Brute Force) - Credential Access\nControl: Rate Limit + Account Lockout Alert',
    interactiveType: 'cia',
    practiceCmd: 'ss -tulnp'
  },
  11: {
    sector: 'network',
    tag: 'أمن الشبكات المتقدم',
    scenarioAr: 'تم اختراق جهاز موظف، لكن تقسيم الشبكة ومنع المنافذ غير اللازمة أوقفا المهاجم عن الوصول لقواعد البيانات.',
    scenarioEn: 'A workstation was compromised, but network segmentation blocked lateral reach to database servers.',
    pointsAr: [
      'القاعدة الذهبية لجدار الحماية: المنع الافتراضي والسماح فقط بالمنافذ الضرورية.',
      'نظام IDS يراقب وينبّه، بينما IPS يتدخل لحجب الهجوم تلقائيًا.',
      'نموذج Zero Trust يفترض عدم الثقة بأي اتصال دون تحقق مستمر.'
    ],
    pointsEn: [
      'Default Deny firewalls open only strictly required ports.',
      'IDS alerts on anomalies; IPS actively drops malicious traffic.',
      'Zero Trust verifies every identity and request continuously.'
    ],
    snippet: 'ufw default deny incoming\nufw allow 443/tcp\n# Port 3306 bound to 127.0.0.1 only',
    interactiveType: 'ports',
    practiceCmd: 'ss -tulnp'
  },
  12: {
    sector: 'soc',
    tag: 'عمليات الأمن SOC',
    scenarioAr: 'رصد نظام SIEM أكثر من 400 محاولة دخول فاشلة متبوعة بنجاح دخول في الفجر؛ فعزل المحلل الجلسة فورًا.',
    scenarioEn: 'SIEM correlated 400 failed SSH attempts followed by an off-hours login, triggering instant isolation.',
    pointsAr: [
      'نظام SIEM يجمع ويربط الأحداث من الجدران النارية والسيرفرات في لوحة واحدة.',
      'الفرز (Triage) يميز بين التهديد الحقيقي (True Positive) والإنذار الكاذب.',
      'عزل الجهاز المصاب هو أول خطوة احتواء دون مسح الأدلة.'
    ],
    pointsEn: [
      'SIEM correlates logs across endpoints, firewalls, and servers.',
      'Alert triage separates True Positives from False Positives.',
      'Host isolation stops spread while preserving RAM/disk artifacts.'
    ],
    snippet: 'SIEM ALERT [HIGH]: 198.51.100.44 -> 420x LOGIN_FAIL on sshd (:22)',
    interactiveType: 'logs',
    practiceCmd: 'ps aux | grep ssh'
  },
  13: {
    sector: 'soc',
    tag: 'الصيد الاستباقي والتحصين',
    scenarioAr: 'أطلق صائد التهديدات بحثًا استباقيًا عن عمليات مخفية على الخوادم فاكتشف اتصالًا دوريًا مشبوهًا قبل انطلاق أي تنبيه.',
    scenarioEn: 'Proactive threat hunting uncovered periodic beaconing before any automated rule fired.',
    pointsAr: [
      'الصيد الاستباقي (Threat Hunting) يبدأ بفرضية وجود متسلل خفي.',
      'تطبيق مبدأ أقل صلاحية (Least Privilege) يحد من الحركة الجانبية.',
      'التحصين (Hardening) يزيل الخدمات والمنافذ غير الضرورية.'
    ],
    pointsEn: [
      'Threat hunting proactively searches logs using attacker hypotheses.',
      'Least Privilege limits blast radius during lateral movement.',
      'Hardening removes unused services and insecure defaults.'
    ],
    snippet: '$ ps aux\n$ ss -tulnp',
    interactiveType: 'logs',
    practiceCmd: 'ps aux'
  },
  14: {
    sector: 'soc',
    tag: 'مشاريع وتطبيقات أمنية',
    scenarioAr: 'صُمم المشروع النهائي وفق الدفاع متعدد الطبقات؛ فعند تعطل طبقة التحقق في الواجهة تصدّى التحقق الخلفي والـ WAF للهجوم.',
    scenarioEn: 'Defense-in-Depth ensured server validation and WAF stopped the exploit even past client checks.',
    pointsAr: [
      'الدفاع متعدد الطبقات يجمع بين أمان الهوية والشبكة والتطبيق والمراقبة.',
      'حفظ الأسرار ومفاتيح API في متغيرات بيئة (.env) وليس داخل الكود المرفوع.',
      'اختبار الخطة ومراجعة السجلات بعد الترقيع يضمنان إغلاق الثغرة فعليًا.'
    ],
    pointsEn: [
      'Defense-in-Depth layers identity, network, app, and logging controls.',
      'Keep API secrets in environment variables, never in source code.',
      'Verify fixes in logs after patching.'
    ],
    snippet: 'Checklist: [OK] HTTPS/TLS  [OK] Parameterized SQL  [OK] .env Ignored',
    interactiveType: 'sqlxss',
    practiceCmd: 'curl -I https://example.com'
  },
  15: {
    sector: 'soc',
    tag: 'التحدي النهائي',
    scenarioAr: 'هجوم متكامل يبدأ برسالة تصيد ثم حقن SQL ثم حركة جانبية—أنت الآن قادر على ربط الأدلة واحتواء كل مرحلة.',
    scenarioEn: 'A full kill-chain from phishing to SQLi to lateral spread—connect the clues and contain every phase.',
    pointsAr: [
      'ربط الوعي الأمني و2FA يمنع نقطة الدخول الأولى.',
      'تأمين الكود وتقسيم الشبكة يوقفان التوسع الداخلي.',
      'الممارسة المستمرة وبناء المشاريع هما طريق التطور المهني.'
    ],
    pointsEn: [
      'Security awareness + MFA blocks initial credential theft.',
      'Secure coding + segmentation halt internal propagation.',
      'Continuous hands-on practice builds real defensive mastery.'
    ],
    snippet: 'Status: 15/15 Units Completed | Ready for Final Exam',
    interactiveType: 'chmod',
    practiceCmd: 'nmap lab.internal'
  }
};