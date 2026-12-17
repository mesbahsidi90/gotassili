# صور 360 على Firebase Hosting

ضع هنا صور 360 الحقيقية باسم الموقع: `sefar.jpg`، `jabbaren.jpg`، `tin.jpg`، `vache.jpg`، `iherir.jpg`، `admer.jpg`.

- الصيغة: equirectangular (العرض ضعف الارتفاع)، 4096×2048، JPG بجودة 80٪.
- الصور لا تُرفع إلى GitHub (حجمها كبير)، فاحتفظ بنسخة احتياطية منها.

للنشر:

```powershell
npm run panos:publish
```

يحسب السكربت بصمة لكل صورة، وينسخها إلى `v/` باسم فيه البصمة، ويكتب `manifest.json`، ثم ينشر على
https://rouh-tassili.web.app — والتطبيق يحمّل الصورة الجديدة تلقائيًا عند فتح الجولة التالية.
