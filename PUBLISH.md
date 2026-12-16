# نشر عنواني MCP

نقطة إطلاق واحدة: إنشاء إصدار على غيت هب ينشر الحزمة على نبم ثم في السجل الرسمي تلقائياً.

الملف المسؤول:

```text
.github/workflows/publish-npm.yml
```

## 1) إعداد الناشر الموثوق (مرة واحدة)

الوضع الحالي: النشر يستخدم السر `NPM_TOKEN` مؤقتاً، ونبم توقف هذا النوع من النشر نحو يناير 2027. أكمل الخطوات التالية قبل ذلك.

افتح إعدادات الحزمة على نبم، قسم Trusted Publisher:

```text
https://www.npmjs.com/package/anwani-mcp/access
```

| الحقل | القيمة |
|-------|--------|
| Provider | GitHub Actions |
| Organization or user | `Anwani-app` |
| Repository | `anwani-mcp` |
| Workflow filename | `publish-npm.yml` |
| Environment name | اتركه فارغاً |
| Allowed actions | فعّل `npm publish` |

تنبيه: يجب أن ينجح أول نشر خلال يومين من الإعداد، وإلا انتهت صلاحيته ووجب حذفه وإنشاؤه من جديد. لذلك ادفع التعديلات إلى `main` أولاً، ثم أعدّ الناشر، ثم أصدر مباشرة.

بعد أول نشر ناجح:

1. في إعدادات الحزمة اختر Require two-factor authentication and disallow tokens.
2. احذف سطر `NODE_AUTH_TOKEN` من ملف النشر، ثم احذف السر `NPM_TOKEN` من إعدادات المستودع على غيت هب.
3. ألغِ التوكن نفسه من حسابك على نبم.

حماية إضافية اختيارية: من يملك صلاحية الكتابة على المستودع يستطيع تعديل ملف النشر نفسه. لمنع ذلك أنشئ في غيت هب بيئة محمية (Environment) تقبل `main` والوسوم `v*` فقط وتتطلب موافقتك، ثم أضف اسمها إلى مهمة النشر وإلى حقل Environment name في نبم.

## 2) إصدار نسخة جديدة

1. ارفع رقم الإصدار في `package.json` وفي الموضعين داخل `server.json`.
2. أضف قسماً للإصدار في `CHANGELOG.md`.
3. شغّل الاختبارات:

```bash
npm test
```

4. ادفع إلى `main`، ثم أنشئ الإصدار. يجب أن يطابق الوسم رقم الإصدار:

```bash
gh release create v1.1.8 --repo Anwani-app/anwani-mcp --target main --title "anwani-mcp 1.1.8" --generate-notes
```

الخيار `--target` لا يغيّر وسماً موجوداً مسبقاً، فتأكد أن الوسم جديد. الإصدارات التجريبية (pre-release) لا تُنشر، وأي إصدار من خارج `main` يُرفض.

ما يحدث بعدها بالترتيب: فحص الفرع والوسم، الاختبارات، فحص `server.json`، النشر على نبم مع إثبات المصدر، ثم النشر في السجل الرسمي.

إن فشلت خطوة السجل بعد نجاح نبم فأعد تشغيل المهمة نفسها؛ خطوة نبم تتخطى الإصدار المنشور إن طابق محتواه، وتتوقف إن اختلف.

## 3) التحقق

```bash
npm view anwani-mcp version dist.attestations
```

```bash
curl "https://registry.modelcontextprotocol.io/v0.1/servers?search=anwani"
```

## 4) الأدلة الخارجية

| المنصة | المطلوب بعد الإصدار |
|--------|---------------------|
| Glama | من صفحة الإدارة اطلب إعادة الفهرسة وتأكد من ظهور الأدوات السبع |
| Serverdex | المطالبة بملكية الصفحة مرة واحدة |
| Smithery | لا شيء؛ أوقفت المنصة الحسابات وأداة النشر في 31 أكتوبر 2026 وبقيت دليلاً عاماً فقط |

أمر التشغيل في إدارة Glama:

```text
mcp-proxy -- node anwani-mcp.js
```

قائمة الأدوات تعمل هناك دون تسجيل دخول؛ التفويض مطلوب فقط عند استدعاء أداة.

## 5) الروابط

- المنتج: https://9code.app/ai-agents
- غيت هب: https://github.com/Anwani-app/anwani-mcp
- نبم: https://www.npmjs.com/package/anwani-mcp
- الاتصال البعيد: https://us-central1-nine-code-anwani.cloudfunctions.net/mcpRemote
- اكتشاف أوث: https://9code.app/.well-known/oauth-authorization-server
