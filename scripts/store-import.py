# Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
"""
Gera a pasta de importação das listagens da Microsoft Store (Partner Center → Listagens da Store →
Importar/exportar listagens → "Importar pasta") a partir de docs/store/<código>/listing.md e screenshots/.

  python scripts/store-import.py

Saída: dist/partner-center-import/ (listings.csv + images/<mercado>/NN.png) e
dist/partner-center-import.zip. Uma cópia do CSV fica em docs/store/partner-center-import/listings.csv.

CSV em UTF-8 com BOM; colunas Field, ID, Type (Type), default e uma por mercado (código em minúsculas).
Caminhos das imagens relativos à pasta importada, começando pelo nome dela.
"""
import csv
import re
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NAME = 'partner-center-import'
OUT = ROOT / 'dist' / NAME

# Pasta de docs/store → mercado da Store. "id" é igual a "id-ID" e não entra (a Store só tem id-ID).
MARKETS = {
    'pt-BR': 'pt-br', 'pt-PT': 'pt-pt', 'en': 'en-us', 'es': 'es-es', 'fr': 'fr-fr', 'de': 'de-de',
    'it-IT': 'it-it', 'ja-JP': 'ja-jp', 'zh-CN': 'zh-cn', 'zh-TW': 'zh-tw', 'hi-IN': 'hi-in',
    'bn-BD': 'bn-bd', 'bn': 'bn-in', 'id-ID': 'id-id', 'ur-PK': 'ur-pk', 'vi-VN': 'vi-vn',
    'ru-RU': 'ru-ru', 'sw': 'sw-ke', 'nl': 'nl-nl',
}
DEFAULT = 'pt-BR'
DEV = 'Diego Mendes Rodrigues'
LIMITS = {'Description': 10000, 'ReleaseNotes': 1500, 'Title': 256, 'Feature': 200, 'SearchTerm': 30, 'Caption': 200}


def parse(folder: str) -> dict:
    """listing.md: 7 seções na ordem nome, descrição, novidades, recursos, termos, legendas, informações."""
    text = (ROOT / 'docs' / 'store' / folder / 'listing.md').read_text(encoding='utf-8')
    parts = re.split(r'^## .*$', text, flags=re.M)[1:]
    assert len(parts) == 7, f'{folder}: esperava 7 seções, achei {len(parts)}'
    body = [p.strip() for p in parts]
    features = [l[2:].strip() for l in body[3].splitlines() if l.startswith('- ')]
    terms = [t.strip() for t in re.split(r'[;；،]', body[4].strip()) if t.strip()]
    captions = [re.sub(r'^\d+[.．]\s*', '', l).strip() for l in body[5].splitlines() if re.match(r'^\d+[.．]', l)]
    copyright_ = next((l.lstrip('- ').split(':', 1)[-1].split('：', 1)[-1].strip() for l in body[6].splitlines() if '©' in l), '')
    shots = sorted((ROOT / 'docs' / 'store' / folder / 'screenshots').glob('[0-9][0-9]-*.png'))
    data = {
        'Title': body[0], 'Description': body[1], 'ReleaseNotes': body[2], 'features': features,
        'terms': terms, 'captions': captions, 'copyright': copyright_, 'shots': shots,
    }
    check(folder, data)
    return data


def check(folder: str, d: dict) -> None:
    errs = []
    for k in ('Description', 'ReleaseNotes', 'Title'):
        if len(d[k]) > LIMITS[k]:
            errs.append(f'{k} com {len(d[k])} caracteres')
    if len(d['features']) > 20:
        errs.append('mais de 20 recursos')
    errs += [f'recurso longo: {f[:40]}' for f in d['features'] if len(f) > LIMITS['Feature']]
    if len(d['terms']) > 7:
        errs.append('mais de 7 termos')
    errs += [f'termo longo: {t}' for t in d['terms'] if len(t) > LIMITS['SearchTerm']]
    errs += [f'legenda longa: {c[:40]}' for c in d['captions'] if len(c) > LIMITS['Caption']]
    if len(d['shots']) != 10 or len(d['captions']) != 10:
        errs.append(f"{len(d['shots'])} telas e {len(d['captions'])} legendas")
    if errs:
        raise SystemExit(f'{folder}: ' + '; '.join(errs))


