"""Prenesie akciu z formulára (GitHub issue) na web. Spúšťa ho .github/workflows/akcia.yml.

Otvorené issue = akcia je na webe, upravené = zmení sa, zatvorené alebo zmazané = zmizne.
"""
import datetime
import hashlib
import io
import json
import os
import pathlib
import re
import subprocess
import sys
import time
import urllib.request

from PIL import Image, ImageOps

REPO = os.environ.get('GITHUB_REPOSITORY', '')
CISLO = int(os.environ.get('CISLO', 0))
JSON = pathlib.Path('assets/akcie.json')
OBRAZKY = pathlib.Path('assets/akcie')
WEB = 'https://igormihal.github.io/mabjunga/#akcie'
EMAIL = 'mab.junga@gmail.com'
ZNACKA = '<!-- akcia-na-web -->'
POLIA = ['Názov akcie', 'Obrázok pozvánky', 'Krátky podnadpis', 'Termín', 'Posledný deň akcie', 'Kde sa akcia koná',
         'Adresa', 'Cena', 'Popis akcie', 'Prihlasovanie', 'E-mail na prihlášky']
PRILOHA = re.compile(r'https://github\.com/user-attachments/assets/[0-9a-fA-F-]{36}')


class Chyba(Exception):
    """Chyba vo vyplnení, text sa ukáže človeku."""


def polia(telo):
    hodnoty, teraz = {}, None
    for riadok in (telo or '').replace('\r\n', '\n').split('\n'):
        nadpis = riadok[4:].strip() if riadok.startswith('### ') else None
        if nadpis in POLIA:
            teraz = nadpis
            hodnoty[teraz] = []
        elif teraz:
            hodnoty[teraz].append(riadok)
    texty = {k: '\n'.join(v).strip() for k, v in hodnoty.items()}
    return {k: '' if v.startswith('_No response_') else v for k, v in texty.items()}


def datum(text):
    m = re.fullmatch(r'(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})\.?', text.strip())
    try:
        return datetime.date(int(m[3]), int(m[2]), int(m[1])).isoformat()
    except (TypeError, ValueError):
        raise Chyba(f'**Posledný deň akcie** má byť jeden dátum v tvare 16. 1. 2027, teraz je tam „{text}“.')


def udaje(p):
    """Skontroluje formulár a vráti (akcia bez obrázka, adresa obrázka)."""
    for k in ('Názov akcie', 'Termín', 'Posledný deň akcie', 'Popis akcie'):
        if not p.get(k):
            raise Chyba(f'Chýba **{k}**.')
    obrazok = PRILOHA.search(p.get('Obrázok pozvánky', ''))
    if not obrazok:
        raise Chyba('V poli **Obrázok pozvánky** nie je nahraný obrázok. Pretiahnite ho tam a počkajte, kým sa nahrá.')
    online = p.get('Kde sa akcia koná') == 'Online'
    adresa = ' '.join(p.get('Adresa', '').split())
    if not online and not adresa:
        raise Chyba('Chýba **Adresa**. Ak je akcia online, vyberte pri „Kde sa akcia koná“ možnosť Online.')
    a = {'issue': CISLO, 'nazov': ' '.join(p['Názov akcie'].split()), 'podnadpis': p.get('Krátky podnadpis', ''),
         'termin': [r.strip() for r in p['Termín'].split('\n') if r.strip()],
         'miesto': adresa or 'Online'}
    if not online:
        a['adresa'] = adresa
    a['cena'] = p.get('Cena', '')
    a['popis'] = [' '.join(o.split()) for o in re.split(r'\n\s*\n', p['Popis akcie']) if o.strip()]
    a['koniec'] = datum(p['Posledný deň akcie'])
    a['email'] = p.get('E-mail na prihlášky') or EMAIL
    if not re.fullmatch(r'[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+', a['email']):
        raise Chyba(f'**E-mail na prihlášky** nevyzerá správne: „{a["email"]}“.')
    if p.get('Prihlasovanie') == 'E-mailom':
        a['lenEmail'] = True
    elif p.get('Prihlasovanie') == 'Zatvorené':
        a['uzavrete'] = True
    return a, obrazok[0]


def zmensi(data):
    try:
        i = ImageOps.exif_transpose(Image.open(io.BytesIO(data)))
        i.load()
    except Exception:
        raise Chyba('Obrázok sa nepodarilo otvoriť. Skúste ho nahrať ako JPG alebo PNG.')
    if i.mode != 'RGB':
        i = i.convert('RGBA')
        podklad = Image.new('RGB', i.size, 'white')
        podklad.paste(i, mask=i.getchannel('A'))
        i = podklad
    i.thumbnail((1400, 1400), Image.LANCZOS)
    von = io.BytesIO()
    i.save(von, 'JPEG', quality=85, optimize=True, progressive=True)
    return von.getvalue(), i.size


