# Studio Office + game studio, one step. / Stüdyo Ofisi + oyun stüdyosu, tek adım.
#   powershell -ExecutionPolicy Bypass -File .\kur.ps1 [-Lang tr|en]
param([ValidateSet('tr', 'en')][string]$Lang)
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
if (-not $Lang) {
    $answer = Read-Host 'Dil / Language: [1] Türkçe  [2] English'
    $Lang = if ($answer -match '^\s*(2|en)') { 'en' } else { 'tr' }
}
function Get-Text($tr, $en) { if ($Lang -eq 'en') { $en } else { $tr } }

foreach ($tool in 'node', 'npm', 'claude') {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
        throw (Get-Text "Eksik: '$tool'. Node.js 22+ (https://nodejs.org) ve Claude Code (https://code.claude.com) gerekli." "Missing: '$tool'. Node.js 22+ (https://nodejs.org) and Claude Code (https://code.claude.com) are required.")
    }
}
if ([int]((node --version) -replace '^v(\d+).*', '$1') -lt 22) { throw (Get-Text 'Node.js 22 ya da üstü gerekli.' 'Node.js 22 or newer is required.') }

Write-Host (Get-Text '1/4  Oyun stüdyosu' '1/4  Game studio')
& powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $root 'studyo\kur.ps1') -Lang $Lang
if ($LASTEXITCODE) { throw (Get-Text 'Stüdyo kurulumu başarısız.' 'Studio setup failed.') }

Push-Location -LiteralPath $root
try {
    Write-Host (Get-Text '2/4  Paketler (npm ci)' '2/4  Packages (npm ci)')
    npm ci --no-audit --no-fund
    if ($LASTEXITCODE) { throw (Get-Text 'npm ci başarısız.' 'npm ci failed.') }
    Write-Host (Get-Text '3/4  Kancalar (~/.claude/settings.json, yedeklenir)' '3/4  Hooks (~/.claude/settings.json, backed up)')
    node tools/install-hooks.mjs
    if ($LASTEXITCODE) { throw (Get-Text 'Kancalar kurulamadı.' 'Hooks could not be installed.') }
} finally { Pop-Location }

Write-Host (Get-Text '4/4  Masaüstü kısayolu' '4/4  Desktop shortcut')
# the office reads its language from here
$office = Join-Path $HOME '.claude\studyo-ofisi'
New-Item -ItemType Directory -Force -Path $office | Out-Null
Set-Content -LiteralPath (Join-Path $office 'lang') -Value $Lang -Encoding Ascii
$name = Get-Text 'Stüdyo Ofisi' 'Studio Office'
$folder = if ($env:STUDIO_SHORTCUT_DIR) { $env:STUDIO_SHORTCUT_DIR } else { [Environment]::GetFolderPath('Desktop') }
$link = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $folder "$name.lnk"))
$link.TargetPath = Join-Path $env:SystemRoot 'System32\wscript.exe'
$link.Arguments = '"' + (Join-Path $root 'baslat.vbs') + '"'
$link.WorkingDirectory = $root
$link.Save()
# a shortcut left by an earlier install in the other language
$other = Join-Path $folder ((Get-Text 'Studio Office' 'Stüdyo Ofisi') + '.lnk')
if ((Test-Path -LiteralPath $other) -and (New-Object -ComObject WScript.Shell).CreateShortcut($other).WorkingDirectory -eq $root) { Remove-Item -LiteralPath $other }

Write-Host ''
Write-Host (Get-Text "Hazır: masaüstündeki `"$name`" kısayolunu aç." "Done: open the `"$name`" desktop shortcut.")
