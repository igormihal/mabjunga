import io, subprocess, akcia as A
L = {'Názov akcie': 'Skúška', 'Obrázok pozvánky': '<img src="https://github.com/user-attachments/assets/12345678-1234-1234-1234-123456789abc" />',
     'Termín': '1. 1. 2020', 'Posledný deň akcie': '1. 1. 2020', 'Kde sa akcia koná': 'Online', 'Adresa': '_No response_', 'Popis akcie': 'Skúška', 'Prihlasovanie': 'Google formulár'}
issue = {'title': 'Nová akcia', 'state': 'open', 'body': '\n\n'.join(f'### {k}\n\n{v}' for k, v in L.items())}
obr = open('assets/akcie/v-priestore-bytia.jpg', 'rb').read()
A.urllib.request.urlopen = lambda *a, **k: io.BytesIO(obr)
prave = A.api
def api(c, m='GET', **t):
    if c.startswith('issues'):
        print(m, c, t)
        return [] if 'comments' in c else issue
    r = prave(c, m, **t); print(m, c, r); return r
A.api = api
A.main(); print(subprocess.check_output(['git', 'show', '--stat', 'HEAD'], text=True))
issue['state'] = 'closed'
A.main(); print(subprocess.check_output(['git', 'show', '--stat', 'HEAD'], text=True))
