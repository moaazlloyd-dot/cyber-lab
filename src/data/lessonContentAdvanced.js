const UNIT_RICH_TEMPLATES = {
  7: {
    tag: 'التشفير وبصمات الأمان',
    interactiveType: 'hash',
    hook: 'ليه تغيير حرف واحد بس جوه ملف حجمه 1 جيجا بيغيّر بصمة SHA-256 بالكامل؟ وإيه الفرق بين التشفير والترميز؟',
    story: 'شركة خزّنت كلمات مرور عملائها بـ Base64 ظنًا أنه تشفير! في 3 دقائق من تسرب القاعدة، فكّ المهاجم كل الكلمات. التشفير الصح بيفرق بين: Encoding (نقل)، Hashing (بصمة أحادية)، وEncryption (حماية بمفتاح).',
    analogyTitle: 'تشبيه البصمة vs الخزنة!',
    analogyText: 'التجزئة (SHA-256) زي بصمة صباعك: نقدر نتأكد بيها من هويتك، بس مستحيل نرسم وشك من البصمة! أما التشفير (AES/TLS) فزي خزنة ليها مفتاح يقفلها ويفتحها.',
    concepts: [
      { code: 'Base64 ≠ Crypto', title: '1) الترميز ليس تشفيرًا', accent: '#ffb800', explain: 'Base64 يحوّل البيانات لصيغة نصية آمنة للنقل، وأي شخص يقدر يرجعه لأصله.', example: 'Q1lCRVJ7fQ== تُفك فورًا بدون مفتاح.', defense: 'لا تستخدم Base64 أبدًا لحماية أسرار أو كلمات مرور.' },
      { code: 'SHA-256 + Salt', title: '2) البصمة الرقمية والـ Salt', accent: '#10e88a', explain: 'دالة تجزئة أحادية الاتجاه تثبت سلامة الملفات وتُستخدم مع Salt/Argon2 لحفظ كلمات السر.', example: 'تغيير حرف واحد يبدل كل رموز البصمة.', defense: 'استخدم Argon2 أو bcrypt لكلمات المرور، وSHA-256 لفحص الملفات.' }
    ],
    mistakes: [{ wrong: 'تخزين كلمات المرور بـ MD5 أو Base64 بدون Salt.', right: 'استخدم خوارزميات بطيئة ومملّحة مثل Argon2id أو bcrypt.' }],
    cmd: 'sha256sum /var/log/auth.log',
    quizQ: 'أي مما يلي يصف الفرق الصحيح بين Base64 و SHA-256؟',
    quizOpts: ['Base64 قابل للعكس بدون مفتاح، أما SHA-256 فبصمة أحادية الاتجاه', 'كلاهما تشفير بمفتاح سري', 'SHA-256 يضغط الصور'],
    quizExplain: 'ممتاز! Base64 مجرد ترميز لنقل النصوص، بينما SHA-256 بصمة رياضية لا تُعكس.'
  },
  8: {
    tag: 'تحليل البرمجيات الخبيثة',
    interactiveType: 'killchain',
    hook: 'لو وصلك ملف مريب وعاوز تعرف بيعمل إيه من غير ما تدمر جهازك.. تفحصه إزاي؟',
    story: 'المحلل المبتدئ لو داس مرتين على الملف المشبوه على سطح المكتب هيصيب الشبكة كلها! المحترف بيفحص الملف مقفولًا أولًا (Static)، وبعدها بيراقب سلوكه جوه بيئة عزل معزولة (Sandbox).',
    analogyTitle: 'تشبيه المعمل الطبي المعزول!',
    analogyText: 'عالم الفيروسات ما بيشمّش العينة بإيده، ده بيفحصها تحت الميكروسكوب وهي متغلفة (Static) ثم يختبرها جوه غرفة زجاجية محكمة الإغلاق (Sandbox).',
    concepts: [
      { code: 'Static Analysis', title: '1) الفحص الثابت بدون تشغيل', accent: '#00f0ff', explain: 'استخراج البصمة SHA-256 والـ strings والـ Entropy والترويسات بدون تشغيل الملف.', example: 'أمر strings يكشف روابط C2 مخفية داخل الملف.', defense: 'ابدأ دائمًا بالفحص الثابت قبل لمس أي ملف.' },
      { code: 'Dynamic / YARA', title: '2) التحليل الديناميكي وقواعد YARA', accent: '#a855f7', explain: 'رصد العمليات والملفات التي ينشئها البرنامج داخل VM معزولة وكتابة بصمة YARA لاصطياده.', example: 'رصد مفتاح Registry Run أو Stratum mining pool.', defense: 'حوّل كل مؤشر اختراق (IOC) إلى قاعدة رصد فورية.' }
    ],
    mistakes: [{ wrong: 'اختبار ملف مجهول على جهاز العمل المتصل بالإنترنت.', right: 'افحص دائمًا داخل بيئة عزل مفصولة عن الشبكة الحقيقية.' }],
    cmd: 'strings suspicious.bin',
    quizQ: 'ما الفائدة الأساسية من أداة strings في التحليل الثابت لملف مجهول؟',
    quizOpts: ['استخراج النصوص والروابط المقروءة داخل الملف دون تشغيله', 'تسريع تشغيل الفيروس', 'تنظيف الذاكرة'],
    quizExplain: 'صحيح! strings تكشف عناوين C2 ومسارات الملفات المخفية بأمان.'
  },
  9: {
    tag: 'التحقيق الجنائي الرقمي',
    interactiveType: 'hash',
    hook: 'ليه أول قاعدة عند المحقق الجنائي هي: "لا تلمس القرص الأصلي أبدًا"؟',
    story: 'أي نقرة واحدة على القرص الأصلي بتغير تواريخ الوصول (Timestamps) وقد تبطل الدليل قانونيًا! المحقق ياخد صورة طبق الأصل ويطابق بصمتها قبل التحقيق.',
    analogyTitle: 'تشبيه مسرح الجريمة والقفازات!',
    analogyText: 'المحقق في مسرح الجريمة يلبس قفازات ويوثق كل أداة قبل لمسها (Chain of Custody)، وفي الرقميات بصمة SHA-256 هي الختم الشمعي للدليل.',
    concepts: [
      { code: 'Chain of Custody', title: '1) سلسلة حفظ الأدلة الرقمية', accent: '#ec4899', explain: 'توثيق كل من تعامل مع الدليل ومتى وكيف، وإثبات سلامته عبر Hash.', example: 'مطابقة SHA-256 قبل النسخ وبعده بنسبة 100%.', defense: 'اعمل دائمًا على نسخة Read-Only وليس الأصل.' },
      { code: 'Timeline', title: '2) بناء الخط الزمني للحادث', accent: '#00f0ff', explain: 'ربط سجلات الدخول وتعديلات الملفات والاتصالات زمنيًا لمعرفة كيف بدأ الاختراق.', example: '01:42 دخول مشبوه ← 01:45 ضغط الملف ← 01:46 تهريب.', defense: 'مزامنة الوقت NTP عبر كل السيرفرات تضمن خطًا زمنيًا دقيقًا.' }
    ],
    mistakes: [{ wrong: 'إطفاء السيرفر فورًا عند اختراق نشط ومسح محتوى RAM.', right: 'احفظ الأدلة المتطايرة من الذاكرة (RAM) واعزل الشبكة أولًا.' }],
    cmd: 'cat /var/log/auth.log',
    quizQ: 'ماذا يثبت تطابق قيمة SHA-256 للنسخة الجنائية مع القرص الأصلي؟',
    quizOpts: ['أن النسخة مطابقة بنسبة 100% ولم يحدث أي تغيير أو عبث بالدليل', 'أن القرص فارغ', 'أن الشبكة سريعة'],
    quizExplain: 'ممتاز! تطابق البصمة يضمن سلامة الدليل وموثوقيته.'
  },
  10: {
    tag: 'أُطر العمل MITRE & NIST',
    interactiveType: 'killchain',
    hook: 'إزاي فرق الأمن في العالم كله بتتكلم نفس اللغة لما تصف أي هجوم؟',
    story: 'بدل الوصف العشوائي، إطار MITRE ATT&CK بيصنّف كل حركة للمهاجم برمز واضح (مثل T1110 للتخمين، وT1041 للتهريب) وإطار NIST بيرسم خطة الدفاع الكاملة.',
    analogyTitle: 'تشبيه الخريطة الموحدة للطيارين!',
    analogyText: 'كل طيار في العالم بيتكلم بنفس الأكواد الدولية عشان مفيش سوء فهم؛ MITRE ATT&CK وNIST هما لغة التفاهم الموحدة لفرق الدفاع السيبراني.',
    concepts: [
      { code: 'MITRE ATT&CK', title: '1) خريطة تكتيكات المهاجمين (TTPs)', accent: '#06b6d4', explain: 'ترتيب مراحل الهجوم من الدخول الأولي حتى التسريب مع أكواد تقنية دقيقة.', example: 'T1566 (تصيد) ← T1059 (تنفيذ أوامر).', defense: 'ابحث عن الفجوات في مراقبتك مقابل كل صف في المصفوفة.' },
      { code: 'NIST CSF', title: '2) وظائف NIST الخمس', accent: '#10e88a', explain: 'التحديد (Identify)، الحماية (Protect)، الكشف (Detect)، الاستجابة (Respond)، والتعافي (Recover).', example: 'وجود نسخ احتياطية نظيفة يدعم مرحلة التعافي Recover.', defense: 'وزّع ميزانية وجهد الأمان على الوظائف الخمس بتوازن.' }
    ],
    mistakes: [{ wrong: 'التركيز على الوقاية فقط وإهمال الكشف والاستجابة.', right: 'الاستعداد السريع للكشف والاحتواء يقلل الخسائر بنسبة ضخمة.' }],
    cmd: 'ss -tulnp',
    quizQ: 'أي إطار يُستخدم لتصنيف تكتيكات وتقنيات المهاجمين برموز موحدة مثل T1110؟',
    quizOpts: ['MITRE ATT&CK', 'Base64', 'CSS Grid'],
    quizExplain: 'صحيح! إطار MITRE ATT&CK يصنّف سلوكيات وتقنيات المهاجمين بدقة.'
  },
  11: {
    tag: 'أمن الشبكات و Zero Trust',
    interactiveType: 'ports',
    hook: 'لو مخترق دخل جهاز موظف واحد في الشركة.. إزاي تمنعه يقفز لقاعدة بيانات العملاء؟',
    story: 'الشبكات القديمة كانت مفتوحة من جوه (Flat Network) زي بيت من غير أبواب داخلية! أما الشبكة الحديثة بتستخدم تقسيم الشبكة (Segmentation) ونموذج انعدام الثقة (Zero Trust).',
    analogyTitle: 'تشبيه الغواصة ذات الغرف المعزولة!',
    analogyText: 'لو اتخرمت غرفة واحدة في الغواصة، الأبواب الحديدية المحكمة بتقفلها عشان باقي الغواصة ما تغرقش! ده بالظبط تقسيم الشبكة وعزل DMZ عن DB_ZONE.',
    concepts: [
      { code: 'Segmentation', title: '1) عزل المناطق (LAN / DMZ / DB)', accent: '#f97316', explain: 'فصل خادم الويب العام في DMZ عن قاعدة البيانات الداخلية وحواسيب الموظفين.', example: 'منع حواسيب LAN من الاتصال المباشر بمنفذ 5432.', defense: 'قواعد ACL صارمة بين كل منطقة وأخرى.' },
      { code: 'IDS vs IPS & Zero Trust', title: '2) الرصد والمنع وانعدام الثقة', accent: '#10e88a', explain: 'IDS ينبّه، IPS يحجب الهجوم تلقائيًا، وZero Trust يتحقق من كل طلب باستمرار.', example: 'عدم الوثوق بجهاز لمجرد وجوده داخل الشبكة المحلية.', defense: 'تحقق دائم + أقل صلاحية في كل خطوة.' }
    ],
    mistakes: [{ wrong: 'الاعتماد على جدار ناري خارجي فقط وترك الشبكة الداخلية مفتوحة.', right: 'قسم الشبكة داخليًا وامنع الحركة الجانبية بقواعد Firewall ACL.' }],
    cmd: 'ss -tulnp',
    quizQ: 'ما الفائدة الأولى من تقسيم الشبكة وعزل DB_ZONE عن حواسيب الموظفين؟',
    quizOpts: ['منع الحركة الجانبية وحصر الاختراق في منطقة صغيرة', 'زيادة حرارة الراوتر', 'إلغاء التشفير'],
    quizExplain: 'ممتاز! العزل الشبكي يوقف توسع المهاجم نحو الخوادم الحساسة.'
  },
  12: {
    tag: 'عمليات الأمن SOC & SIEM',
    interactiveType: 'killchain',
    hook: 'وسط 10,000 تنبيه في اليوم.. إزاي محلل الـ SOC بيمسك الاختراق الحقيقي في دقائق؟',
    story: 'محلل الـ SOC يربط التنبيهات في نظام SIEM، يفرق بين الإنذار الكاذب (False Positive) والتهديد الحقيقي (True Positive)، ثم يعزل الجهاز فورًا قبل انتشار الضرر.',
    analogyTitle: 'تشبيه غرفة مراقبة الطوارئ في المطار!',
    analogyText: 'الشاشة بتعرض آلاف الرحلات والحساسات؛ شطارة المراقب إنه يفرز الإنذار العابر عن الخطر الفعلي ويوجّه فريق التدخل للمدرج الصح فورًا.',
    concepts: [
      { code: 'SIEM Correlation', title: '1) ربط الأحداث في SIEM', accent: '#8b5cf6', explain: 'تجميع سجلات الجدران النارية والمصادقة والأجهزة في خط زمني واحد لاكتشاف الأنماط المركبة.', example: '400 محاولة دخول فاشلة + دخول ناجح فجرًا = تنبيه حرج!', defense: 'ضبط قواعد ارتباط ذكية تقلل الإجهاد من الإنذارات الكاذبة.' },
      { code: 'Alert Triage', title: '2) الفرز والاحتواء الأولي', accent: '#00f0ff', explain: 'التحقق من الحزم والسجلات وتطبيق عزل EDR دون مسح أدلة الـ RAM.', example: 'تصفية حزم Wireshark ورصد اتصال غريب على المنفذ 4444.', defense: 'حفظ الذاكرة وعزل الشبكة وإبطال الجلسات.' }
    ],
    mistakes: [{ wrong: 'إغلاق التنبيهات بدون فحص بسبب كثرتها (Alert Fatigue).', right: 'تحسين قواعد الفلترة والتحقق من كل تنبيه عالي الخطورة.' }],
    cmd: 'ps aux | grep ssh',
    quizQ: 'ما الفرق بين True Positive و False Positive في شاشات SOC؟',
    quizOpts: ['True Positive هجوم حقيقي تم رصده، وFalse Positive تنبيه خاطئ لنشاط سليم', 'كلاهما اختراق ناجح', 'لا يوجد فرق'],
    quizExplain: 'صحيح! التمييز الدقيق بينهما أساس عمل محلل SOC.'
  },
  13: {
    tag: 'الصيد الاستباقي والتحصين',
    interactiveType: 'killchain',
    hook: 'إزاي تصطاد متسلل ذكي استخبى جوه الشبكة من غير ما يطلق ولا إنذار؟',
    story: 'التهديدات المتقدمة (APT) ممكن تقعد شهور مختبئة بصمت! هنا بييجي دور صائد التهديدات (Threat Hunter) اللي يبدأ بفرضية ويدور في العمليات والمنافذ قبل ما تحصل كارثة.',
    analogyTitle: 'تشبيه البحث الاستباقي بدل انتظار الإنذار!',
    analogyText: 'مش بنستنى حرامي يكسر الزجاج عشان يرن الإنذار؛ إحنا بنلف بدوريات تفتيش دورية على الأبواب والأقفال والعمليات الغريبة.',
    concepts: [
      { code: 'Threat Hunting', title: '1) الصيد الاستباقي للتهديدات', accent: '#ef4444', explain: 'البحث المبني على فرضيات عن آثار لم تلتقطها القواعد الآلية بعد.', example: 'البحث عن اتصالات دورية (Beaconing) أو مهام Cron غريبة.', defense: 'فحص العمليات النشطة والشبكة دوريًا.' },
      { code: 'Hardening & Least Priv', title: '2) التحصين وأقل صلاحية', accent: '#10e88a', explain: 'إزالة الخدمات المنسية وتقليل صلاحيات المستخدمين لمنع استغلال حساب واحد ضد الكل.', example: 'سحب صلاحيات Local Admin من الموظفين العاديين.', defense: 'مراجعة الصلاحيات وتقليص سطح الهجوم باستمرار.' }
    ],
    mistakes: [{ wrong: 'إعطاء كل الموظفين والمطورين صلاحية Admin دائمة.', right: 'طبّق مبدأ أقل صلاحية (Least Privilege) والصلاحيات المؤقتة.' }],
    cmd: 'ps aux',
    quizQ: 'ما المقصود بمبدأ أقل صلاحية (Least Privilege)؟',
    quizOpts: ['إعطاء كل حساب الحد الأدنى من الصلاحيات اللازمة لعمله فقط', 'إعطاء الجميع صلاحية المدير', 'حذف الحسابات'],
    quizExplain: 'ممتاز! تقليل الصلاحيات يحدّ جدًا من أثر أي اختراق.'
  },
  14: {
    tag: 'الدفاع متعدد الطبقات والمشاريع',
    interactiveType: 'sqlxss',
    hook: 'ليه خط دفاع واحد — مهما كان قوي — عمره ما يكفي لحماية تطبيق حقيقي؟',
    story: 'لو طبقة الحماية في المتصفح اتكسرت، لازم يلاقي المهاجم طبقة تحقق في الخادم، ووراها Prepared Statements، ووراها ترويسات HTTP محصنة، ووراها مراقبة SIEM!',
    analogyTitle: 'تشبيه قلعة بـ 5 أسوار متتابعة!',
    analogyText: 'الدفاع متعدد الطبقات (Defense-in-Depth) يعني حتى لو المهاجم نجح يعدّي سور واحد، هيلاقي 4 أسوار تانية وأبراج مراقبة تمنعه من الوصول للخزنة.',
    concepts: [
      { code: 'Defense in Depth', title: '1) التكامل بين الطبقات', accent: '#2dd4bf', explain: 'حماية الهوية (MFA) + الشبكة (Firewall) + الكود (Prepared/Escaping) + الترويسات (CSP/HSTS).', example: 'تفعيل HttpOnly يحمي الكوكي حتى لو ظهر خلل XSS.', defense: 'اختبار كل طبقة بشكل مستقل.' },
      { code: 'Secrets Management', title: '2) إدارة الأسرار قبل النشر', accent: '#00f0ff', explain: 'إبعاد مفاتيح API وكلمات السر عن مستودعات Git ووضعها في متغيرات البيئة.', example: 'استخدام process.env وإضافة .env إلى .gitignore.', defense: 'فحص الأسرار آليًا قبل كل رفع كود.' }
    ],
    mistakes: [{ wrong: 'ترك مفتاح API داخل ملف مرفوع على GitHub ثم حذفه في commit تالٍ.', right: 'تاريخ Git يحفظ النسخ القديمة؛ دوّر المفتاح وألغِ القديم فورًا.' }],
    cmd: 'curl -I https://example.com',
    quizQ: 'لماذا نعتمد على الدفاع متعدد الطبقات (Defense-in-Depth)؟',
    quizOpts: ['حتى لا يؤدي فشل طبقة حماية واحدة إلى اختراق النظام بالكامل', 'لإبطاء الموقع', 'لإلغاء HTTPS'],
    quizExplain: 'صحيح! تعدد الطبقات يضمن استمرار الحماية عند تعطل أي طبقة.'
  },
  15: {
    tag: 'التحدي النهائي الشامل',
    interactiveType: 'killchain',
    hook: 'المشهد الأخير: هجوم متكامل يبدأ برسالة تصيد ثم حقن ويب ثم حركة جانبية — هل أنت جاهز لقيادة الدفاع؟',
    story: 'في التحدي الختامي بتجمع كل مهاراتك من الوحدة 0 للوحدة 15: بتكشف التصيد، تفهم ثغرة الكود، تقرأ السجلات، تحسب البصمات، وتقود احتواءً متكاملًا!',
    analogyTitle: 'أنت الآن مهندس منظومة الدفاع الكاملة!',
    analogyText: 'زي قائد الأوركسترا اللي بيربط الشبكات، والبرمجة، والتشفير، وعمليات الـ SOC في سيمفونية دفاع متناسقة.',
    concepts: [
      { code: 'Full Kill-Chain Defense', title: '1) إغلاق السلسلة من البداية للنهاية', accent: '#fbbf24', explain: 'الوعي و2FA يغلقان الدخول الأولي، الكود الآمن يغلق الثغرات، وتقسيم الشبكة يوقف التوسع.', example: 'ربط الأدلة الجنائية بمؤشرات SIEM.', defense: 'اختبار دوري + خطة استجابة موثقة.' },
      { code: 'Continuous Mastery', title: '2) التعلّم والتطبيق المستمر', accent: '#10e88a', explain: 'الأمن السيبراني يتجدد يوميًا بالممارسة في المعامل الآمنة ومراجعة الثغرات الحديثة.', example: 'المشاركة في التحديات وبناء مشاريع دفاعية.', defense: 'التزام دائم بالأخلاقيات المهنية والقانون.' }
    ],
    mistakes: [{ wrong: 'الاعتماد على شهادة أو دورة واحدة والتوقف عن التطبيق.', right: 'الخبرة الحقيقية تُبنى بالتحليل العملي المستمر وحل القضايا.' }],
    cmd: 'nmap -sV lab.internal',
    quizQ: 'ما الترتيب الاحترافي الصحيح لاحتواء هجوم مركب (تصيد + تسريب + حركة جانبية)؟',
    quizOpts: ['عزل المصاب وإبطال الجلسات + التحقق من الأدلة بـ SHA-256 + ترقيع الثغرة وتطبيق 2FA وتقسيم الشبكة', 'إطفاء الأجهزة وحذف السجلات', 'تجاهل التنبيه'],
    quizExplain: 'ممتاز! هذا هو التصرف المتكامل لمهندس الأمن السيبراني المحترف.'
  }
};