def main() -> None:
    shutil.rmtree(OUT, ignore_errors=True)
    OUT.mkdir(parents=True)
    data = {f: parse(f) for f in MARKETS}
    codes = list(MARKETS)
    rows: list[list[str]] = []

    def text_row(field: str, values: dict) -> None:
        rows.append([field, str(len(rows) + 1), 'Text', values.get(DEFAULT, '')] + [values.get(c, '') for c in codes])

    def all_(key):
        return {c: data[c][key] for c in codes}

    text_row('Description', all_('Description'))
    text_row('ReleaseNotes', all_('ReleaseNotes'))
    text_row('Title', all_('Title'))
    for f in ('ShortTitle', 'SortTitle', 'VoiceTitle', 'ShortDescription'):
        text_row(f, {})
    text_row('DevStudio', {c: DEV for c in codes})
    text_row('CopyrightTrademarkInformation', all_('copyright'))
    text_row('AdditionalLicenseTerms', {})
    for i in range(20):
        text_row(f'Feature{i + 1}', {c: (data[c]['features'][i] if i < len(data[c]['features']) else '') for c in codes})
    for i in range(7):
        text_row(f'SearchTerm{i + 1}', {c: (data[c]['terms'][i] if i < len(data[c]['terms']) else '') for c in codes})
    paths: dict[str, list[str]] = {}
    for c in codes:
        target = OUT / 'images' / MARKETS[c]
        target.mkdir(parents=True)
        paths[c] = []
        for n, shot in enumerate(data[c]['shots'], 1):
            shutil.copy2(shot, target / f'{n:02d}.png')
            paths[c].append(f'{NAME}/images/{MARKETS[c]}/{n:02d}.png')
    for i in range(10):
        values = {c: paths[c][i] for c in codes}
        rows.append([f'DesktopScreenshot{i + 1}', str(len(rows) + 1), 'Relative path (or URL to file in Partner Center)', values[DEFAULT]] + [values[c] for c in codes])
        text_row(f'DesktopScreenshotCaption{i + 1}', {c: data[c]['captions'][i] for c in codes})
    logo = OUT / 'images' / 'logo-300x300.png'
    shutil.copy2(ROOT / 'docs' / 'store' / 'images' / 'logo-300x300.png', logo)
    rows.append(['StoreLogo300x300', str(len(rows) + 1), 'Relative path (or URL to file in Partner Center)', f'{NAME}/images/logo-300x300.png'] + [f'{NAME}/images/logo-300x300.png'] * len(codes))

    header = ['Field', 'ID', 'Type (Type)', 'default'] + [MARKETS[c] for c in codes]
    for dest in (OUT / 'listings.csv', ROOT / 'docs' / 'store' / NAME / 'listings.csv'):
        dest.parent.mkdir(parents=True, exist_ok=True)
        with dest.open('w', encoding='utf-8-sig', newline='') as fh:
            w = csv.writer(fh, quoting=csv.QUOTE_MINIMAL)
            w.writerow(header)
            w.writerows(rows)

    # Conferência: relê o CSV, mesmas colunas em todas as linhas e imagens existentes.
    with (OUT / 'listings.csv').open(encoding='utf-8-sig', newline='') as fh:
        back = list(csv.reader(fh))
    assert all(len(r) == len(header) for r in back), 'linhas com colunas a mais ou a menos'
    for r in back[1:]:
        if r[2].startswith('Relative path'):
            for p in r[3:]:
                assert (OUT.parent / p).is_file(), f'imagem inexistente: {p}'

    zpath = ROOT / 'dist' / f'{NAME}.zip'
    with zipfile.ZipFile(zpath, 'w', zipfile.ZIP_DEFLATED) as z:
        for f in sorted(OUT.rglob('*')):
            if f.is_file():
                z.write(f, f.relative_to(OUT.parent).as_posix())
    print(f'{len(back) - 1} linhas x {len(header)} colunas ({len(codes)} mercados); {zpath}')


if __name__ == '__main__':
    main()
