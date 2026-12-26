# Oyun Studyosu kurulumu (Windows PowerShell). ASCII only on purpose.
#   powershell -ExecutionPolicy Bypass -File .\kur.ps1
#   ... -Lang tr|en      (kurulum dili / install language)
#   ... -GeriYukle -Yedek "<deneyim paketi ya da yedek zip>"
param([switch]$GeriYukle, [string]$Yedek, [ValidateSet('tr', 'en')][string]$Lang)
$ErrorActionPreference = 'Stop'
$src = $PSScriptRoot
if ($env:CLAUDE_CONFIG_DIR) { $dst = $env:CLAUDE_CONFIG_DIR } else { $dst = Join-Path $HOME '.claude' }
if (-not (Test-Path -LiteralPath (Join-Path $src 'agents'))) { throw "agents klasoru yok: betigi paketin icinden calistirin." }
if ($GeriYukle -and (-not $Yedek -or -not (Test-Path -LiteralPath $Yedek))) { throw "-Yedek ile var olan bir zip verin." }
$langFile = Join-Path $dst 'studyo-ofisi\lang'
$memory = Join-Path $dst 'CLAUDE.md'
$installed = (Test-Path -LiteralPath $memory) -and [System.IO.File]::ReadAllText($memory).Contains('OYUN-STUDYOSU:BASLA')
$before = ''
if (Test-Path -LiteralPath $langFile) { $before = (Get-Content -LiteralPath $langFile -Raw).Trim() } elseif ($installed) { $before = 'tr' }
if (-not $Lang) {
    if ($before) { $Lang = $before }
    else { $Lang = if ((Read-Host 'Dil / Language: [1] Turkce  [2] English') -match '^\s*(2|en)') { 'en' } else { 'tr' } }
}
$english = Join-Path $src 'en'
function Get-Text($tr, $en) { if ($Lang -eq 'en') { $en } else { $tr } }
$backup = Join-Path (Join-Path $dst 'backups') ('oyun-studyosu-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Force -Path $dst, $backup | Out-Null

# Mevcut dosyalarin tam yedegi, sonra kopyalama (ayni adli dosyalar guncellenir, digerleri durur).
foreach ($p in @('CLAUDE.md', 'studyo-kurallari', 'agents', 'skills', 'studyo-kit', 'studyo-araclar', 'agent-memory')) {
    $t = Join-Path $dst $p
    if (Test-Path -LiteralPath $t) { Copy-Item -LiteralPath $t -Destination $backup -Recurse -Force }
}
foreach ($d in @('studyo-kurallari', 'agents', 'skills', 'studyo-kit', 'studyo-araclar')) {
    $t = Join-Path $dst $d
    New-Item -ItemType Directory -Force -Path $t | Out-Null
    # English: its own command folders; everything else is the base set with the translated files on top
    if (-not ($Lang -eq 'en' -and $d -eq 'skills')) { Copy-Item -Path (Join-Path (Join-Path $src $d) '*') -Destination $t -Recurse -Force }
    $over = Join-Path $english $d
    if ($Lang -eq 'en' -and (Test-Path -LiteralPath $over)) { Copy-Item -Path (Join-Path $over '*') -Destination $t -Recurse -Force }
}
# language changed: take the other language's commands away (they are in the backup)
if ($installed -and $before -ne $Lang) {
    $old = if ($before -eq 'en') { Join-Path $english 'skills' } else { Join-Path $src 'skills' }
    foreach ($s in Get-ChildItem -LiteralPath $old -Directory) {
        $t = Join-Path (Join-Path $dst 'skills') $s.Name
        if (Test-Path -LiteralPath $t) { Remove-Item -LiteralPath $t -Recurse -Force }
    }
}

# the user's own settings and preferences survive an update
foreach ($f in @('ayarlar.md', 'tercihler.md')) {
    $keep = Join-Path $backup (Join-Path 'studyo-kurallari' $f)
    if (-not (Test-Path -LiteralPath $keep)) { continue }
    # an untouched template is replaced, so it follows the chosen language
    $text = [System.IO.File]::ReadAllText($keep).Replace("`r", '')
    $untouched = foreach ($base in $src, $english) { [System.IO.File]::ReadAllText((Join-Path $base "studyo-kurallari\$f")).Replace("`r", '') -ceq $text }
    if ($untouched -notcontains $true) { Copy-Item -LiteralPath $keep -Destination (Join-Path $dst 'studyo-kurallari') -Force }
}

$utf8 = New-Object System.Text.UTF8Encoding($false)
$studio = [System.IO.File]::ReadAllText((Join-Path $(if ($Lang -eq 'en') { $english } else { $src }) 'CLAUDE.md'), [System.Text.Encoding]::UTF8)
$begin = '<!-- OYUN-STUDYOSU:BASLA -->'
$end = '<!-- OYUN-STUDYOSU:BITIR -->'
$block = $begin + "`n" + $studio.Trim() + "`n" + $end
$own = ''
if (Test-Path -LiteralPath $memory) { $own = [System.IO.File]::ReadAllText($memory, [System.Text.Encoding]::UTF8) }
$pattern = '(?s)' + [regex]::Escape($begin) + '.*?' + [regex]::Escape($end)
if ([regex]::IsMatch($own, $pattern)) { $own = [regex]::Replace($own, $pattern, { $block }) }
elseif ($own.Trim()) { $own = $own.TrimEnd() + "`n`n" + $block + "`n" }
else { $own = $block + "`n" }
[System.IO.File]::WriteAllText($memory, $own, $utf8)

if ($GeriYukle) {
    # a shared package may only bring experience: memories and game playbooks, no rules or scripts
    $tmp = Join-Path ([System.IO.Path]::GetTempPath()) ('studyo-' + [guid]::NewGuid().ToString('N'))
    Expand-Archive -LiteralPath $Yedek -DestinationPath $tmp -Force
    foreach ($d in @('agent-memory', 'studyo-kit\oyun-kitaplari')) {
        $from = Join-Path $tmp $d
        if (Test-Path -LiteralPath $from) {
            $to = Join-Path $dst $d
            New-Item -ItemType Directory -Force -Path $to | Out-Null
            Copy-Item -Path (Join-Path $from '*') -Destination $to -Recurse -Force
        }
    }
    Remove-Item -LiteralPath $tmp -Recurse -Force
    Write-Host (Get-Text "Deneyim yuklendi (yalniz hafizalar ve oyun kitaplari): $Yedek" "Experience restored (memories and game playbooks only): $Yedek")
}
New-Item -ItemType Directory -Force -Path (Split-Path -Parent $langFile) | Out-Null
Set-Content -LiteralPath $langFile -Value $Lang -Encoding Ascii
Write-Host (Get-Text "Kurulum tamam. Onceki dosyalarin yedegi: $backup" "Setup complete. Backup of earlier files: $backup")
Write-Host (Get-Text "Claude Code'u yeniden baslatin, /model ile modelinizi secin (oneri: Sonnet). Once /studyo-ayar, sonra bir oyun klasorunde /yeni-oyun yazin." "Restart Claude Code and pick your model with /model (suggestion: Sonnet). First /studio-settings, then /new-game in a game folder.")
