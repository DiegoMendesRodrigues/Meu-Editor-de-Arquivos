# Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
# Narração dos vídeos do site com as vozes do próprio Windows (rodar no Windows PowerShell 5.1, que carrega o WinRT).
# Entrada: arquivo JSON com [{ "text": "...", "lang": "pt-BR", "out": "C:\\...\\01.wav" }, ...].
# Usa as vozes OneCore (Windows.Media.SpeechSynthesis, mais naturais); sem voz OneCore do idioma, a voz Desktop
# (System.Speech); sem nenhuma, a voz em inglês. Escreve no stdout "lang<TAB>voz" de cada voz usada.
param([Parameter(Mandatory = $true)][string]$Jobs)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
Add-Type -AssemblyName System.Speech
[Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media, ContentType = WindowsRuntime] | Out-Null
[Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType = WindowsRuntime] | Out-Null

$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
} | Select-Object -First 1
function Await($op, [Type]$type) {
    $task = $asTask.MakeGenericMethod($type).Invoke($null, @($op))
    $task.Wait() | Out-Null
    $task.Result
}

# Vozes preferidas por idioma (as mais naturais entre as do Windows).
$preferred = @{ 'pt-BR' = 'Maria'; 'pt-PT' = 'Helia'; 'es' = 'Laura'; 'fr' = 'Julie'; 'de' = 'Katja'; 'en' = 'Aria' }
$culture = @{ 'pt-BR' = 'pt-BR'; 'pt-PT' = 'pt-PT'; 'es' = 'es-ES'; 'fr' = 'fr-FR'; 'de' = 'de-DE'; 'en' = 'en-US' }

$oneCore = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices
$desktop = (New-Object System.Speech.Synthesis.SpeechSynthesizer).GetInstalledVoices() | ForEach-Object { $_.VoiceInfo }

function Pick-Voice([string]$lang) {
    $c = $culture[$lang]
    $v = $oneCore | Where-Object { $_.Language -eq $c -and $_.DisplayName -like "*$($preferred[$lang])*" } | Select-Object -First 1
    if (-not $v) { $v = $oneCore | Where-Object { $_.Language -eq $c } | Select-Object -First 1 }
    if ($v) { return @{ kind = 'onecore'; voice = $v; name = $v.DisplayName } }
    $d = $desktop | Where-Object { $_.Culture.Name -eq $c } | Select-Object -First 1
    if ($d) { return @{ kind = 'desktop'; voice = $d; name = $d.Name } }
    if ($lang -ne 'en') { $r = Pick-Voice 'en'; $r.fallback = $true; return $r }
    throw "Nenhuma voz em inglês instalada."
}

$cache = @{}
$list = Get-Content -Raw -Encoding UTF8 $Jobs | ConvertFrom-Json
foreach ($job in $list) {
    if (-not $cache.ContainsKey($job.lang)) {
        $cache[$job.lang] = Pick-Voice $job.lang
        $p = $cache[$job.lang]
        Write-Output ("{0}`t{1}`t{2}" -f $job.lang, $p.name, $(if ($p.fallback) { 'fallback' } else { 'ok' }))
    }
    $p = $cache[$job.lang]
    New-Item -ItemType Directory -Force (Split-Path $job.out) | Out-Null
    if ($p.kind -eq 'onecore') {
        $s = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
        $s.Voice = $p.voice
        $s.Options.SpeakingRate = 1.0
        $stream = Await ($s.SynthesizeTextToStreamAsync($job.text)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
        $reader = New-Object Windows.Storage.Streams.DataReader($stream.GetInputStreamAt(0))
        $size = [uint32]$stream.Size
        Await ($reader.LoadAsync($size)) ([uint32]) | Out-Null
        $bytes = New-Object byte[] $size
        $reader.ReadBytes($bytes)
        [IO.File]::WriteAllBytes($job.out, $bytes)
        $reader.Dispose(); $stream.Dispose(); $s.Dispose()
    } else {
        $s = New-Object System.Speech.Synthesis.SpeechSynthesizer
        $s.SelectVoice($p.voice.Name)
        $s.SetOutputToWaveFile($job.out)
        $s.Speak($job.text)
        $s.Dispose()
    }
}
