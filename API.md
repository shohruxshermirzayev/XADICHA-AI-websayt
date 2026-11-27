# API

Barcha javoblar JSON. Ommaviy endpointlar autentifikatsiyasiz; IP bo'yicha cheklov (xotirada) bor.

## `GET /api/v1/releases`

Desktop repozitoriyasidagi barcha e'lon qilingan relizlar (draft'lar chiqarib tashlanadi, yangisi birinchi).

```json
{ "status": "ok" | "empty", "fetchedAt": "…", "releases": [Release] }
```
GitHub ishlamasa: `503 {"status":"error"}`.

## `GET /api/v1/releases/latest?channel=stable|beta`

Eng so'nggi barqaror (yoki `beta` bilan — pre-release ham) reliz. Reliz yo'q: `404 {"error":"no_release"}`.

`Release`:
```json
{
  "id": 1, "version": "0.2.0", "tag": "v0.2.0", "title": "XADICHA AI 0.2.0",
  "notes": "markdown", "prerelease": false, "publishedAt": "2026-12-01T10:00:00Z",
  "htmlUrl": "https://github.com/…/releases/tag/v0.2.0",
  "assets": [{ "id": 501, "name": "XADICHA-AI-0.2.0-macos-arm64.dmg", "size": 187654321,
               "url": "https://github.com/…", "platform": "macos", "arch": "arm64",
               "kind": "installer", "sha256": "…64 hex…" | null, "downloadCount": 12 }],
  "signatureAssets": ["….sig"]
}
```

## `GET /api/v1/update/check` — desktop yangilanish kontrakti (schema 1)

| Parametr | Qiymat |
|---|---|
| `version` | o'rnatilgan versiya (semver, `v` ixtiyoriy) |
| `platform` | `macos` \| `windows` |
| `arch` | `arm64` \| `x64` |
| `channel` | `stable` (standart) \| `beta` |

Javob:
```json
{
  "schema": 1,
  "current": "0.1.0",
  "updateAvailable": true,
  "installable": true,
  "reason": null | "up_to_date" | "no_release" | "no_asset_for_platform" | "missing_checksum",
  "latest": {
    "version": "0.2.0", "publishedAt": "…", "prerelease": false,
    "notes": "markdown", "notesUrl": "https://github.com/…",
    "asset": { "id": 501, "name": "…dmg", "size": 187654321, "url": "https://github.com/…",
               "sha256": "…", "signatureUrl": "…sig" | null }
  }
}
```
Xatolar: `400 {"error":"invalid_version|invalid_platform|invalid_arch|invalid_channel"}`, `429`, `503 {"error":"upstream_unavailable"}`.

### Desktop yangilovchi uchun majburiy qoidalar

1. `installable: false` bo'lsa — faqat xabar ko'rsating, yuklab olmang.
2. Faylni vaqtinchalik papkaga yuklab oling; **SHA-256 ni `asset.sha256` bilan solishtiring**. Mos kelmasa — o'chiring, o'rnatmang.
3. `signatureUrl` bo'lsa — imzoni ilovaga o'rnatilgan ochiq kalit bilan tekshiring (tekshiruvsiz o'rnatish yo'q).
   macOS: notarizatsiya/kod imzosi (`spctl --assess`), Windows: Authenticode.
4. Hech qachon tekshirilmagan faylni ishga tushirmang. URL faqat `https://github.com/<repo>/releases/download/` bilan boshlanishi kerak.
5. O'rnatishdan oldin joriy versiyani zaxiralang; yangi versiya ishga tushmasa — avtomatik qaytaring.
6. Foydalanuvchiga reliz eslatmasini ko'rsating va roziligini so'rang (XADICHA o'z-o'zidan hech narsa qilmaydi).

## `GET /api/download/:assetId`

Desktop relizidagi fayl ID'si bo'yicha GitHub'ga `302` redirect. Faqat repo relizlarida mavjud ID'lar qabul qilinadi
(ochiq redirect yo'q). Kirgan foydalanuvchi uchun `download_events` ga yoziladi.

## `POST /api/revalidate`

`Authorization: Bearer $REVALIDATE_SECRET` (kamida 24 belgi, timing-safe solishtirish). Relizlar keshini darhol yangilaydi.
Desktop reliz workflow'i oxirida chaqiriladi.

## `GET /api/health`

`{ ok, supabase, serviceRole, githubToken, revalidateSecret }` — faqat mantiqiy qiymatlar (sirlar oshkor qilinmaydi).

## Fayl nomlash qoidasi (desktop relizlar)

`XADICHA-AI-<version>-<platform>-<arch>.<ext>` — masalan `XADICHA-AI-0.2.0-macos-arm64.dmg`, `XADICHA-AI-0.2.0-windows-x64.exe`.
Qo'shimcha: `SHA256SUMS.txt` (`sha256sum` formati), imzo — `<fayl>.sig`.
