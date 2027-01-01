"""Zapíše 3 najnovšie verejné videá z YouTube kanála do assets/videa.json. Spúšťa ho .github/workflows/videa.yml.

UULF = videá, UULV = živé vysielania. Videá len pre členov a Shorts v týchto zoznamoch nie sú.
"""
import json
import pathlib
import re
import sys
import time
import urllib.request
import xml.etree.ElementTree as ET

KANAL = '25sEVMv3YYKTMTih-9sgTA'
SUBOR = pathlib.Path('assets/videa.json')
NS = {'a': 'http://www.w3.org/2005/Atom', 'yt': 'http://www.youtube.com/xml/schemas/2015'}


def zoznam(druh):
    adresa = f'https://www.youtube.com/feeds/videos.xml?playlist_id={druh}{KANAL}'
    for pokus in range(4):
        try:
            with urllib.request.urlopen(adresa, timeout=20) as r:
                koren = ET.fromstring(r.read())
            break
        except Exception as e:
            chyba = e
            time.sleep(5 * (pokus + 1))
    else:
        raise RuntimeError(f'{druh}: {chyba}')
    return [{'id': e.findtext('yt:videoId', '', NS), 'nazov': e.findtext('a:title', '', NS).strip(),
             'datum': e.findtext('a:published', '', NS)} for e in koren.findall('a:entry', NS)]


try:
    videa = {v['id']: v for v in zoznam('UULF') + zoznam('UULV') if re.fullmatch(r'[\w-]{11}', v['id'])}
except RuntimeError as e:
    print(f'::warning::YouTube neodpovedal, na webe ostávajú doterajšie videá. {e}')
    sys.exit(1 if time.gmtime().tm_hour == 6 else 0)  # upozornenie e-mailom najviac raz denne
najnovsie = sorted(videa.values(), key=lambda v: v['datum'], reverse=True)[:3]
if len(najnovsie) < 3:
    sys.exit('Kanál vrátil menej ako 3 videá, nič nemením.')
for v in najnovsie:
    v['datum'] = v['datum'][:10]
SUBOR.write_text(json.dumps(najnovsie, ensure_ascii=False, indent=2) + '\n', 'utf-8')
print(SUBOR.read_text('utf-8'))
