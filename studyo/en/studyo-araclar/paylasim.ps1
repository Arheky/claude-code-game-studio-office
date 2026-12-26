# Game Studio - preparing experience for sharing (Windows). ASCII only on purpose.
#   paylasim.ps1 -Hazirla              copy, then strip personal sections and files
#   paylasim.ps1 -Paketle [-Hedef dir] after review, make the archive

param([switch]$Hazirla, [switch]$Paketle, [string]$Hedef)

$ErrorActionPreference = 'Stop'

if ($env:CLAUDE_CONFIG_DIR) { $claude = $env:CLAUDE_CONFIG_DIR } else { $claude = Join-Path $HOME '.claude' }
$tmp = Join-Path $claude 'studyo-paylasim'
$utf8 = New-Object System.Text.UTF8Encoding($false)
$secenek = [System.Text.RegularExpressions.RegexOptions]'IgnoreCase, CultureInvariant'
$kisiselBaslik = '^#{1,6}\s+(ki(s|\u015f)isel|personal)'

function Remove-PersonalSections([string]$path) {
    $lines = [System.IO.File]::ReadAllLines($path, [System.Text.Encoding]::UTF8)
    $out = New-Object System.Collections.Generic.List[string]
    $skip = 0
    foreach ($line in $lines) {
        $m = [regex]::Match($line, '^(#{1,6})\s')
        if ($m.Success) {
            $level = $m.Groups[1].Value.Length
            if ($skip -gt 0 -and $level -le $skip) { $skip = 0 }
            if ($skip -eq 0 -and [regex]::IsMatch($line, $kisiselBaslik, $secenek)) { $skip = $level; continue }
        }
        if ($skip -eq 0) { $out.Add($line) }
    }
    [System.IO.File]::WriteAllText($path, (($out -join "`n").TrimEnd() + "`n"), $utf8)
}

if ($Hazirla) {
    if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Recurse -Force }
    New-Item -ItemType Directory -Force -Path $tmp | Out-Null
    $copied = 0
    foreach ($d in @('agent-memory', 'studyo-kit')) {
        $p = Join-Path $claude $d
        if (Test-Path -LiteralPath $p) { Copy-Item -LiteralPath $p -Destination $tmp -Recurse -Force; $copied++ }
    }
    if ($copied -eq 0) { Write-Host "No experience to share was found."; exit 0 }
    Get-ChildItem -LiteralPath $tmp -Recurse -File |
        Where-Object { [regex]::IsMatch($_.Name, '^(ki(s|\u015f)isel|user_)|\.bak', $secenek) } |
        ForEach-Object { Remove-Item -LiteralPath $_.FullName -Force }
    Get-ChildItem -LiteralPath $tmp -Recurse -File -Filter '*.md' | ForEach-Object { Remove-PersonalSections $_.FullName }
    Write-Host "Sharing copy ready: $tmp"
    $kisisel = 'Users[\\/]+' + [regex]::Escape((Split-Path -Leaf $HOME)) + '|[\w.+-]+@(gmail|hotmail|outlook|yahoo)\.'
    $kalan = @(Get-ChildItem -LiteralPath $tmp -Recurse -File | Where-Object { $_.FullName -notmatch '[\\/]vendor[\\/]' } | Select-String -Pattern $kisisel -List)
    if ($kalan.Count) { Write-Host "WARNING: these files hold a personal path or e-mail; clean them before packaging:"; $kalan | ForEach-Object { Write-Host $_.Path } }
    Write-Host "Personal sections and files removed. Review what is left, then package with -Paketle."
    exit 0
}

if ($Paketle) {
    if (-not (Test-Path -LiteralPath $tmp)) { throw "Run -Hazirla first." }
    if (-not $Hedef) {
        $Hedef = [Environment]::GetFolderPath('Desktop')
        if (-not $Hedef) { $Hedef = $HOME }
    }
    New-Item -ItemType Directory -Force -Path $Hedef | Out-Null
    $dosya = Join-Path $Hedef ('studyo-deneyim-paylasim-' + (Get-Date -Format 'yyyyMMdd') + '.zip')
    $items = @(Get-ChildItem -LiteralPath $tmp | ForEach-Object { $_.FullName })
    Compress-Archive -Path $items -DestinationPath $dosya -Force
    Remove-Item -LiteralPath $tmp -Recurse -Force
    Write-Host "Sharing package ready: $dosya"
    exit 0
}

Write-Host "Usage: first -Hazirla, after review -Paketle [-Hedef folder]"
