# mabjunga.sk

Statická kópia webu [www.mabjunga.sk](https://www.mabjunga.sk) (pôvodne na Wixe), pripravená pre GitHub Pages.

- `index.html` a priečinky podľa adries: verzia pre počítač
- `m/`: verzia pre mobil, návštevník je na ňu presmerovaný podľa šírky obrazovky
- `assets/`: obrázky, písma a štýly, `assets/site.js` ovláda menu, formulár a GDPR okno
- `assets/akcie.json`: akcie na úvodnej stránke, pozvánky sú v `assets/akcie/`, zobrazuje ich `assets/akcie.js` (je v ňom aj odkaz na Google formulár)
- `embeds/`: vložené prvky (ikony sietí, štítok na úvode, stránka Cesta duše)

Kontaktný formulár a tlačidlá na nákup a prihlásenie na podujatie otvárajú e-mail na mab.junga@gmail.com.
Platby, košík, členská sekcia a skupiny fungujú len na Wixe a v tejto kópii nie sú.

## Pridanie akcie

1. Otvorte [formulár Nová akcia](https://github.com/igormihal/mabjunga/issues/new?template=akcia.yml), vyplňte ho a stlačte **Create**.
2. Do pár minút je akcia na webe a pod formulárom pribudne správa, či všetko prebehlo v poriadku.

Úprava akcie: otvorte ju v zozname [Issues](https://github.com/igormihal/mabjunga/issues), pri texte zvoľte Edit a prepíšte údaj pod nadpisom.
Zrušenie akcie: **Close issue**. Po poslednom dni sa akcia prestane zobrazovať sama.
Formulár funguje len majiteľovi a spolupracovníkom repozitára, od ostatných sa ignoruje (`.github/workflows/akcia.yml`).

Zapnutie webu: Settings → Pages → Deploy from a branch → `main` / root.
