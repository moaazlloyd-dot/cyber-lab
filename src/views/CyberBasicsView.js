import { el, svgEl, clearElement } from '../core/dom.js';
import { createIcon, refreshIcons } from '../core/icons.js';
import { getLabsState, updateLabsState, recordLearningAction } from '../core/dataStore.js';
import { setActiveJourneyUnit, setPendingFocusUnit } from '../core/mockBlueprint.js';
import { createBrandLogoSvg } from '../components/BrandLogo.js';

const VIDEOS_CATALOG = [
  {
    id: 'main',
    code: 'INTRO',
    isMain: true,
    category: 'basics',
    durationSec: 52,
    durationLabel: '00:52',
    accent: '#22d3ee',
    visualKind: 'intro',
    relatedUnit: 0,
    ar: {
      title: 'داخل العالم السيبراني (INSIDE THE CYBER WORLD)',
      catLabel: 'الفيديو الرئيسي',
      desc: 'مقدمة شاملة تعرفك في أقل من دقيقة ما هو الهاكر، ما هو الهجوم السيبراني، وكيف يحمينا الأمن السيبراني في CYBER LAB.',
      takeaway: 'الأمن السيبراني علم حماية الأجهزة والشبكات والبيانات، وفي CYBER LAB ستتعلّم وتجرّب وتكتشف بنفسك بأمان.',
      relatedLabel: 'ابدأ من الوحدة 0 (التأسيس)'
    },
    en: {
      title: 'INSIDE THE CYBER WORLD',
      catLabel: 'Main Introduction',
      desc: 'A 52-second introduction explaining what a hacker is, what cyberattacks are, and how cybersecurity defends systems.',
      takeaway: 'Cybersecurity protects devices, networks, and data—practice everything safely inside CYBER LAB.',
      relatedLabel: 'Start Unit 0 (Foundation)'
    },
    scenes: [
      { start: 0, end: 12, titleAr: '1. من هو الهاكر؟', titleEn: '1. What is a Hacker?', arSub: 'سمعت قبل كده عن الهاكر؟ الهاكر هو شخص عنده مهارات تقنية لفهم واختبار الأنظمة الرقمية... لكن مش كل هاكر مجرم!', enSub: 'Ever heard of a hacker? A hacker has technical skills to understand and test digital systems—not every hacker is a criminal!' },
      { start: 12, end: 25, titleAr: '2. ما هو الهجوم؟', titleEn: '2. The Cyberattack', arSub: 'فيه أشخاص بيستغلوا الثغرات للوصول غير المصرح به للبيانات والأنظمة، وده اللي بنسميه هجوم سيبراني.', enSub: 'Some exploit vulnerabilities for unauthorized access to systems and data—that is what we call a cyberattack.' },
      { start: 25, end: 40, titleAr: '3. الأمن السيبراني', titleEn: '3. Cybersecurity', arSub: 'وهنا بييجي دور الأمن السيبراني! علم حماية الأجهزة والشبكات والبيانات من الهجمات والتهديدات الرقمية.', enSub: 'Here comes Cybersecurity: the science of protecting devices, networks, and data from digital threats.' },
      { start: 40, end: 52, titleAr: '4. ابدأ الآن', titleEn: '4. Start Now', arSub: 'دلوقتي تقدر تتعلم، وتجرب، وتحلل، وتكتشف عالم الأمن السيبراني بنفسك. أهلاً بيك في CYBER LAB.', enSub: 'Now you can learn, experiment, analyze, and explore cybersecurity hands-on. Welcome to CYBER LAB.' }
    ],
    quiz: [
      {
        qAr: 'هل كل شخص لديه مهارات "الهاكر" يُعد مجرمًا؟',
        qEn: 'Is everyone with hacking skills a criminal?',
        optionsAr: ['لا، المهارة واحدة والفرق في الإذن القانوني والغرض من الاستخدام', 'نعم، في جميع الحالات', 'فقط إذا استخدم نظام Linux'],
        optionsEn: ['No, the difference is legal authorization and intent', 'Yes, always', 'Only when using Linux'],
        correct: 0,
        explainAr: 'ممتاز! كثير من خبراء الأمان يمتلكون مهارات الاختبار ويستخدمونها بإذن رسمي لحماية الأنظمة.',
        explainEn: 'Great! Security professionals use testing skills with formal authorization to protect systems.'
      },
      {
        qAr: 'ما التعريف الصحيح للأمن السيبراني؟',
        qEn: 'What is the accurate definition of Cybersecurity?',
        optionsAr: ['حماية الأجهزة والشبكات والتطبيقات والبيانات من الوصول غير المصرح به', 'تسريع الألعاب فقط', 'تصميم شعارات المواقع'],
        optionsEn: ['Protecting devices, networks, apps, and data from unauthorized threats', 'Speeding up games only', 'Designing logos'],
        correct: 0,
        explainAr: 'صحيح! الأمن السيبراني يحمي الأنظمة والشبكات والبيانات.',
        explainEn: 'Correct! Cybersecurity safeguards systems, networks, and data.'
      }
    ]
  },
  {
    id: 'v1', code: '01', category: 'roles', durationSec: 36, durationLabel: '00:36', accent: '#10e88a', visualKind: 'hacker', relatedUnit: 0,
    ar: { title: '01 · ما هو الهاكر؟', catLabel: 'الأدوار والأخلاقيات', desc: 'تعرّف على المعنى الحقيقي لمصطلح Hacker، وكيف نميّز بين النشاط المصرح به وغير المصرح به.', takeaway: 'المهارة التقنية أداة محايدة؛ التصريح القانوني والنية السليمة هما ما يصنعان مختبر الأمن المحترف.', relatedLabel: 'اذهب للوحدة 0: مدخل الأمن السيبراني' },
    en: { title: '01 · What is a Hacker?', catLabel: 'Roles & Ethics', desc: 'Understand the true meaning of "Hacker" and how authorized testing differs from unauthorized access.', takeaway: 'Technical skill is neutral; legal authorization and ethical intent define the defender.', relatedLabel: 'Open Unit 0: Cyber Intro' },
    scenes: [
      { start: 0, end: 12, titleAr: '1. المفهوم الحقيقي', titleEn: '1. True Meaning', arSub: 'لما تسمع كلمة هاكر، أول حاجة بتيجي في بالك شخص بيخترق في الضلمة.. بس الحقيقة أوسع بكتير!', enSub: 'When you hear "hacker", you might imagine a criminal—but the real meaning is much broader.' },
      { start: 12, end: 24, titleAr: '2. فهم الأنظمة', titleEn: '2. System Depth', arSub: 'الهاكر هو شخص بيفهم إزاي الأنظمة بتشتغل من جوه عشان يكتشف نقاط ضعفها.', enSub: 'A hacker deeply understands how systems work internally to find hidden weaknesses.' },
      { start: 24, end: 36, titleAr: '3. الفارق القانوني', titleEn: '3. Legal Consent', arSub: 'لو معاه إذن مكتوب لإصلاح الخلل ده عمل مصرح به ومفيد؛ ولو بدون إذن ده اعتداء غير قانوني.', enSub: 'With written permission to fix flaws it is authorized & helpful; without permission it is illegal.' }
    ],
    quiz: [
      { qAr: 'ما الفاصل الأساسي بين الاختبار المصرح به والنشاط الإجرامي؟', qEn: 'What separates authorized security testing from illegal hacking?', optionsAr: ['وجود إذن وتفويض مكتوب من مالك النظام ونطاق محدد', 'وقت الاختبار ليلًا أو نهارًا', 'نوع المتصفح المستخدم'], optionsEn: ['Written authorization from the owner and a defined scope', 'Time of day', 'Web browser used'], correct: 0, explainAr: 'بالظبط! التفويض المكتوب والـ Scope هما الشرط الأساسي.', explainEn: 'Exactly! Written permission and defined scope are mandatory.' },
      { qAr: 'لماذا توظف الشركات خبراء يختبرون أنظمتها؟', qEn: 'Why do organizations hire security testers?', optionsAr: ['لاكتشاف الثغرات وإغلاقها قبل أن يستغلها مهاجم', 'لتعطيل خدماتهم', 'لمسح النسخ الاحتياطية'], optionsEn: ['To find and fix flaws before attackers exploit them', 'To break their own uptime', 'To erase backups'], correct: 0, explainAr: 'صحيح! اكتشاف الخلل مبكرًا يمنع الاختراقات الفعلية.', explainEn: 'Correct! Proactive discovery stops real breaches.' }
    ]
  },
  {
    id: 'v2', code: '02', category: 'basics', durationSec: 40, durationLabel: '00:40', accent: '#22d3ee', visualKind: 'cybersec', relatedUnit: 1,
    ar: { title: '02 · ما هو الأمن السيبراني؟', catLabel: 'الأساسيات', desc: 'نظرة مرئية مبسطة على حماية الأجهزة والشبكات والتطبيقات والبيانات وفق مثلث الأمان CIA.', takeaway: 'الأمن السيبراني يجمع بين السرية (منع التسريب)، السلامة (منع التعديل)، والتوافر (استمرار الخدمة).', relatedLabel: 'اذهب للوحدة 1: مثلث CIA' },
    en: { title: '02 · What is Cybersecurity?', catLabel: 'Basics', desc: 'Visual overview of protecting devices, networks, apps, and data through the CIA Triad.', takeaway: 'Cybersecurity balances Confidentiality, Integrity, and Availability across every layer.', relatedLabel: 'Open Unit 1: CIA Triad' },
    scenes: [
      { start: 0, end: 13, titleAr: '1. عالم متصل 24/7', titleEn: '1. Always Connected', arSub: 'تليفونك، حساباتك، وشبكة شغلك كلها متصلة بالإنترنت طول الوقت.. مين اللي بيحميها؟', enSub: 'Your phone, accounts, and network stay connected 24/7—how are they protected?' },
      { start: 13, end: 27, titleAr: '2. الأركان الأربعة', titleEn: '2. Four Assets', arSub: 'الأمن السيبراني بيحمي 4 أركان: الأجهزة، الشبكات، التطبيقات، والمعلومات باستخدام مثلث CIA.', enSub: 'Cybersecurity guards 4 pillars: devices, networks, apps, and data via the CIA Triad.' },
      { start: 27, end: 40, titleAr: '3. مثلث CIA', titleEn: '3. CIA Triad', arSub: 'سرية تمنع التجسس، سلامة تمنع التلاعب بالبيانات، وتوافر يخلي النظام شغال وقت ما تحتاجه.', enSub: 'Confidentiality stops leaks, Integrity stops tampering, and Availability keeps uptime strong.' }
    ],
    quiz: [
      { qAr: 'ما العناصر الثلاثة لمثلث الأمان (CIA Triad)؟', qEn: 'What are the three pillars of the CIA Triad?', optionsAr: ['السرية والسلامة والتوافر', 'الشاشة والماوس والإنترنت', 'السرعة والسعر والحجم'], optionsEn: ['Confidentiality, Integrity, Availability', 'Screen, Mouse, Wi-Fi', 'Speed, Price, Size'], correct: 0, explainAr: 'ممتاز! Confidentiality, Integrity, Availability.', explainEn: 'Right! Confidentiality, Integrity, and Availability.' },
      { qAr: 'تعديل أرقام فاتورة مالية في الخفاء يضرب أي ركن من مثلث الأمان؟', qEn: 'Secretly altering invoice numbers violates which CIA pillar?', optionsAr: ['السلامة (Integrity)', 'التوافر فقط', 'حجم الشاشة'], optionsEn: ['Integrity', 'Availability only', 'Display size'], correct: 0, explainAr: 'صحيح! التلاعب بالبيانات يضرب ركن السلامة (Integrity).', explainEn: 'Correct! Data tampering breaks Integrity.' }
    ]
  },
  {
    id: 'v3', code: '03', category: 'roles', durationSec: 40, durationLabel: '00:40', accent: '#a78bfa', visualKind: 'hats', relatedUnit: 5,
    ar: { title: '03 · القبعة البيضاء مقابل القبعة السوداء', catLabel: 'الأدوار والأخلاقيات', desc: 'المقارنة الواضحة بين المخترق الأخلاقي (White Hat) والمهاجم الخبيث (Black Hat).', takeaway: 'القبعة البيضاء تحمي الأنظمة وتبلّغ لإغلاق الثغرات؛ والقبعة السوداء تستغلها لأغراض غير مشروعة.', relatedLabel: 'اذهب للوحدة 5: الاختراق الأخلاقي' },
    en: { title: '03 · White Hat vs Black Hat', catLabel: 'Roles & Ethics', desc: 'Clear comparison between ethical White Hat testers and malicious Black Hat attackers.', takeaway: 'White Hats test with permission to harden defenses; Black Hats exploit systems without consent.', relatedLabel: 'Open Unit 5: Ethical Hacking' },
    scenes: [
      { start: 0, end: 13, titleAr: '1. الفرق الحاسم', titleEn: '1. Clear Difference', arSub: 'ليه في مجال الأمن بنسمع مصطلحات زي White Hat و Black Hat؟ الفرق بسيط وحاسم!', enSub: 'Why do we say White Hat vs Black Hat in security? The difference is crystal clear.' },
      { start: 13, end: 27, titleAr: '2. مقارنة السلوك', titleEn: '2. Behavior Compare', arSub: 'الـ White Hat خبير أخلاقي بيفحص بإذن رسمي ويقدّم تقرير إصلاح، أما Black Hat فبيخترق بدون إذن لسرقة أو تخريب.', enSub: 'White Hats inspect with permission and help patch flaws; Black Hats intrude without consent.' },
      { start: 27, end: 40, titleAr: '3. طريق الدفاع', titleEn: '3. Defense Path', arSub: 'في CYBER LAB إحنا بنبني مهارات الدفاع والاختبار الأخلاقي لحماية الناس والمؤسسات.', enSub: 'At CYBER LAB, we train defensive and ethical security specialists to protect people.' }
    ],
    quiz: [
      { qAr: 'ماذا يفعل مختبر الاختراق الأخلاقي (White Hat) عند اكتشاف ثغرة؟', qEn: 'What does a White Hat tester do after discovering a vulnerability?', optionsAr: ['يوثّقها بأمان ويبلغ الجهة المالكة لإغلاقها فورًا', 'ينشر بيانات المستخدمين', 'يطلب فدية مالية'], optionsEn: ['Documents it safely and reports it to the owner for remediation', 'Leaks user data', 'Demands ransom'], correct: 0, explainAr: 'ممتاز! الإبلاغ المسؤول والمساعدة في الترقيع هما جوهر العمل الأخلاقي.', explainEn: 'Great! Responsible reporting and remediation guidance define ethical testing.' },
      { qAr: 'ما الصفة الرئيسية لنشاط القبعة السوداء (Black Hat)؟', qEn: 'What characterizes Black Hat activity?', optionsAr: ['الوصول غير المصرح به واستغلال الثغرات للإضرار أو السرقة', 'العمل بتفويض مكتوب', 'تحديث البرامج بانتظام'], optionsEn: ['Unauthorized access to steal or damage systems', 'Working with written consent', 'Patching software'], correct: 0, explainAr: 'صحيح! العمل بدون إذن ولأغراض ضارة يميز المهاجم غير القانوني.', explainEn: 'Correct! Lack of authorization and malicious intent define Black Hat activity.' }
    ]
  },
  {
    id: 'v4', code: '04', category: 'defense', durationSec: 38, durationLabel: '00:38', accent: '#fb7185', visualKind: 'attack', relatedUnit: 1,
    ar: { title: '04 · ما هو الهجوم السيبراني؟', catLabel: 'الهجمات والحماية', desc: 'فهم المفهوم العام للهجوم السيبراني عبر محاكاة مرئية آمنة للثغرات ومحاولات الدخول غير المصرح به.', takeaway: 'الهجوم يستغل نقطة ضعف (ثغرة برمجية أو خداع بشري)؛ وتحديث الأنظمة والوعي الأمني يغلقانها.', relatedLabel: 'اذهب للوحدة 1: التهديدات والمخاطر' },
    en: { title: '04 · What is a Cyber Attack?', catLabel: 'Attacks & Defense', desc: 'Understand cyberattacks safely through visual network alerts showing unauthorized access attempts.', takeaway: 'Attacks exploit technical flaws or human deception; patching and awareness close those gaps.', relatedLabel: 'Open Unit 1: Threats & Risk' },
    scenes: [
      { start: 0, end: 13, titleAr: '1. كيف يبدأ؟', titleEn: '1. Entry Point', arSub: 'إزاي هجوم رقمي بيحصل؟ الموضوع يبدأ عادةً بوجود ثغرة غير محدّثة أو خداع مستخدم.', enSub: 'How does a cyberattack begin? Usually via an unpatched flaw or human deception.' },
      { start: 13, end: 26, titleAr: '2. أثر الهجوم', titleEn: '2. Breach Impact', arSub: 'الهجوم السيبراني هو أي محاولة متعمدة للتسلل لنظام، أو تعديل بياناته، أو تعطيله عن العمل.', enSub: 'A cyberattack is any deliberate attempt to breach, alter, or disrupt a digital system.' },
      { start: 26, end: 38, titleAr: '3. كيف نغلقه؟', titleEn: '3. Prevention', arSub: 'تحديث البرامج، مراجعة الكود، ومراقبة التنبيهات تمنع استغلال الثغرات قبل حدوث الضرر.', enSub: 'Timely updates, code reviews, and monitoring stop exploitation before harm occurs.' }
    ],
    quiz: [
      { qAr: 'ما العوامل الأكثر شيوعًا التي يبدأ منها الهجوم السيبراني؟', qEn: 'What are the most common starting points for cyberattacks?', optionsAr: ['ثغرة في برنامج غير محدّث أو خداع بشري (تصيد) أو كلمة مرور ضعيفة', 'تنظيف الشاشة', 'تفعيل المصادقة الثنائية'], optionsEn: ['Unpatched software flaws, social engineering, or weak passwords', 'Screen cleaning', 'Enabling 2FA'], correct: 0, explainAr: 'ممتاز! هذه هي المداخل الرئيسية التي تغلقها ممارسات الأمان الأساسية.', explainEn: 'Right! Basic security hygiene closes these primary entry points.' },
      { qAr: 'هل يهدف الهجوم السيبراني دائمًا لسرقة الملفات فقط؟', qEn: 'Do cyberattacks only aim to steal files?', optionsAr: ['لا، قد يستهدف تعطيل الخدمة (توافر النظام) أو تعديل البيانات', 'نعم، سرقة الصور فقط', 'يعمل بدون شبكة فقط'], optionsEn: ['No, attacks can also disrupt availability or alter data integrity', 'Yes, photos only', 'Offline only'], correct: 0, explainAr: 'صحيح! قد يستهدف الهجوم السرية أو السلامة أو التوافر.', explainEn: 'Correct! Attacks can target Confidentiality, Integrity, or Availability.' }
    ]
  },
  {
    id: 'v5', code: '05', category: 'roles', durationSec: 40, durationLabel: '00:40', accent: '#38bdf8', visualKind: 'ethical', relatedUnit: 5,
    ar: { title: '05 · ما هو الاختراق الأخلاقي؟', catLabel: 'الأدوار والأخلاقيات', desc: 'شرح مبسط لمنهجية فحص الأمان المصرح به، ولماذا يُعد الإذن المكتوب وتحديد النطاق شرطًا إلزاميًا.', takeaway: 'في الاختبار الأخلاقي: تفويض مكتوب + نطاق محدد + فحص آمن + تقرير يساعد على الإصلاح.', relatedLabel: 'اذهب للوحدة 5: المنهجية والتفويض' },
    en: { title: '05 · What is Ethical Hacking?', catLabel: 'Roles & Ethics', desc: 'Learn how authorized security testing works and why written permission & scope are strictly essential.', takeaway: 'Ethical testing requires written permission, clear scope, safe validation, and remediation reporting.', relatedLabel: 'Open Unit 5: Methodology & Scope' },
    scenes: [
      { start: 0, end: 13, titleAr: '1. الفحص المنظم', titleEn: '1. Structured Testing', arSub: 'الاختراق الأخلاقي يعني فحص أمان الأنظمة بطريقة قانونية ومنظمة عشان تقفّل الثغرات بدري.', enSub: 'Ethical hacking means testing system defenses legally and systematically to close flaws early.' },
      { start: 13, end: 27, titleAr: '2. التفويض والـ Scope', titleEn: '2. Signed Scope', arSub: 'أول قاعدة إلزامية: توقيع تفويض مكتوب وتحديد الأنظمة المسموح فحصها فقط (Scope).', enSub: 'Rule #1: Never send a single probe without written permission and a defined Scope.' },
      { start: 27, end: 40, titleAr: '3. تقرير الإصلاح', titleEn: '3. Remediation Report', arSub: 'والنتيجة النهائية هي تقرير احترافي يشرح الثغرة وخطوات إصلاحها بدون الإضرار بالبيانات.', enSub: 'The outcome is a clear report explaining impact and how developers can fix the issue safely.' }
    ],
    quiz: [
      { qAr: 'ما الشرط الذي لا يجوز بدؤه اختبار الاختراق بدونه أبدًا؟', qEn: 'Which requirement is mandatory before any ethical security test begins?', optionsAr: ['تفويض مكتوب من المالك وتحديد النطاق (Scope)', 'اختيار لون الموقع', 'نشر الثغرات على الإنترنت'], optionsEn: ['Written authorization and a defined Scope', 'Choosing website colors', 'Publicly leaking bugs'], correct: 0, explainAr: 'ممتاز! التفويض المكتوب يحمي الطرفين ويحدد حدود الفحص.', explainEn: 'Exactly! Written scope protects everyone and defines safe boundaries.' },
      { qAr: 'أين تتدرّب بأمان على مهارات الفحص والاختبار بدون أذى لأي جهة؟', qEn: 'Where should beginners safely practice security testing skills?', optionsAr: ['داخل بيئات عزل تدريبية مخصصة مثل CYBER LAB', 'على مواقع المدارس والشركات بدون إذن', 'على حسابات الآخرين'], optionsEn: ['Inside isolated training labs like CYBER LAB', 'On random company sites without permission', 'On other users’ accounts'], correct: 0, explainAr: 'صحيح! المعامل المعزولة تمنحك تجربة عملية قانونية وآمنة 100%.', explainEn: 'Correct! Isolated sandboxes provide safe, legal hands-on learning.' }
    ]
  },
  {
    id: 'v6', code: '06', category: 'defense', durationSec: 36, durationLabel: '00:36', accent: '#10e88a', visualKind: 'firewall', relatedUnit: 2,
    ar: { title: '06 · ما هو جدار الحماية (Firewall)؟', catLabel: 'الهجمات والحماية', desc: 'رسم شبكة متحرك يشرح كيف يفحص جدار الحماية حزم البيانات ويسمح بالمنافذ الضرورية ويحجب المريب.', takeaway: 'جدار الحماية يطبّق قاعدة المنع الافتراضي (Default Deny): افتح المطلوب فقط مثل 443 واقفل الباقي.', relatedLabel: 'اذهب للوحدة 2: الشبكات والمنافذ' },
    en: { title: '06 · What is a Firewall?', catLabel: 'Attacks & Defense', desc: 'Animated network diagram showing how a firewall filters traffic by ports and security rules.', takeaway: 'Firewalls enforce Default-Deny policies: allow essential ports like 443 and drop everything else.', relatedLabel: 'Open Unit 2: Networks & Ports' },
    scenes: [
      { start: 0, end: 12, titleAr: '1. طوفان الطلبات', titleEn: '1. Incoming Traffic', arSub: 'كل ثانية بتوصل للسيرفر آلاف الطلبات من الإنترنت.. إزاي يفرّق بين الزائر السليم والطلب الخطير؟', enSub: 'Thousands of packets arrive every second—how does a server allow safe traffic and block threats?' },
      { start: 12, end: 24, titleAr: '2. بوابة الفحص', titleEn: '2. Rule Gatekeeper', arSub: 'جدار الحماية (Firewall) يقف على البوابة ويفحص كل حزمة وفق قواعد محددة للمنافذ والعناوين.', enSub: 'A Firewall stands at the perimeter inspecting packets against port and IP policies.' },
      { start: 24, end: 36, titleAr: '3. السماح والحجب', titleEn: '3. Allow vs Drop', arSub: 'يسمح بالمرور للمنفذ 443 (HTTPS) للزوار، ويرفض الوصول الخارجي لمنفذ قاعدة البيانات 3306!', enSub: 'It allows HTTPS traffic on port 443 while dropping external access to database port 3306.' }
    ],
    quiz: [
      { qAr: 'ما الدور الرئيسي لجدار الحماية (Firewall) في الشبكة؟', qEn: 'What is the main role of a network Firewall?', optionsAr: ['مراقبة وتصفية حركة البيانات الواردة والصادرة وفق قواعد أمان', 'تغيير خط الكتابة في الموقع', 'تخزين كلمات المرور كنص صريح'], optionsEn: ['Filter incoming and outgoing network traffic based on rules', 'Change webpage fonts', 'Store plaintext passwords'], correct: 0, explainAr: 'ممتاز! جدار الحماية يفلتر الحزم ويمنع الاتصالات غير المصرح بها.', explainEn: 'Great! Firewalls inspect traffic and block unauthorized connections.' },
      { qAr: 'أي سياسة تُعد الأفضل عند ضبط جدار الحماية لخادم ويب؟', qEn: 'Which policy is best practice when configuring a server firewall?', optionsAr: ['منع الكل افتراضيًا والسماح فقط بالمنافذ اللازمة مثل 443', 'فتح جميع المنافذ للجميع', 'فتح منفذ قاعدة البيانات 3306 للإنترنت'], optionsEn: ['Default Deny: allow only strictly required ports such as 443', 'Open all ports to everyone', 'Expose port 3306 publicly'], correct: 0, explainAr: 'صحيح! تقليل المنافذ المفتوحة يقلل سطح الهجوم لأدنى حد.', explainEn: 'Correct! Default Deny minimizes the exposed attack surface.' }
    ]
  },
  {
    id: 'v7', code: '07', category: 'defense', durationSec: 42, durationLabel: '00:42', accent: '#fbbf24', visualKind: 'phishing', relatedUnit: 1,
    ar: { title: '07 · ما هو التصيد الإلكتروني (Phishing)؟', catLabel: 'الهجمات والحماية', desc: 'مثال لبريد وهمي آمن يوضح 3 علامات تكشف التصيد: انتحال النطاق، الاستعجال، وطلب كلمة السر.', takeaway: 'تأكّد من اسم النطاق قبل الشرطتين /، لا تثق برسائل التهديد العاجلة، وفعّل المصادقة الثنائية 2FA.', relatedLabel: 'جرّب مختبر تحليل التصيد العملي' },
    en: { title: '07 · What is Phishing?', catLabel: 'Attacks & Defense', desc: 'Inspect a fictional suspicious email to spot 3 phishing clues: spoofed domain, panic urgency, and password lure.', takeaway: 'Check the true root domain, pause on urgent threats, and always enable 2FA.', relatedLabel: 'Open Phishing Lab Tool' },
    scenes: [
      { start: 0, end: 14, titleAr: '1. رسالة الاستعجال', titleEn: '1. Urgent Lure', arSub: 'وصلتك رسالة بتقول: "سيتم إغلاق حسابك في بنك النور خلال ساعتين!" — استنى وفكّر قبل ما تضغط!', enSub: 'You get an urgent alert: "Your NoorBank account closes in 2 hours!" Stop and inspect first!' },
      { start: 14, end: 28, titleAr: '2. كشف النطاق المزيف', titleEn: '2. Lookalike Check', arSub: 'بص على عنوان المُرسل: noorbank-verify-sec.example بدل النطاق الرسمي، والرابط بيستخدم n00rpay بأصفار!', enSub: 'Check the sender: noorbank-verify-sec.example instead of the real host, and n00rpay with zeros!' },
      { start: 28, end: 42, titleAr: '3. خطة الحماية', titleEn: '3. 2FA Shield', arSub: 'علامات التصيد التلاتة: نطاق مزيف، تخويف واستعجال، وطلب كلمة المرور. فعّل 2FA واحمِ حسابك.', enSub: 'Three clues: lookalike domain, panic urgency, and credential requests. Enable 2FA to stay safe.' }
    ],
    quiz: [
      { qAr: 'وصلتك رسالة من n00rpay-alerts.example تطلب إدخال كلمة مرورك فورًا. ما التصرف السليم؟', qEn: 'An email from n00rpay-alerts.example demands your password urgently. What should you do?', optionsAr: ['عدم الضغط على الرابط وحذف الرسالة لأن النطاق منتحل بأصفار 00 وتطلب كلمة سر', 'كتابة كلمة السر بسرعة', 'إعادة إرسال الرسالة لزملائك'], optionsEn: ['Ignore the link and delete it—the domain uses zeros "00" and asks for credentials', 'Enter your password quickly', 'Forward it to friends'], correct: 0, explainAr: 'ممتاز! النطاق منتحل وتطلب بيانات دخول تحت ضغط الاستعجال — هذا تصيد واضح.', explainEn: 'Great! Lookalike domain + urgency + credential lure = classic phishing.' },
      { qAr: 'ما الأداة الإضافية التي تحمي حسابك حتى لو تسرّبت كلمة المرور عبر التصيد؟', qEn: 'Which extra layer protects your account even if a password leaks via phishing?', optionsAr: ['تفعيل المصادقة الثنائية (2FA / Authenticator)', 'استخدام نفس الكلمة في كل المواقع', 'إغلاق الشاشة'], optionsEn: ['Enabling 2FA (Authenticator App)', 'Reusing one password everywhere', 'Turning off the monitor'], correct: 0, explainAr: 'صحيح! المصادقة الثنائية تمنع المهاجم من الدخول بكلمة السر وحدها.', explainEn: 'Correct! 2FA blocks unauthorized sign-in even if a password leaks.' }
    ]
  }
];

