# Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
"""
Monta o vídeo de trailer da Microsoft Store (pt-BR, 1920x1080, H.264 + AAC, até 180 s).

Antes: npx tsx scripts/capture-features.mts pt-BR --trailer --scene=<cenas>  (grava dist/store-trailer/parts/)
Depois: python scripts/compose-trailer.py
Saída: dist/store-trailer/trailer-pt-BR.mp4 e, para o Git, docs/store/trailer/ (miniatura, legenda e descrição).
Requer Pillow e um ffmpeg completo (MEA_FFMPEG_FULL ou o do PATH).
"""
import json
import os
import shutil
import subprocess
import wave
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PARTS = ROOT / 'dist' / 'store-trailer' / 'parts'
OUT = ROOT / 'dist' / 'store-trailer'
DOCS = ROOT / 'docs' / 'store' / 'trailer'
WORK = OUT / 'work'
NARRATION = ROOT / 'scripts' / 'narration'
W, H, FPS = 1920, 1080, 30
MAX_TOTAL = 180.0
# Ordem do trailer: cartão de abertura, cenas gravadas e cartão de encerramento.
ORDER = ['intro', 'code', 'markdown', 'yourway', 'ai', 'api', 'git', 'gitlab', 'ssh', 'transfer', 'data', 'large', 'detach', 'languages', 'outro']
CARDS = {'intro': 7.0, 'outro': 8.0}
# Cenas longas cujo trecho principal fica no fim (data: a consulta SQL no CSV) andam mais rápido.
SPEED: dict[str, float] = {'data': 1.6}
# Cenas mostradas até o fim (o resultado aparece só no final).
FULL = {'data'}
# Trechos da gravação aproveitados (início, fim em segundos), quando a cena tem uma espera longa no meio.
CUTS = {'data': [(0.0, 4.5), (26.0, 37.5)]}
PURPLE = (106, 53, 242)
DEEP = (27, 20, 64)
FONT = 'C:/Windows/Fonts/segoeui.ttf'
FONT_BOLD = 'C:/Windows/Fonts/segoeuib.ttf'


def ffmpeg() -> str:
    for c in [os.environ.get('MEA_FFMPEG_FULL'), str(Path.home() / 'AppData/Local/hermes/tools/ffmpeg-9.0.1-win32-x64/bin/ffmpeg.exe'), 'ffmpeg']:
        if c and (Path(c).exists() or shutil.which(c)):
            return c
    raise SystemExit('ffmpeg completo não encontrado (defina MEA_FFMPEG_FULL).')


FF = ffmpeg()


def run(*args: str) -> None:
    subprocess.run([FF, '-loglevel', 'error', '-y', *args], check=True)


def wav_seconds(path: Path) -> float:
    with wave.open(str(path)) as w:
        return w.getnframes() / w.getframerate()


