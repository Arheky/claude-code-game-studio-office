# Oyun Studyosu - deneyim yedegi (Windows PowerShell)
# Uzman, direktor ve proje hafizalarini, oyun kitaplarini, arac kitini, skill'leri, uzman tanimlarini
# ve global CLAUDE.md dosyasini tarihli bir zip olarak yedekler.
# Kullanim:        powershell -NoProfile -ExecutionPolicy Bypass -File yedekle.ps1
# Hedef secmek:    powershell -NoProfile -ExecutionPolicy Bypass -File yedekle.ps1 -Hedef "D:\Yedek"
#                  (secilen hedef hatirlanir; sonraki yedekler oraya alinir)
# Varsayilan hedef: kullanici klasoru\OyunStudyosuYedek; bulut klasoru yalniz -Hedef ile secilir
# Son 30 yedek tutulur, daha eskileri silinir.

param([string]$Hedef)

$ErrorActionPreference = 'Stop'

if ($env:CLAUDE_CONFIG_DIR) { $claude = $env:CLAUDE_CONFIG_DIR } else { $claude = Join-Path $HOME '.claude' }
$ayar = Join-Path $claude 'studyo-yedek-hedef.txt'
$yerel = $false

if ($Hedef) {
    New-Item -ItemType Directory -Force -Path $Hedef | Out-Null
    $Hedef = (Resolve-Path -LiteralPath $Hedef).Path
    [System.IO.File]::WriteAllText($ayar, $Hedef)
} elseif (Test-Path -LiteralPath $ayar) {
    $Hedef = ([System.IO.File]::ReadAllText($ayar)).Trim()
} else {
    $Hedef = Join-Path $HOME 'OyunStudyosuYedek'
    $yerel = $true
}
New-Item -ItemType Directory -Force -Path $Hedef | Out-Null

# Goreli yollar korunsun diye dosyalar once gecici bir klasore kopyalanir
$gecici = Join-Path ([System.IO.Path]::GetTempPath()) ('studyo-yedek-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force -Path $gecici | Out-Null
$adet = 0
foreach ($d in @('agent-memory', 'studyo-kit', 'studyo-araclar', 'studyo-kurallari', 'agents', 'CLAUDE.md')) {
    $p = Join-Path $claude $d
    if (Test-Path -LiteralPath $p) { Copy-Item -LiteralPath $p -Destination (Join-Path $gecici $d) -Recurse -Force; $adet++ }
}
# Skill'ler (claude.ai'den esitlenen 'synced' klasoru haric)
$skills = Join-Path $claude 'skills'
if (Test-Path -LiteralPath $skills) {
    New-Item -ItemType Directory -Force -Path (Join-Path $gecici 'skills') | Out-Null
    Get-ChildItem -LiteralPath $skills -Force | Where-Object { $_.Name -ne 'synced' } | ForEach-Object {
        Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $gecici 'skills') -Recurse -Force; $adet++
    }
}
# Proje hafizalari (oturum kayitlari alinmaz)
$projeler = Join-Path $claude 'projects'
if (Test-Path -LiteralPath $projeler) {
    Get-ChildItem -LiteralPath $projeler -Directory | ForEach-Object {
        $m = Join-Path $_.FullName 'memory'
        if (Test-Path -LiteralPath $m) {
            $h = Join-Path (Join-Path $gecici 'projects') $_.Name
            New-Item -ItemType Directory -Force -Path $h | Out-Null
            Copy-Item -LiteralPath $m -Destination (Join-Path $h 'memory') -Recurse -Force; $adet++
        }
    }
}
if ($adet -eq 0) {
    Remove-Item -LiteralPath $gecici -Recurse -Force
    Write-Host "Yedeklenecek bir sey yok: hafiza klasorleri bulunamadi."
    exit 0
}

$dosya = Join-Path $Hedef ('studyo-yedek-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.zip')
try {
    Compress-Archive -Path (Join-Path $gecici '*') -DestinationPath $dosya -Force
} finally {
    Remove-Item -LiteralPath $gecici -Recurse -Force
}

$hepsi = @(Get-ChildItem -LiteralPath $Hedef -Filter 'studyo-yedek-*.zip' | Sort-Object Name)
if ($hepsi.Count -gt 30) {
    $hepsi | Select-Object -First ($hepsi.Count - 30) | ForEach-Object { Remove-Item -LiteralPath $_.FullName -Force }
}

Write-Host "Yedek alindi: $dosya"
if ($yerel) {
    Write-Host "UYARI: Yedek bilgisayarin kendi diskinde; format atilirsa yedek de silinir."
    Write-Host "Bu klasoru buluta ya da harici bir diske kopyalayin veya -Hedef ile baska bir klasor secin: $Hedef"
}
