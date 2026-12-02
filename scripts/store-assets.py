# Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
"""
Gera as imagens da Microsoft Store a partir do ícone e das telas do manual do usuário.

  python scripts/store-assets.py

- build/appx/*.png: logotipos do pacote MSIX/AppX (usados pelo electron-builder no alvo "appx").
- docs/store/images/: logotipo 300x300 para a página da loja.
- docs/store/<idioma>/screenshots/: telas nos 20 idiomas (mínimo de 1366x768 exigido pela loja).
  Rode antes `npm run manual`, `npm run langpack -- <código>` (pacotes) e
  `npx tsx scripts/capture-store-languages.mts`, para as telas estarem atualizadas.

Requer Pillow (pip install pillow).
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ICON = ROOT / 'icone' / 'png' / 'icone-1024.png'
# Idiomas embutidos (telas em docs/manual/<idioma>/img) e pacotes de idioma (langpacks/<código>/manual/img,
# capturadas com o pacote instalado). A pasta docs/store/<código> usa o código do aplicativo; o mercado da
# Store de cada um está no docs/store/README.md.
BUILTIN = ['pt-BR', 'pt-PT', 'en', 'es', 'fr', 'de']
PACKS = ['it-IT', 'ja-JP', 'zh-CN', 'zh-TW', 'hi-IN', 'bn-BD', 'bn', 'id-ID', 'id', 'ur-PK', 'vi-VN', 'ru-RU', 'sw', 'nl']
LOCALES = BUILTIN + PACKS

# Telas da versão 1.2.0, na ordem da página da loja (a Store aceita até 10).
# 'src-languages' vem de scripts/capture-store-languages.mts (janela "Instalar um novo idioma").
SHOTS = [
    's01-main',              # tela principal
    'src-languages',         # 20 idiomas: instalação de um pacote
    's39-ribbon',            # faixa de opções
    's28-git-panel',         # Git, GitHub e GitLab
    's45-ssh-console',       # console SSH/Telnet
    's34-transfer-manager',  # Transferências (SFTP, FTPS, FTP)
    's37-csv-query',         # ferramentas de dados
    's44-html-preview',      # Exibir HTML
    's43-large-file',        # arquivos de até 4 GB
    's04-json-tree',         # JSON em árvore
]
# Telas parciais: vão centralizadas sobre um fundo, no tamanho exigido pela loja.
PARTIAL = ['s39-ribbon', 's34-transfer-manager', 's37-csv-query']

STORE_SIZE = (1920, 1080)  # 16:9, acima do mínimo de 1366x768
PURPLE_TOP = (139, 92, 246)
PURPLE_BOTTOM = (91, 43, 234)


def logo(size: int, canvas: tuple[int, int] | None = None, scale: float = 0.8) -> Image.Image:
    """Ícone centralizado num fundo transparente (canvas) com a margem indicada."""
    w, h = canvas or (size, size)
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    side = int(min(w, h) * scale)
    icon = Image.open(ICON).convert('RGBA').resize((side, side), Image.LANCZOS)
    out.paste(icon, ((w - side) // 2, (h - side) // 2), icon)
    return out


def appx_assets() -> None:
    target = ROOT / 'build' / 'appx'
    target.mkdir(parents=True, exist_ok=True)
    specs = {
        'StoreLogo.png': ((50, 50), 0.9),
        'Square44x44Logo.png': ((44, 44), 0.9),
        'Square71x71Logo.png': ((71, 71), 0.75),
        'Square150x150Logo.png': ((150, 150), 0.6),
        'Wide310x150Logo.png': ((310, 150), 0.6),
        'LargeTile.png': ((310, 310), 0.55),
    }
    for name, (canvas, scale) in specs.items():
        # Também a versão em dobro (scale-200), para telas de alta densidade.
        logo(0, canvas, scale).save(target / name)
        big = (canvas[0] * 2, canvas[1] * 2)
        logo(0, big, scale).save(target / name.replace('.png', '.scale-200.png'))
    print('build/appx: ok')


def gradient(size: tuple[int, int]) -> Image.Image:
    w, h = size
    img = Image.new('RGB', size)
    draw = ImageDraw.Draw(img)
    for y in range(h):
        t = y / max(1, h - 1)
        color = tuple(int(a + (b - a) * t) for a, b in zip(PURPLE_TOP, PURPLE_BOTTOM))
        draw.line([(0, y), (w, y)], fill=color)
    return img


def framed(shot: Image.Image) -> Image.Image:
    """Tela sobre fundo roxo com sombra, no tamanho da loja."""
    canvas = gradient(STORE_SIZE)
    max_w, max_h = int(STORE_SIZE[0] * 0.86), int(STORE_SIZE[1] * 0.86)
    ratio = min(max_w / shot.width, max_h / shot.height, 1.6)
    shot = shot.convert('RGB').resize((int(shot.width * ratio), int(shot.height * ratio)), Image.LANCZOS)
    x, y = (STORE_SIZE[0] - shot.width) // 2, (STORE_SIZE[1] - shot.height) // 2
    shadow = Image.new('RGBA', STORE_SIZE, (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle([x + 6, y + 14, x + shot.width + 6, y + shot.height + 14], 14, fill=(20, 10, 60, 120))
    canvas.paste(shadow.filter(ImageFilter.GaussianBlur(18)), (0, 0), shadow.filter(ImageFilter.GaussianBlur(18)))
    canvas.paste(shot, (x, y))
    return canvas


def screenshots() -> None:
    for loc in LOCALES:
        src = ROOT / ('langpacks' if loc in PACKS else 'docs/manual') / loc / ('manual/img' if loc in PACKS else 'img')
        out = ROOT / 'docs' / 'store' / loc / 'screenshots'
        out.mkdir(parents=True, exist_ok=True)
        for old in out.glob('[0-9][0-9]-*.png'):
            old.unlink()
        n = 0
        for name in SHOTS:
            file = out / 'src-languages.png' if name == 'src-languages' else src / f'{name}.png'
            if not file.exists():
                print(f'  falta {file}')
                continue
            n += 1
            shot = Image.open(file)
            img = framed(shot) if name in PARTIAL else shot.convert('RGB')
            img.save(out / f'{n:02d}-{name}.png', optimize=True)
        print(f'docs/store/{loc}/screenshots: {n} telas')


if __name__ == '__main__':
    appx_assets()
    images = ROOT / 'docs' / 'store' / 'images'
    images.mkdir(parents=True, exist_ok=True)
    logo(300, None, 0.9).save(images / 'logo-300x300.png')
    Image.open(ICON).convert('RGBA').resize((1080, 1080), Image.LANCZOS).save(images / 'logo-1080x1080.png')
    screenshots()
