# Oyun Studyosu - deneyimi paylasima hazirlama (Windows PowerShell)
# Adim 1: powershell -NoProfile -ExecutionPolicy Bypass -File paylasim.ps1 -Hazirla
#   Hafizalarin ve arac kitinin bir kopyasini olusturur; "Kisisel" basligi altindaki bolumleri
#   ve kisisel*.md dosyalarini kopyadan cikarir. Asil hafizaya dokunulmaz.
# Adim 2 (kopya gozden gecirildikten sonra):
#   powershell -NoProfile -ExecutionPolicy Bypass -File paylasim.ps1 -Paketle [-Hedef "klasor"]
#   Kopyayi tarihli bir zip yapar (varsayilan: Masaustu) ve gecici kopyayi siler.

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
    if ($copied -eq 0) { Write-Host "Paylasilacak deneyim bulunamadi."; exit 0 }
    Get-ChildItem -LiteralPath $tmp -Recurse -File |
        Where-Object { [regex]::IsMatch($_.Name, '^(ki(s|\u015f)isel|user_)|\.bak', $secenek) } |
        ForEach-Object { Remove-Item -LiteralPath $_.FullName -Force }
    Get-ChildItem -LiteralPath $tmp -Recurse -File -Filter '*.md' | ForEach-Object { Remove-PersonalSections $_.FullName }
    Write-Host "Paylasim kopyasi hazir: $tmp"
    $kisisel = 'Users[\\/]+' + [regex]::Escape((Split-Path -Leaf $HOME)) + '|[\w.+-]+@(gmail|hotmail|outlook|yahoo)\.'
    $kalan = @(Get-ChildItem -LiteralPath $tmp -Recurse -File | Where-Object { $_.FullName -notmatch '[\\/]vendor[\\/]' } | Select-String -Pattern $kisisel -List)
    if ($kalan.Count) { Write-Host "UYARI: su dosyalarda kisisel yol ya da e-posta var; paketlemeden once temizleyin:"; $kalan | ForEach-Object { Write-Host $_.Path } }
    Write-Host "Kisisel bolumler ve kisisel dosyalar cikarildi. Kalan icerigi gozden gecirin, sonra -Paketle ile paketleyin."
    exit 0
}

if ($Paketle) {
    if (-not (Test-Path -LiteralPath $tmp)) { throw "Once -Hazirla calistirin." }
    if (-not $Hedef) {
        $Hedef = [Environment]::GetFolderPath('Desktop')
        if (-not $Hedef) { $Hedef = $HOME }
    }
    New-Item -ItemType Directory -Force -Path $Hedef | Out-Null
    $dosya = Join-Path $Hedef ('studyo-deneyim-paylasim-' + (Get-Date -Format 'yyyyMMdd') + '.zip')
    $items = @(Get-ChildItem -LiteralPath $tmp | ForEach-Object { $_.FullName })
    Compress-Archive -Path $items -DestinationPath $dosya -Force
    Remove-Item -LiteralPath $tmp -Recurse -Force
    Write-Host "Paylasim paketi hazir: $dosya"
    exit 0
}

Write-Host "Kullanim: once -Hazirla, gozden gecirdikten sonra -Paketle [-Hedef klasor]"