def zapis(akcia, jpg):
    """Zapíše akciu do súborov (akcia=None ju odstráni)."""
    zoznam = [x for x in json.loads(JSON.read_text('utf-8')) if x.get('issue') != CISLO]
    for stary in OBRAZKY.glob(f'akcia-{CISLO}-*.jpg'):
        stary.unlink()
    if akcia:
        (OBRAZKY / akcia['obrazok']).write_bytes(jpg)
        zoznam.append(akcia)
    JSON.write_text(json.dumps(zoznam, ensure_ascii=False, indent=2) + '\n', 'utf-8')


def api(cesta, metoda='GET', **telo):
    r = subprocess.run(['gh', 'api', f'repos/{REPO}/{cesta}', '-X', metoda] + (['--input', '-'] if telo else []),
                       input=json.dumps(telo) if telo else None, capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(f'{metoda} {cesta}: {r.stderr.strip()}')
    return json.loads(r.stdout) if r.stdout.strip() else None


def git(*a):
    return subprocess.run(['git', *a], check=True, capture_output=True, text=True).stdout


def uloz(akcia, jpg, sprava):
    """Zapíše, odošle a spustí zverejnenie. Vráti False, ak sa nič nezmenilo."""
    git('config', 'user.name', 'github-actions[bot]')
    git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com')
    for pokus in range(5):
        git('fetch', '-q', 'origin', 'main')
        git('reset', '-q', '--hard', 'FETCH_HEAD')
        zapis(akcia, jpg)
        git('add', '-A', 'assets')
        if not git('status', '--porcelain'):
            return False
        git('commit', '-qm', sprava)
        if subprocess.run(['git', 'push', '-q', 'origin', 'HEAD:main']).returncode == 0:
            api('pages/builds', 'POST')
            return True
        time.sleep(3 * (pokus + 1))
    raise RuntimeError('push sa nepodaril')


def odpovedz(text):
    text = f'{ZNACKA}\n{text}'
    for k in api(f'issues/{CISLO}/comments?per_page=100'):
        if k['user']['login'] == 'github-actions[bot]' and k['body'].startswith(ZNACKA):
            api(f'issues/comments/{k["id"]}', 'PATCH', body=text)
            return
    api(f'issues/{CISLO}/comments', 'POST', body=text)


def main():
    try:
        issue = api(f'issues/{CISLO}')
    except RuntimeError as e:
        if 'HTTP 404' not in str(e) and 'HTTP 410' not in str(e):
            raise
        uloz(None, None, f'Akcia #{CISLO} odstránená')
        return
    p = polia(issue['body'])
    if 'Posledný deň akcie' not in p:
        print('Nie je to formulár akcie.')
        return
    if issue['state'] == 'closed':
        if uloz(None, None, f'Akcia #{CISLO} odstránená'):
            odpovedz('Akcia je stiahnutá z webu. Ak ju chcete vrátiť, stlačte **Reopen issue**.')
        return
    try:
        akcia, adresa = udaje(p)
        with urllib.request.urlopen(adresa, timeout=60) as r:
            jpg, (akcia['sirka'], akcia['vyska']) = zmensi(r.read())
    except Chyba as e:
        odpovedz(f'⚠️ Akcia sa na web nedostala. {e}\n\nOpravte to vo formulári hore (tri bodky → **Edit** → **Save**), skúsi sa to znova samo.')
        sys.exit(1)
    akcia['obrazok'] = f'akcia-{CISLO}-{hashlib.sha256(jpg).hexdigest()[:8]}.jpg'
    uloz(akcia, jpg, f'Akcia #{CISLO} na webe')
    if issue['title'] != akcia['nazov']:
        api(f'issues/{CISLO}', 'PATCH', title=akcia['nazov'])
    skoncila = akcia['koniec'] < datetime.date.today().isoformat()
    odpovedz(('⚠️ Posledný deň akcie už bol, preto sa na webe nezobrazí. Skontrolujte dátum.' if skoncila else
              f'✅ Akcia je uložená, do 2 minút ju uvidíte na [webe]({WEB}).') +
             '\n\nÚprava: tri bodky pri formulári hore → **Edit**. Stiahnutie z webu: **Close issue**.')


if __name__ == '__main__':
    main()
