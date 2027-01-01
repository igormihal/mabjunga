# mabjunga.sk

Jednostránkový web Mab Junga, beží na [mabjunga.sk](https://mabjunga.sk/) (GitHub Pages, doména je v súbore `CNAME`, DNS vo Websupporte).

- `index.html`: celá stránka (Domov, Akcie, YouTube, Karty, Terapie, Referencie, O mne, Kontakt), rovnaká pre počítač aj mobil
- `assets/web.css`, `assets/web.js`: vzhľad, menu a náhľad kariet
- `assets/akcie.json`: akcie, pozvánky sú v `assets/akcie/`, zobrazuje ich `assets/akcie.js` (je v ňom aj odkaz na Google formulár)
- `assets/videa.json`: 3 najnovšie verejné videá z YouTube, raz za hodinu ich obnoví `.github/workflows/videa.yml`
- `assets/karty/`: ukážky kariet Cesta duše, predaj je na [cesta-duse.web.app](https://cesta-duse.web.app/)
- `ochrana-udajov/`: GDPR
- `m/` a `404.html`: presmerujú staré adresy na úvod

Presná kópia pôvodného webu z Wixu (všetky podstránky) je v histórii, naposledy v commite `52b5a31`.

## Pridanie akcie

1. Otvorte [formulár Nová akcia](https://github.com/igormihal/mabjunga/issues/new?template=akcia.yml), vyplňte ho a stlačte **Create**.
2. Do pár minút je akcia na webe a pod formulárom pribudne správa, či všetko prebehlo v poriadku.

Úprava akcie: otvorte ju v zozname [Issues](https://github.com/igormihal/mabjunga/issues), pri texte zvoľte Edit a prepíšte údaj pod nadpisom.
Zrušenie akcie: **Close issue**. Po poslednom dni sa akcia prestane zobrazovať sama.
Formulár funguje len majiteľovi a spolupracovníkom repozitára, od ostatných sa ignoruje (`.github/workflows/akcia.yml`).

Zapnutie webu: Settings → Pages → Deploy from a branch → `main` / root.
