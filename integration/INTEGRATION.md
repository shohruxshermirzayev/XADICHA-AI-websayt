# Desktop repozitoriya bilan integratsiya

Ikki repozitoriya alohida qoladi. Ular orasidagi yagona shartnoma — **GitHub Releases metama'lumoti** va fayl nomlash qoidasi.

```
Desktop repo (XADICHA-AI)                         Sayt repo (bu)
  git tag v0.2.0 && git push --tags
    └─ release.yml: test → build (mac/win) → SHA256SUMS → GitHub Release
          └─ POST {WEBSITE_URL}/api/revalidate ──────▶ kesh yangilanadi
                                                     /download, /releases, /api/v1/update/check
O'rnatilgan desktop ilova ── GET /api/v1/update/check ─┘
```

- Oddiy sayt push'i desktop relizini **ishga tushirmaydi** (alohida workflow'lar).
- Oddiy desktop relizi sayt kodini o'zgartirishni **talab qilmaydi**.

## Desktop repoda qilinadigan ishlar

1. `integration/desktop-release.yml` → desktop repo `.github/workflows/release.yml`.
2. "Build installer" qadamini haqiqiy paketlash bilan to'ldiring (fayl nomi: `XADICHA-AI-<version>-<platform>-<arch>.<ext>`).
3. `RELEASE_NOTES.md` ni har relizdan oldin yozing (shablon: `RELEASE_NOTES_TEMPLATE.md`; sarlavhalar saytda toifalarga ajratiladi).
4. Settings → Secrets and variables → Actions:
   - Variable `WEBSITE_URL` = `https://<sayt-domeni>`
   - Secret `WEBSITE_REVALIDATE_SECRET` = saytdagi `REVALIDATE_SECRET`
5. Ixtiyoriy: imzolash (Apple Developer ID + notarizatsiya, Windows Authenticode) va `.sig` fayllar.
6. Yangilovchi: [../API.md](../API.md) dagi kontrakt va majburiy xavfsizlik qoidalari asosida.