function createPauseSvg() {
  return svgEl(
    'svg',
    { viewBox: '0 0 24 24', className: 'cyber-icon', 'aria-hidden': 'true' },
    svgEl('rect', { x: 6, y: 5, width: 4, height: 14, rx: 1, fill: 'currentColor' }),
    svgEl('rect', { x: 14, y: 5, width: 4, height: 14, rx: 1, fill: 'currentColor' })
  );
}

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `00:${String(s).padStart(2, '0')}`;
}

function renderVideoThumbnailSvg(video) {
  const c = video.accent || '#22d3ee';
  const kind = video.visualKind;
  let art = [];

  if (kind === 'intro') {
    art = [
      svgEl('circle', { cx: 160, cy: 84, r: 44, fill: 'rgba(34,211,238,0.1)', stroke: c, 'stroke-width': 2 }),
      svgEl('path', { d: 'M160 52 L184 62 V84 C184 100 173 111 160 116 C147 111 136 100 136 84 V62 Z', fill: 'rgba(16,232,138,0.16)', stroke: '#10e88a', 'stroke-width': 2.2 }),
      svgEl('path', { d: 'M150 84 L157 91 L171 76', fill: 'none', stroke: '#10e88a', 'stroke-width': 3, 'stroke-linecap': 'round' })
    ];
  } else if (kind === 'firewall') {
    art = [
      svgEl('rect', { x: 146, y: 34, width: 28, height: 96, rx: 6, fill: 'rgba(16,232,138,0.16)', stroke: c, 'stroke-width': 2 }),
      svgEl('line', { x1: 58, y1: 64, x2: 140, y2: 64, stroke: '#10e88a', 'stroke-width': 3, 'stroke-dasharray': '8 6' }),
      svgEl('line', { x1: 58, y1: 102, x2: 132, y2: 102, stroke: '#fb7185', 'stroke-width': 3 }),
      svgEl('circle', { cx: 134, cy: 102, r: 8, fill: '#fb7185' })
    ];
  } else if (kind === 'phishing') {
    art = [
      svgEl('rect', { x: 86, y: 44, width: 148, height: 82, rx: 10, fill: '#0b1428', stroke: c, 'stroke-width': 2 }),
      svgEl('path', { d: 'M92 50 L160 92 L228 50', fill: 'none', stroke: c, 'stroke-width': 2 }),
      svgEl('circle', { cx: 220, cy: 48, r: 14, fill: '#fb7185' }),
      svgEl('text', { x: 220, y: 53, fill: '#fff', 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle' }, '!')
    ];
  } else if (kind === 'hats') {
    art = [
      svgEl('circle', { cx: 112, cy: 84, r: 30, fill: 'rgba(16,232,138,0.16)', stroke: '#10e88a', 'stroke-width': 2 }),
      svgEl('circle', { cx: 208, cy: 84, r: 30, fill: 'rgba(251,113,133,0.16)', stroke: '#fb7185', 'stroke-width': 2 }),
      svgEl('line', { x1: 146, y1: 84, x2: 174, y2: 84, stroke: c, 'stroke-width': 2, 'stroke-dasharray': '4 4' })
    ];
  } else {
    art = [
      svgEl('rect', { x: 80, y: 42, width: 160, height: 86, rx: 10, fill: '#081226', stroke: c, 'stroke-width': 1.8 }),
      svgEl('line', { x1: 98, y1: 64, x2: 196, y2: 64, stroke: c, 'stroke-width': 3 }),
      svgEl('line', { x1: 98, y1: 82, x2: 222, y2: 82, stroke: '#10e88a', 'stroke-width': 2.5 }),
      svgEl('line', { x1: 98, y1: 100, x2: 168, y2: 100, stroke: '#a78bfa', 'stroke-width': 2.5 })
    ];
  }

  return svgEl(
    'svg',
    { viewBox: '0 0 320 170', className: 'cb-thumb-svg', 'aria-hidden': 'true' },
    svgEl('rect', { x: 0, y: 0, width: 320, height: 170, fill: '#070b14' }),
    svgEl('path', { d: 'M0 42 H320 M0 85 H320 M0 128 H320 M80 0 V170 M160 0 V170 M240 0 V170', stroke: 'rgba(56,189,248,0.07)', 'stroke-width': 1 }),
    art
  );
}

// =========================================================================
// Kinetic Stickman & Tactical Vector Video Engine (Zero Boring Cubes!)
// =========================================================================
function drawPerspectiveFloor(ctx, w, h, now, accent) {
  const hy = h * 0.45;
  const cx = w * 0.5;
  ctx.save();
  for (let i = -7; i <= 7; i++) {
    const g = ctx.createLinearGradient(cx, hy, cx + i * w * 0.15, h);
    g.addColorStop(0, 'rgba(34, 211, 238, 0)');
    g.addColorStop(1, 'rgba(34, 211, 238, 0.15)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx + i * 16, hy);
    ctx.lineTo(cx + i * w * 0.16, h);
    ctx.stroke();
  }
  const offset = (now * 0.0003) % 1;
  for (let r = 0; r < 7; r++) {
    const t = (r + offset) / 7;
    const y = hy + t * t * (h - hy);
    ctx.strokeStyle = accent || '#22d3ee';
    ctx.globalAlpha = t * t * 0.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPlayerStickman(ctx, x, baseY, sc, color, pose, now, hatColor = null) {
  const bob = Math.sin(now * 0.005) * 2.5 * sc;
  const wave = Math.sin(now * 0.012) * 6 * sc;
  const hipY = baseY - 30 * sc;
  const shY = baseY - 64 * sc + bob;
  const headY = baseY - 84 * sc + bob;

  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.18;
  ctx.beginPath();
  ctx.ellipse(x, baseY + 2 * sc, 26 * sc, 6 * sc, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.strokeStyle = color;
  ctx.lineWidth = 4.2 * sc;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Legs
  ctx.beginPath();
  ctx.moveTo(x - 13 * sc, baseY);
  ctx.lineTo(x, hipY);
  ctx.lineTo(x + 13 * sc, baseY);
  ctx.stroke();

  // Torso
  ctx.beginPath();
  ctx.moveTo(x, hipY);
  ctx.lineTo(x, shY);
  ctx.stroke();

  // Articulated Arms
  ctx.beginPath();
  if (pose === 'attack') {
    ctx.moveTo(x, shY + 4 * sc);
    ctx.lineTo(x + 18 * sc, shY + 12 * sc);
    ctx.lineTo(x + 32 * sc, shY + 2 * sc + wave);
    ctx.moveTo(x, shY + 4 * sc);
    ctx.lineTo(x - 14 * sc, shY + 18 * sc);
  } else if (pose === 'defend') {
    ctx.moveTo(x, shY + 4 * sc);
    ctx.lineTo(x - 20 * sc, shY + 12 * sc);
    ctx.lineTo(x - 32 * sc, shY - 2 * sc);
    ctx.moveTo(x, shY + 4 * sc);
    ctx.lineTo(x + 16 * sc, shY + 18 * sc);
  } else {
    ctx.moveTo(x, shY + 4 * sc);
    ctx.lineTo(x - 18 * sc, shY + 16 * sc + wave * 0.4);
    ctx.moveTo(x, shY + 4 * sc);
    ctx.lineTo(x + 18 * sc, shY + 16 * sc - wave * 0.4);
  }
  ctx.stroke();

  // Head + Glowing Visor
  ctx.fillStyle = '#070e20';
  ctx.lineWidth = 3.5 * sc;
  ctx.beginPath();
  ctx.arc(x, headY, 13 * sc, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.fillRect(x - 7 * sc, headY - 3 * sc, 14 * sc, 4 * sc);

  if (hatColor) {
    ctx.fillStyle = hatColor;
    ctx.strokeStyle = hatColor === '#f8fafc' ? '#10e88a' : '#fb7185';
    ctx.lineWidth = 1.6 * sc;
    ctx.beginPath();
    ctx.ellipse(x, headY - 12 * sc, 16 * sc, 3.6 * sc, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(x - 9 * sc, headY - 21 * sc, 18 * sc, 9 * sc);
  }
  ctx.restore();
}

function drawPlayerServerRack(ctx, x, baseY, color, isAlert) {
  const w = 68;
  const h = 112;
  const topY = baseY - h;
  ctx.save();
  ctx.fillStyle = '#081226';
  ctx.strokeStyle = isAlert ? '#fb7185' : color;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x - w / 2, topY, w, h, 8) : ctx.rect(x - w / 2, topY, w, h);
  ctx.fill();
  ctx.stroke();

  for (let i = 0; i < 3; i++) {
    const by = topY + 14 + i * 31;
    ctx.fillStyle = '#040916';
    ctx.fillRect(x - w / 2 + 8, by, w - 16, 22);
    ctx.fillStyle = isAlert ? '#fb7185' : '#10e88a';
    ctx.beginPath();
    ctx.arc(x - w / 2 + 16, by + 11, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.fillRect(x - w / 2 + 25, by + 9, 28, 4);
  }
  ctx.restore();
}

function drawPlayerShieldSphere(ctx, cx, cy, r, now, color) {
  ctx.save();
  const rotY = now * 0.0014;
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(0.32);
  const sinX = Math.sin(0.32);
  const proj = (lat, lon) => {
    const phi = ((90 - lat) * Math.PI) / 180;
    const th = (lon * Math.PI) / 180;
    const x0 = Math.sin(phi) * Math.sin(th);
    const y0 = Math.cos(phi);
    const z0 = Math.sin(phi) * Math.cos(th);
    const x1 = x0 * cosY + z0 * sinY;
    const z1 = -x0 * sinY + z0 * cosY;
    const y2 = y0 * cosX + z1 * sinX;
    const z2 = -y0 * sinX + z1 * cosX;
    return { sx: cx + x1 * r, sy: cy - y2 * r, z: z2 };
  };
  ctx.strokeStyle = color;
  for (let lat = -45; lat <= 45; lat += 45) {
    ctx.beginPath();
    for (let lon = -180; lon <= 180; lon += 15) {
      const p = proj(lat, lon);
      ctx.globalAlpha = p.z > 0 ? 0.52 : 0.14;
      if (lon === -180) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  for (let lon = 0; lon < 180; lon += 45) {
    ctx.beginPath();
    for (let lat = -90; lat <= 90; lat += 15) {
      const p = proj(lat, lon);
      ctx.globalAlpha = 0.25;
      if (lat === -90) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawPlayerCanvasScene(ctx, w, h, video, elapsedSec, now, isAr) {
  ctx.clearRect(0, 0, w, h);
  drawPerspectiveFloor(ctx, w, h, now, video.accent);

  const cx = w * 0.5;
  const cy = h * 0.48;
  const floorY = h * 0.78;
  const sc = Math.max(0.74, Math.min(1.05, Math.min(w, h) / 360));
  const kind = video.visualKind;
  const foundIdx = video.scenes.findIndex((s) => elapsedSec >= s.start && elapsedSec < s.end);
  const curIdx = foundIdx >= 0 ? foundIdx : video.scenes.length - 1;

  // 1) Firewall Laser Gate Scene
  if (kind === 'firewall') {
    const wallX = w * 0.5;
    drawPlayerStickman(ctx, w * 0.17, floorY, sc, '#fb7185', 'attack', now);
    drawPlayerServerRack(ctx, w * 0.83, floorY, '#22d3ee', false);

    ctx.save();
    ctx.fillStyle = 'rgba(16, 232, 138, 0.14)';
    ctx.strokeStyle = '#10e88a';
    ctx.lineWidth = 3;
    ctx.fillRect(wallX - 12, h * 0.22, 24, floorY - h * 0.22);
    ctx.strokeRect(wallX - 12, h * 0.22, 24, floorY - h * 0.22);

    const okX = w * 0.23 + ((elapsedSec * 0.35) % 1) * (w * 0.54);
    ctx.fillStyle = 'rgba(16, 232, 138, 0.32)';
    ctx.strokeStyle = '#10e88a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(okX, h * 0.36, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.font = '800 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#10e88a';
    ctx.fillText('PORT 443 (HTTPS) ✓', okX, h * 0.25);

    const badFrac = Math.min(0.95, (elapsedSec * 0.48) % 1);
    const badX = w * 0.23 + badFrac * (wallX - 24 - w * 0.23);
    ctx.fillStyle = 'rgba(251, 113, 133, 0.32)';
    ctx.strokeStyle = '#fb7185';
    ctx.beginPath(); ctx.arc(badX, h * 0.63, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fda4af';
    ctx.fillText('PORT 3306 (DB) ✗', badX, h * 0.88);
    ctx.restore();
    return;
  }

  // 2) Phishing Browser Card + Stickman User
  if (kind === 'phishing') {
    drawPlayerStickman(ctx, w * 0.19, floorY, sc, '#22d3ee', 'typing', now);
    ctx.save();
    const bx = w * 0.34;
    const bw = w * 0.56;
    const by = h * 0.22;
    const bh = h * 0.48;
    ctx.fillStyle = '#091224';
    ctx.strokeStyle = curIdx >= 1 ? '#fbbf24' : '#22d3ee';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(bx, by, bw, bh, 12) : ctx.rect(bx, by, bw, bh);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillStyle = curIdx >= 1 ? '#fb7185' : '#e2e8f0';
    ctx.fillText('http://n00rpay-alerts.example/auth', bx + bw * 0.5, by + bh * 0.36);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 13px "Cairo", sans-serif';
    ctx.fillText(isAr ? '▲ تحذير: 00 بدل oo + استعجال!' : '▲ Alert: 00 Spoof + Urgency!', bx + bw * 0.5, by + bh * 0.62);

    if (curIdx >= 2) {
      ctx.fillStyle = '#10e88a';
      ctx.font = '800 13px "Cairo", sans-serif';
      ctx.fillText(isAr ? '✓ تفعيل 2FA يحمي الحساب' : '✓ 2FA Shield Active', bx + bw * 0.5, by + bh * 0.86);
    }
    ctx.restore();
    return;
  }

  // 3) CIA Triad Circular Nodes
  if (kind === 'cybersec') {
    const pillars = [
      { x: w * 0.22, code: 'C', title: isAr ? 'السرية' : 'Confidentiality', color: '#10e88a', lit: curIdx >= 1 },
      { x: w * 0.5, code: 'I', title: isAr ? 'السلامة' : 'Integrity', color: '#22d3ee', lit: curIdx >= 1 },
      { x: w * 0.78, code: 'A', title: isAr ? 'التوافر' : 'Availability', color: '#a78bfa', lit: curIdx >= 2 }
    ];
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.28)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(w * 0.22, cy);
    ctx.lineTo(w * 0.78, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    pillars.forEach((p, idx) => {
      const bob = Math.sin(now * 0.003 + idx) * 5;
      ctx.fillStyle = p.lit ? 'rgba(8, 18, 38, 0.96)' : 'rgba(8, 18, 38, 0.65)';
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.lit ? 3 : 1.6;
      ctx.beginPath();
      ctx.arc(p.x, cy + bob, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = p.color;
      ctx.font = '800 22px "JetBrains Mono", monospace';
      ctx.fillText(p.code, p.x, cy + bob + 7);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 13px "Cairo", sans-serif';
      ctx.fillText(p.title, p.x, cy + 64);
    });
    ctx.restore();
    return;
  }

  // 4) White Hat vs Black Hat Stickman Duel
  if (kind === 'hats') {
    drawPlayerStickman(ctx, w * 0.28, floorY, sc, '#10e88a', 'defend', now, '#f8fafc');
    drawPlayerShieldSphere(ctx, w * 0.28, floorY - 46 * sc, 48 * sc, now, '#10e88a');
    drawPlayerStickman(ctx, w * 0.72, floorY, sc, '#fb7185', 'attack', now, '#1e293b');

    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '800 13px "Cairo", sans-serif';
    ctx.fillStyle = '#10e88a';
    ctx.fillText(isAr ? 'القبعة البيضاء (إذن + حماية)' : 'White Hat (Auth + Patch)', w * 0.28, h * 0.9);
    ctx.fillStyle = '#fb7185';
    ctx.fillText(isAr ? 'القبعة السوداء (اختراق غير قانوني)' : 'Black Hat (Unauthorized)', w * 0.72, h * 0.9);
    ctx.restore();
    return;
  }

  // 5) Stickman Attacker -> 3D Shield Dome -> Server Rack (Intro, Hacker, Attack, Ethical)
  const shieldUp = curIdx >= 2;
  const underAtk = curIdx === 1 && (kind === 'intro' || kind === 'attack');

  drawPlayerStickman(ctx, w * 0.2, floorY, sc, underAtk ? '#fb7185' : '#22d3ee', underAtk ? 'attack' : 'typing', now);
  drawPlayerServerRack(ctx, w * 0.8, floorY, shieldUp ? '#10e88a' : '#a78bfa', underAtk);

  if (shieldUp) {
    drawPlayerStickman(ctx, w * 0.5, floorY, sc, '#10e88a', 'defend', now);
    drawPlayerShieldSphere(ctx, w * 0.5, cy, 48 * sc, now, '#10e88a');
  }

  const fly = (elapsedSec * 0.55) % 1;
  const px = w * 0.25 + fly * (w * 0.5);
  if (!(shieldUp && fly > 0.45)) {
    ctx.save();
    ctx.fillStyle = underAtk ? '#fb7185' : '#22d3ee';
    ctx.beginPath();
    ctx.arc(px, cy, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '800 12px "Cairo", sans-serif';
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText(isAr ? 'العميل / الفاحص' : 'ACTOR', w * 0.2, h * 0.9);
  ctx.fillStyle = shieldUp ? '#10e88a' : '#fbbf24';
  ctx.fillText(shieldUp ? (isAr ? 'درع الحماية ✓' : 'SHIELD ON ✓') : (isAr ? 'بوابة الفحص' : 'GATEWAY'), w * 0.5, h * 0.9);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText(isAr ? 'الخادم' : 'SERVER', w * 0.8, h * 0.9);
  ctx.restore();
}

export function createCyberBasicsView({ lang = 'ar', onNavigate } = {}) {
  const isAr = lang === 'ar';
  const arrowIcon = isAr ? 'arrow-left' : 'arrow-right';

  let activeVideoId = 'main';
  let activeCat = 'all';
  let isPlaying = false;
  let elapsedSec = 0;
  let playbackRate = 1;
  let showSubtitles = true;
  let animId = null;
  let bootRafId = null;
  let lastFrameTs = performance.now();
  const quizAnswers = new Map();

  const root = el('div', { className: 'app-workspace p2-workspace cb-workspace portal-enter-view', dir: isAr ? 'rtl' : 'ltr' });

  const markWatched = (video) => {
    const state = getLabsState();
    if (!state.basicsWatched.includes(video.id)) {
      updateLabsState((labs) => {
        if (!labs.basicsWatched.includes(video.id)) labs.basicsWatched.push(video.id);
      });
      recordLearningAction({
        type: 'lesson',
        titleAr: `مشاهدة فيديو: ${video.ar.title}`,
        titleEn: `Watched video: ${video.en.title}`,
        xpGain: 10
      });
    }
  };

  const stopLoop = () => {
    if (bootRafId) {
      window.cancelAnimationFrame(bootRafId);
      bootRafId = null;
    }
    if (animId) {
      window.cancelAnimationFrame(animId);
      animId = null;
    }
  };

  const draw = () => {
    stopLoop();
    clearElement(root);

    const labs = getLabsState();
    const watchedSet = new Set(labs.basicsWatched || []);
    const quizPassedSet = new Set(labs.basicsQuizPassed || []);
    const activeVideo = VIDEOS_CATALOG.find((v) => v.id === activeVideoId) || VIDEOS_CATALOG[0];
    const vInfo = activeVideo[lang] || activeVideo.ar;
    const isWatched = watchedSet.has(activeVideo.id);
    const isQuizPassed = quizPassedSet.has(activeVideo.id);

    const completedVideosCount = watchedSet.size;
    const totalVideos = VIDEOS_CATALOG.length;
    const progressPct = Math.round((completedVideosCount / totalVideos) * 100);

    const categories = [
      { id: 'all', ar: `الكل (${totalVideos})`, en: `All (${totalVideos})` },
      { id: 'basics', ar: 'الأساسيات', en: 'Basics' },
      { id: 'roles', ar: 'الأدوار والأخلاقيات', en: 'Roles & Ethics' },
      { id: 'defense', ar: 'الهجمات والحماية', en: 'Attacks & Defense' }
    ];

    const filteredMini = VIDEOS_CATALOG.filter(
      (v) => !v.isMain && (activeCat === 'all' || v.category === activeCat)
    );

    const canvasEl = el('canvas', { className: 'cb-player-canvas' });
    const ctx = canvasEl.getContext('2d');
    const subDockEl = el('div', { className: 'cb-subtitle-dock', hidden: !showSubtitles });
    const timeReadoutEl = el('bdi', { dir: 'ltr', className: 'text-mono cb-time-text' }, `${formatClock(elapsedSec)} / ${activeVideo.durationLabel}`);
    const seekFillEl = el('div', { className: 'cb-seek-fill', style: { width: `${(elapsedSec / activeVideo.durationSec) * 100}%`, background: activeVideo.accent } });
    const chapterPills = [];

    const centerOverlayBtn = el(
      'button',
      {
        type: 'button',
        className: 'cb-player-center-play',
        'aria-label': isAr ? 'تشغيل الفيديو' : 'Play Video',
        hidden: isPlaying,
        onClick: () => {
          isPlaying = true;
          if (elapsedSec >= activeVideo.durationSec) elapsedSec = 0;
          centerOverlayBtn.hidden = true;
          updatePlayBtnIcon();
        }
      },
      createIcon('play'),
      el('span', {}, isAr ? 'تشغيل الشرح التفاعلي' : 'Play Interactive Visual Lesson')
    );

    const playBtn = el('button', {
      type: 'button',
      className: 'cyber-btn cyber-btn--primary cyber-btn--sm',
      onClick: () => {
        isPlaying = !isPlaying;
        if (isPlaying && elapsedSec >= activeVideo.durationSec) elapsedSec = 0;
        centerOverlayBtn.hidden = isPlaying;
        updatePlayBtnIcon();
      }
    });

    const updatePlayBtnIcon = () => {
      clearElement(playBtn);
      playBtn.append(
        isPlaying ? createPauseSvg() : createIcon('play'),
        el('span', {}, isPlaying ? (isAr ? 'إيقاف' : 'Pause') : (isAr ? 'تشغيل' : 'Play'))
      );
      refreshIcons();
    };
    updatePlayBtnIcon();

    const syncSubtitleAndChapters = () => {
      const idx = activeVideo.scenes.findIndex((s) => elapsedSec >= s.start && elapsedSec < s.end);
      const safeIdx = idx >= 0 ? idx : activeVideo.scenes.length - 1;
      const curScene = activeVideo.scenes[safeIdx];
      subDockEl.textContent = curScene ? (isAr ? curScene.arSub : curScene.enSub) : '';
      chapterPills.forEach((pill, pIdx) => {
        pill.classList.toggle('cb-chapter-pill--active', pIdx === safeIdx);
      });
    };

    const chaptersBar = el(
      'div',
      { className: 'cb-chapters-bar', style: { '--cb-accent': activeVideo.accent } },
      activeVideo.scenes.map((sc) => {
        const pill = el(
          'button',
          {
            type: 'button',
            className: 'cb-chapter-pill',
            onClick: () => {
              elapsedSec = sc.start + 0.1;
              isPlaying = true;
              centerOverlayBtn.hidden = true;
              updatePlayBtnIcon();
              timeReadoutEl.textContent = `${formatClock(elapsedSec)} / ${activeVideo.durationLabel}`;
              seekFillEl.style.width = `${Math.min(100, (elapsedSec / activeVideo.durationSec) * 100).toFixed(1)}%`;
              syncSubtitleAndChapters();
            }
          },
          isAr ? sc.titleAr : sc.titleEn
        );
        chapterPills.push(pill);
        return pill;
      })
    );
    syncSubtitleAndChapters();

    const sizeCanvas = () => {
      const rect = canvasEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return { w: 640, h: 360 };
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvasEl.width !== targetW || canvasEl.height !== targetH) {
        canvasEl.width = targetW;
        canvasEl.height = targetH;
      }
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w: rect.width, h: rect.height };
    };

    const tick = (now) => {
      if (!root.isConnected) {
        stopLoop();
        return;
      }
      const dt = Math.min(0.05, (now - lastFrameTs) / 1000) * playbackRate;
      lastFrameTs = now;

      if (isPlaying) {
        elapsedSec += dt;
        if (elapsedSec >= activeVideo.durationSec) {
          elapsedSec = activeVideo.durationSec;
          isPlaying = false;
          centerOverlayBtn.hidden = false;
          updatePlayBtnIcon();
          const hadWatched = getLabsState().basicsWatched.includes(activeVideo.id);
          markWatched(activeVideo);
          if (!hadWatched) {
            draw();
            return;
          }
        }
        timeReadoutEl.textContent = `${formatClock(elapsedSec)} / ${activeVideo.durationLabel}`;
        seekFillEl.style.width = `${Math.min(100, (elapsedSec / activeVideo.durationSec) * 100).toFixed(1)}%`;
        syncSubtitleAndChapters();
      }

      if (ctx) {
        const { w, h } = sizeCanvas();
        drawPlayerCanvasScene(ctx, w, h, activeVideo, elapsedSec, now, isAr);
      }

      animId = window.requestAnimationFrame(tick);
    };

    lastFrameTs = performance.now();
    bootRafId = window.requestAnimationFrame(() => {
      bootRafId = null;
      if (root.isConnected) animId = window.requestAnimationFrame(tick);
    });

    const vQuiz = activeVideo.quiz || [];
    const ansMap = quizAnswers.get(activeVideo.id) || new Map();
    const allQuizAnswered = vQuiz.every((_, i) => ansMap.has(i));
    const rightQuizCount = vQuiz.filter((q, i) => ansMap.get(i) === q.correct).length;

    const quizSection = el(
      'section',
      { className: 'cyber-card cb-quiz-card' },
      el(
        'div',
        { className: 'cyber-card__header' },
        el('strong', { className: 'ret-section-heading' }, isAr ? 'اختبر فهمك بعد الفيديو (2 سؤال)' : 'Post-Video Knowledge Check'),
        isQuizPassed
          ? el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? 'مكتمل (+20 XP) ✓' : 'Passed (+20 XP) ✓')
          : el('span', { className: 'cyber-badge cyber-badge--purple' }, '+20 XP')
      ),
      el(
        'div',
        { className: 'cb-quiz-grid' },
        vQuiz.map((qObj, qIdx) => {
          const picked = ansMap.get(qIdx);
          const hasPicked = picked !== undefined;
          const isOk = picked === qObj.correct;
          const opts = isAr ? qObj.optionsAr : qObj.optionsEn;

          return el(
            'div',
            { className: 'p2-quiz-q-block' },
            el('strong', { className: 'p2-quiz-q-title' }, `${qIdx + 1}. ${isAr ? qObj.qAr : qObj.qEn}`),
            el(
              'div',
              { className: 'p2-quiz-options', style: { gridTemplateColumns: '1fr' } },
              opts.map((optTxt, oIdx) => {
                let cls = 'p2-quiz-opt';
                if (hasPicked) {
                  if (oIdx === qObj.correct) cls += ' p2-quiz-opt--correct';
                  else if (oIdx === picked) cls += ' p2-quiz-opt--wrong';
                }
                return el(
                  'button',
                  {
                    type: 'button',
                    className: cls,
                    disabled: hasPicked,
                    onClick: () => {
                      const nextMap = new Map(ansMap);
                      nextMap.set(qIdx, oIdx);
                      quizAnswers.set(activeVideo.id, nextMap);

                      const allNow = vQuiz.every((_, idx) => nextMap.has(idx));
                      const rightNow = vQuiz.filter((qq, idx) => nextMap.get(idx) === qq.correct).length;
                      if (allNow && rightNow === vQuiz.length && !getLabsState().basicsQuizPassed.includes(activeVideo.id)) {
                        updateLabsState((labs) => {
                          if (!labs.basicsWatched.includes(activeVideo.id)) labs.basicsWatched.push(activeVideo.id);
                          if (!labs.basicsQuizPassed.includes(activeVideo.id)) labs.basicsQuizPassed.push(activeVideo.id);
                        });
                        recordLearningAction({
                          type: 'lesson',
                          titleAr: `إتمام اختبار فيديو: ${activeVideo.ar.title}`,
                          titleEn: `Passed video quiz: ${activeVideo.en.title}`,
                          xpGain: 20
                        });
                      }
                      draw();
                    }
                  },
                  optTxt
                );
              })
            ),
            hasPicked
              ? el('p', { className: isOk ? 'p2-quiz-explain p2-quiz-explain--ok' : 'p2-quiz-explain p2-quiz-explain--err' }, isAr ? qObj.explainAr : qObj.explainEn)
              : null
          );
        })
      ),
      allQuizAnswered && rightQuizCount < vQuiz.length
        ? el(
            'div',
            { className: 'cluster' },
            el('span', { className: 'ctf-feedback ctf-feedback--err' }, isAr ? 'أعد المحاولة للإجابة على كل الأسئلة بشكل صحيح للحصول على +20 XP.' : 'Retry to get all answers correct for +20 XP.'),
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { quizAnswers.delete(activeVideo.id); draw(); } }, isAr ? 'إعادة الاختبار' : 'Retry Quiz')
          )
        : null
    );

    root.append(
      el(
        'header',
        { className: 'cyber-card calm-top-bar cb-header' },
        el(
          'div',
          { className: 'calm-top-bar__title' },
          el(
            'div',
            { className: 'cluster' },
            el('span', { className: 'cyber-badge cyber-badge--cyan' }, 'CYBER BASICS'),
            el('span', { className: 'cyber-badge cyber-badge--success' }, isAr ? `التقدّم: ${completedVideosCount} / ${totalVideos}` : `Watched: ${completedVideosCount} / ${totalVideos}`)
          ),
          el('h2', { className: 'ret-page-title' }, isAr ? 'أساسيات السيبراني — افهم العالم السيبراني' : 'CYBER BASICS — Understand the Cyber World'),
          el('p', { className: 'ret-body-text' }, isAr ? 'شاهد الشرح التفاعلي الموضح بالرسوم، تنقّل بين الفصول، ثم اختبر فهمك بعد كل حلقة.' : 'Watch the interactive animated explanation, jump between chapters, and verify your understanding.')
        ),
        el(
          'div',
          { className: 'cb-header-meter' },
          el('bdi', { dir: 'ltr', className: 'text-mono ret-note-text' }, `${progressPct}%`),
          el('div', { className: 'layer-progress-bar', style: { minWidth: '170px' } }, el('div', { className: 'layer-progress-bar__fill', style: { width: `${progressPct}%`, background: 'linear-gradient(90deg, #10e88a, #22d3ee)' } }))
        )
      ),

      el(
        'section',
        { className: 'cyber-card cb-player-card', style: { '--cb-accent': activeVideo.accent } },
        el(
          'div',
          { className: 'cb-player-stage' },
          el('div', { className: 'cb-player-brand-mark' }, createBrandLogoSvg('cb-wm-svg'), el('span', { className: 'text-mono', dir: 'ltr' }, 'CYBER LAB')),
          canvasEl,
          centerOverlayBtn
        ),
        subDockEl,
        chaptersBar,
        el(
          'div',
          {
            className: 'cb-seek-bar',
            dir: 'ltr',
            role: 'slider',
            'aria-label': isAr ? 'شريط وقت الفيديو' : 'Video timeline',
            'aria-valuemin': '0',
            'aria-valuemax': String(activeVideo.durationSec),
            'aria-valuenow': String(Math.round(elapsedSec)),
            onClick: (e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              elapsedSec = ratio * activeVideo.durationSec;
              timeReadoutEl.textContent = `${formatClock(elapsedSec)} / ${activeVideo.durationLabel}`;
              seekFillEl.style.width = `${(ratio * 100).toFixed(1)}%`;
              syncSubtitleAndChapters();
            }
          },
          seekFillEl
        ),
        el(
          'div',
          { className: 'cb-player-controls' },
          el(
            'div',
            { className: 'cluster' },
            playBtn,
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { elapsedSec = 0; isPlaying = true; centerOverlayBtn.hidden = true; updatePlayBtnIcon(); syncSubtitleAndChapters(); } }, isAr ? 'إعادة' : 'Restart'),
            el('button', { type: 'button', className: 'cyber-btn cyber-btn--ghost cyber-btn--sm text-mono', onClick: () => { playbackRate = playbackRate === 1 ? 1.25 : 1; draw(); } }, `${playbackRate}x`),
            timeReadoutEl
          ),
          el(
            'div',
            { className: 'cluster' },
            el('button', { type: 'button', className: showSubtitles ? 'cyber-btn cyber-btn--secondary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm', onClick: () => { showSubtitles = !showSubtitles; subDockEl.hidden = !showSubtitles; draw(); } }, isAr ? 'النص التوضيحي' : 'Captions'),
            el(
              'button',
              {
                type: 'button',
                className: isWatched ? 'cyber-btn cyber-btn--ghost cyber-btn--sm' : 'cyber-btn cyber-btn--secondary cyber-btn--sm',
                disabled: isWatched,
                onClick: () => { markWatched(activeVideo); draw(); }
              },
              createIcon('check'),
              el('span', {}, isWatched ? (isAr ? 'تمت المشاهدة ✓' : 'Watched ✓') : (isAr ? 'تحديد كمُشاهد (+10 XP)' : 'Mark Watched (+10 XP)'))
            )
          )
        ),
        el(
          'div',
          { className: 'cb-player-info' },
          el(
            'div',
            { className: 'cyber-card__header' },
            el('div', {}, el('span', { className: 'cyber-badge cyber-badge--cyan' }, vInfo.catLabel), el('h3', { className: 'ret-page-title', style: { marginTop: '0.35rem' } }, vInfo.title)),
            onNavigate
              ? el(
                  'button',
                  {
                    type: 'button',
                    className: 'cyber-btn cyber-btn--secondary cyber-btn--sm',
                    onClick: () => {
                      if (activeVideo.id === 'v7') {
                        onNavigate('tools', 'phishing');
                      } else {
                        setActiveJourneyUnit(activeVideo.relatedUnit);
                        setPendingFocusUnit(activeVideo.relatedUnit);
                        onNavigate('paths');
                      }
                    }
                  },
                  createIcon('layers'),
                  el('span', {}, vInfo.relatedLabel),
                  createIcon(arrowIcon)
                )
              : null
          ),
          el('p', { className: 'ret-body-text' }, vInfo.desc),
          el('div', { className: 'lesson-concept-defense' }, createIcon('lightbulb'), el('span', {}, vInfo.takeaway))
        )
      ),

      quizSection,

      el(
        'section',
        { className: 'cyber-card cb-library-card' },
        el(
          'div',
          { className: 'cyber-card__header' },
          el('h3', { className: 'ret-section-heading' }, isAr ? 'مكتبة الفيديوهات التعليمية (8 حلقات)' : 'Educational Video Library (8 Episodes)'),
          el(
            'div',
            { className: 'cluster' },
            categories.map((cat) =>
              el(
                'button',
                {
                  type: 'button',
                  className: activeCat === cat.id ? 'cyber-btn cyber-btn--primary cyber-btn--sm' : 'cyber-btn cyber-btn--ghost cyber-btn--sm',
                  onClick: () => { activeCat = cat.id; draw(); }
                },
                isAr ? cat.ar : cat.en
              )
            )
          )
        ),
        activeCat === 'all' || activeCat === 'basics'
          ? (() => {
              const mainVid = VIDEOS_CATALOG[0];
              const mInfo = mainVid[lang] || mainVid.ar;
              const mWatched = watchedSet.has(mainVid.id);
              const isCur = activeVideoId === mainVid.id;
              return el(
                'button',
                {
                  type: 'button',
                  className: isCur ? 'cb-main-feature cb-main-feature--active' : 'cb-main-feature',
                  onClick: () => { activeVideoId = mainVid.id; elapsedSec = 0; isPlaying = true; draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
                },
                el('div', { className: 'cb-thumb-wrap cb-thumb-wrap--main' }, renderVideoThumbnailSvg(mainVid), el('bdi', { dir: 'ltr', className: 'cb-dur-pill text-mono' }, mainVid.durationLabel)),
                el(
                  'div',
                  { className: 'cb-main-feature__body' },
                  el('div', { className: 'cluster' }, el('span', { className: 'cyber-badge cyber-badge--cyan' }, mInfo.catLabel), el('span', { className: mWatched ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--neutral' }, mWatched ? (isAr ? 'تمت المشاهدة ✓' : 'Watched ✓') : (isAr ? 'جديد' : 'New'))),
                  el('strong', { className: 'cb-card-title' }, mInfo.title),
                  el('p', { className: 'ret-note-text' }, mInfo.desc)
                )
              );
            })()
          : null,
        el(
          'div',
          { className: 'cb-video-grid' },
          filteredMini.map((vid) => {
            const info = vid[lang] || vid.ar;
            const watched = watchedSet.has(vid.id);
            const active = activeVideoId === vid.id;
            return el(
              'button',
              {
                type: 'button',
                className: active ? 'cb-video-card cb-video-card--active' : 'cb-video-card',
                style: { '--cb-accent': vid.accent },
                onClick: () => {
                  activeVideoId = vid.id;
                  elapsedSec = 0;
                  isPlaying = true;
                  draw();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              },
              el('div', { className: 'cb-thumb-wrap' }, renderVideoThumbnailSvg(vid), el('bdi', { dir: 'ltr', className: 'cb-dur-pill text-mono' }, vid.durationLabel)),
              el(
                'div',
                { className: 'cb-video-card__body' },
                el(
                  'div',
                  { className: 'cb-video-card__top' },
                  el('span', { className: 'cyber-badge cyber-badge--neutral' }, info.catLabel),
                  el('span', { className: watched ? 'cyber-badge cyber-badge--success' : 'cyber-badge cyber-badge--amber' }, watched ? (isAr ? 'تمت المشاهدة ✓' : 'Watched ✓') : (isAr ? 'شاهد الآن' : 'Watch'))
                ),
                el('strong', { className: 'cb-card-title' }, info.title),
                el('p', { className: 'ret-note-text' }, info.desc)
              )
            );
          })
        )
      )
    );

    refreshIcons();
  };

  draw();
  return root;
}