export function getAdvancedLessonContent(lessonId, lang = 'ar') {
  const m = String(lessonId || '').match(/^u(\d+)-l(\d+)$/);
  if (!m) return null;
  const uNum = Number(m[1]);
  const lNum = Number(m[2]);
  const tpl = UNIT_RICH_TEMPLATES[uNum];
  if (!tpl) return null;

  if (lang === 'en') {
    return {
      unitNum: uNum,
      lessonNum: lNum,
      tag: `Unit ${uNum} · Lesson ${lNum}`,
      interactiveType: tpl.interactiveType,
      intro: {
        hook: `Unit ${uNum} Interactive Briefing — Lesson ${lNum}`,
        story: 'Follow the animated security flow, test your prediction first, and connect defensive concepts with hands-on simulations.',
        objectives: [
          `Master core concepts of Unit ${uNum} (Lesson ${lNum}).`,
          'Predict and visualize attacks & defenses in real time.',
          'Practice safely in the interactive lab and verify knowledge.'
        ]
      },
      theory: {
        analogyTitle: 'Practical Security Analogy',
        analogyText: 'Think of defense in layers: even if one layer is tested, strong architecture, monitoring, and least privilege keep core assets safe.',
        concepts: tpl.concepts.map((c) => ({ ...c, explain: c.explain, example: c.example, defense: c.defense })),
        mistakes: tpl.mistakes,
        snippetTitle: 'Quick Verification Command',
        snippet: tpl.cmd
      },
      visualizeIntro: 'Interact with the live simulation below to watch this concept in action:',
      practice: {
        intro: 'Apply this concept right inside the browser sandbox:',
        steps: [
          'Run the verification command inside Terminal Lab.',
          'Explore the related tool in Security Tools or Practice Lab.'
        ],
        cmd: tpl.cmd,
        cmdExplain: 'Safe command to observe this mechanism inside our isolated range.'
      },
      lessonQuiz: [{ q: tpl.quizQ, options: tpl.quizOpts, correct: 0, explain: tpl.quizExplain }],
      summary: {
        takeaways: tpl.concepts.map((c) => c.defense),
        examTip: tpl.quizExplain
      }
    };
  }

  return {
    unitNum: uNum,
    lessonNum: lNum,
    tag: `${tpl.tag} · الدرس ${lNum}`,
    interactiveType: tpl.interactiveType,
    intro: {
      hook: tpl.hook,
      story: tpl.story,
      objectives: [
        `فهم المفهوم العملي الأساسي للوحدة ${uNum} (الدرس ${lNum}).`,
        'تجربة المحاكي التفاعلي ورؤية أثر الهجوم مقابل الدفاع.',
        'التحقق من فهمك عبر تحدي التوقّع والاختبار السريع.'
      ]
    },
    theory: {
      analogyTitle: tpl.analogyTitle,
      analogyText: tpl.analogyText,
      concepts: tpl.concepts,
      mistakes: tpl.mistakes,
      snippetTitle: 'نموذج عملي سريع',
      snippet: tpl.cmd
    },
    visualizeIntro: 'حرّك الأزرار في المحاكي التفاعلي التالي وشاهد الفكرة قدام عينك:',
    practice: {
      intro: 'طبّق ما تعلمته عمليًا داخل معملنا الآمن في ثوانٍ:',
      steps: [
        'افتح محاكي الطرفية أو الميدان التطبيقي وجرّب الأمر التالي.',
        'راجع التفسير وقارن بين الوضع المصاب والوضع المحصّن.'
      ],
      cmd: tpl.cmd,
      cmdExplain: 'أمر عملي آمن داخل بيئة التدريب المعزولة.'
    },
    lessonQuiz: [
      {
        q: tpl.quizQ,
        options: tpl.quizOpts,
        correct: 0,
        explain: tpl.quizExplain
      }
    ],
    summary: {
      takeaways: [
        ...tpl.concepts.map((c) => c.defense),
        'التطبيق العملي يثبّت الفهم أسرع من الحفظ النظري.'
      ],
      examTip: tpl.quizExplain
    }
  };
}