def tts(name: str, text: str) -> Path:
    """Fala uma frase com a voz pt-BR do Windows (scripts/narration/tts.ps1), com cache pelo texto."""
    out = WORK / f'{name}.wav'
    stamp = out.with_suffix('.txt')
    if out.exists() and stamp.exists() and stamp.read_text(encoding='utf8') == text:
        return out
    jobs = WORK / f'{name}-jobs.json'
    jobs.write_text(json.dumps([{'text': text, 'lang': 'pt-BR', 'out': str(out).replace('\\', '/')}]), encoding='utf8')
    subprocess.run(['powershell.exe', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', str(NARRATION / 'tts.ps1'), '-Jobs', str(jobs)], check=True, capture_output=True)
    stamp.write_text(text, encoding='utf8')
    return out


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(FONT_BOLD if bold else FONT, size)


def gradient() -> Image.Image:
    img = Image.new('RGB', (W, H), DEEP)
    px = img.load()
    for y in range(H):
        for x in range(0, W, 2):
            t = min(1.0, (x / W) * 0.6 + (1 - y / H) * 0.5)
            c = tuple(int(DEEP[i] + (PURPLE[i] - DEEP[i]) * t) for i in range(3))
            px[x, y] = c
            if x + 1 < W:
                px[x + 1, y] = c
    return img


def centered(draw: ImageDraw.ImageDraw, y: int, text: str, f: ImageFont.FreeTypeFont, fill=(255, 255, 255)) -> None:
    w = draw.textlength(text, font=f)
    draw.text(((W - w) / 2, y), text, font=f, fill=fill)


def logo(size: int) -> Image.Image:
    return Image.open(ROOT / 'docs/store/images/logo-1080x1080.png').convert('RGBA').resize((size, size), Image.LANCZOS)


def card(kind: str) -> Path:
    img = gradient()
    d = ImageDraw.Draw(img)
    lg = logo(220)
    img.paste(lg, ((W - 220) // 2, 230), lg)
    centered(d, 490, 'Meu Editor de Arquivos', font(96, True))
    if kind == 'intro':
        centered(d, 630, 'Leve, gratuito e completo para quem trabalha com texto e código', font(46), (225, 218, 255))
        centered(d, 720, 'Editor  ·  Markdown  ·  IA local  ·  APIs  ·  Git  ·  SSH  ·  20 idiomas', font(36), (190, 180, 240))
    else:
        centered(d, 630, 'Baixe grátis na Microsoft Store', font(60, True), (255, 255, 255))
        centered(d, 730, 'Windows 11  ·  também para Linux', font(40), (210, 200, 250))
    path = WORK / f'{kind}.png'
    img.save(path)
    return path


def thumbnail(shot: Path) -> Path:
    """Miniatura: o aplicativo em perspectiva sobre o fundo da marca, com o nome e a chamada."""
    img = gradient()
    app = Image.open(shot).convert('RGB').resize((1220, 686), Image.LANCZOS)
    shadow = Image.new('RGBA', (1260, 726), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle((20, 20, 1240, 706), 24, fill=(0, 0, 0, 150))
    shadow = shadow.filter(ImageFilter.GaussianBlur(18))
    img.paste(shadow, (660, 250), shadow)
    mask = Image.new('L', app.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, *app.size), 18, fill=255)
    img.paste(app, (670, 260), mask)
    d = ImageDraw.Draw(img)
    lg = logo(150)
    img.paste(lg, (110, 200), lg)
    d.text((110, 380), 'Meu Editor', font=font(92, True), fill='white')
    d.text((110, 480), 'de Arquivos', font=font(92, True), fill='white')
    d.text((110, 620), 'Editor, Markdown, IA local,', font=font(40), fill=(225, 218, 255))
    d.text((110, 670), 'APIs, Git, SSH e 20 idiomas', font=font(40), fill=(225, 218, 255))
    d.rounded_rectangle((110, 780, 540, 860), 40, fill='white')
    d.text((150, 795), 'Grátis para Windows', font=font(38, True), fill=PURPLE)
    path = OUT / 'thumbnail-pt-BR.png'
    img.save(path)
    return path


def vtt_time(sec: float) -> str:
    ms = round(sec * 1000)
    return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d}.{ms % 1000:03d}'


def main() -> None:
    WORK.mkdir(parents=True, exist_ok=True)
    lines = json.loads((NARRATION / 'trailer.json').read_text(encoding='utf8'))
    segments: list[Path] = []
    cues: list[tuple[float, Path, str, float]] = []
    t = 0.0
    for name in ORDER:
        text = lines[name][0]
        if name in CARDS:
            wav = tts(name, text)
            secs = wav_seconds(wav)
            dur = max(CARDS[name], secs + 1.6)
            seg = WORK / f'{name}.mp4'
            run('-loop', '1', '-framerate', str(FPS), '-t', f'{dur:.3f}', '-i', str(card(name)),
                '-vf', f'fade=t=in:d=0.6,fade=t=out:st={dur - 0.6:.3f}:d=0.6,format=yuv420p',
                '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-r', str(FPS), str(seg))
            cues.append((t + 0.8, wav, text, secs))
        else:
            meta = json.loads((PARTS / f'{name}.json').read_text(encoding='utf8'))
            cuts = CUTS.get(name)
            raw = sum(b - a for a, b in cuts) if cuts else float(meta['total'])
            cue = meta['cues'][0]
            secs = float(cue['seconds'])
            # Acelera as cenas longas (até 2,2x) e corta o resto, sempre deixando a frase terminar.
            speed = SPEED.get(name) or min(2.2, max(1.0, raw / (secs + 3.0)))
            at = float(cue['at']) / speed
            dur = raw / speed if name in FULL else min(raw / speed, max(at + secs + 1.3, 8.0))
            pad = max(0.0, at + secs + 1.0 - raw / speed)
            dur = max(dur, at + secs + 1.0)
            seg = WORK / f'{name}.mp4'
            pre = ''.join(f'[0:v]trim={a}:{b},setpts=PTS-STARTPTS[p{i}];' for i, (a, b) in enumerate(cuts)) + ''.join(f'[p{i}]' for i in range(len(cuts))) + f'concat=n={len(cuts)}:v=1[c];[c]' if cuts else '[0:v]'
            vf = pre + (f'setpts=PTS/{speed:.4f},tpad=stop_mode=clone:stop_duration={pad + 0.1:.3f},'
                  f'scale={W}:{H}:flags=lanczos,fps={FPS},trim=duration={dur:.3f},'
                  f'fade=t=in:d=0.35,fade=t=out:st={dur - 0.35:.3f}:d=0.35,format=yuv420p[v]')
            run('-i', str(PARTS / f'{name}.webm'), '-filter_complex', vf, '-map', '[v]', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', str(seg))
            cues.append((t + at, Path(cue['wav']), text, secs))
        segments.append(seg)
        print(f'{name:10s} {dur:5.1f} s')
        t += dur
    print(f'total     {t:5.1f} s')
    if t > MAX_TOTAL:
        raise SystemExit(f'O trailer passou de {MAX_TOTAL:.0f} s.')

    concat = WORK / 'concat.txt'
    concat.write_text(''.join(f"file '{s.as_posix()}'\n" for s in segments), encoding='utf8')
    video = WORK / 'video.mp4'
    run('-f', 'concat', '-safe', '0', '-i', str(concat), '-c', 'copy', str(video))

    inputs: list[str] = ['-i', str(video)]
    for _, wav, _, _ in cues:
        inputs += ['-i', str(wav)]
    delays = ';'.join(f'[{i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={round(c[0] * 1000)}:all=1[a{i}]' for i, c in enumerate(cues))
    mix = ''.join(f'[a{i}]' for i in range(len(cues)))
    final = OUT / 'trailer-pt-BR.mp4'
    run(*inputs, '-filter_complex', f'{delays};{mix}amix=inputs={len(cues)}:normalize=0:duration=longest,apad[aout]',
        '-map', '0:v', '-map', '[aout]', '-shortest', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', str(final))

    vtt = ['WEBVTT', '']
    for i, (at, _, text, secs) in enumerate(cues, 1):
        vtt += [str(i), f'{vtt_time(at)} --> {vtt_time(at + secs)}', text, '']
    DOCS.mkdir(parents=True, exist_ok=True)
    (DOCS / 'trailer-pt-BR.vtt').write_text('\n'.join(vtt), encoding='utf8')

    shot = WORK / 'thumb-frame.png'
    run('-ss', '1.5', '-i', str(WORK / 'yourway.mp4'), '-frames:v', '1', str(shot))
    shutil.copyfile(thumbnail(shot), DOCS / 'thumbnail-pt-BR.png')
    print('ok', final, f'{final.stat().st_size / 1048576:.1f} MB')


if __name__ == '__main__':
    main()
