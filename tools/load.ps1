# Measures what the office costs this PC: CPU, GPU engine use, memory and GPU power.
# Compares idle desktop, office visible, and office minimized. Uses its own temporary Chrome profile.
# Usage: pwsh tools/load.ps1 [-Query demo=1] [-Seconds 20]
param([string]$Query = 'demo=1', [int]$Port = 4517, [int]$Seconds = 20)

$chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$root = Split-Path $PSScriptRoot -Parent
$cores = [Environment]::ProcessorCount
$profileDir = Join-Path ([IO.Path]::GetTempPath()) "office-load-$PID"

Add-Type -Name Win -Namespace Office -MemberDefinition '[DllImport("user32.dll")] public static extern bool ShowWindowAsync(System.IntPtr h, int cmd);'

function Get-OfficeProcess {
    Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='node.exe'" |
        Where-Object { $_.CommandLine -like "*$profileDir*" -or $_.CommandLine -like '*server*server.mjs*' } |
        ForEach-Object { Get-Process -Id $_.ProcessId -ErrorAction SilentlyContinue }
}

function Measure-Load([string]$Label) {
    $before = @{}; foreach ($p in Get-OfficeProcess) { $before[$p.Id] = $p.TotalProcessorTime.TotalSeconds }
    $watch = [Diagnostics.Stopwatch]::StartNew()
    $gpuAll = @(); $gpuOffice = @(); $power = @(); $clock = @(); $cpuAll = @()
    while ($watch.Elapsed.TotalSeconds -lt $Seconds) {
        $ids = @(Get-OfficeProcess | ForEach-Object Id)
        $s = (Get-Counter '\GPU Engine(*engtype_3D)\Utilization Percentage', '\Processor(_Total)\% Processor Time' -ErrorAction SilentlyContinue).CounterSamples
        $engines = @($s | Where-Object Path -like '*gpu engine*')
        $gpuAll += ($engines | Measure-Object CookedValue -Sum).Sum
        $gpuOffice += [double](($engines | Where-Object { $_.InstanceName -match '^pid_(\d+)_' -and $ids -contains [int]$Matches[1] } | Measure-Object CookedValue -Sum).Sum)
        $cpuAll += ($s | Where-Object Path -like '*processor(_total)*').CookedValue
        $smi = (nvidia-smi --query-gpu=power.draw,clocks.sm --format=csv,noheader,nounits) -split ','
        $power += [double]$smi[0]; $clock += [double]$smi[1]
    }
    $elapsed = $watch.Elapsed.TotalSeconds
    $now = @(Get-OfficeProcess)
    $used = 0; foreach ($p in $now) { if ($before.ContainsKey($p.Id)) { $used += $p.TotalProcessorTime.TotalSeconds - $before[$p.Id] } }
    $avg = { param($a) [math]::Round(($a | Measure-Object -Average).Average, 1) }
    [pscustomobject]@{
        Case        = $Label
        OfficeCpu   = [math]::Round(100 * $used / $elapsed / $cores, 2)
        OfficeGpu3D = & $avg $gpuOffice
        OfficeRamMB = [math]::Round((($now | Measure-Object WorkingSet64 -Sum).Sum) / 1MB)
        TotalCpu    = & $avg $cpuAll
        TotalGpu3D  = & $avg $gpuAll
        GpuWatt     = & $avg $power
        GpuMHz      = & $avg $clock
    }
}

$server = $null
if (-not (Test-NetConnection 127.0.0.1 -Port $Port -InformationLevel Quiet -WarningAction SilentlyContinue)) {
    $env:STUDIO_OFFICE_PORT = $Port
    $server = Start-Process node -ArgumentList "`"$root\server\server.mjs`"" -WindowStyle Hidden -PassThru
}
$results = @(Measure-Load 'office closed')
$browser = Start-Process $chrome -PassThru -ArgumentList "--user-data-dir=`"$profileDir`"", '--no-first-run', '--no-default-browser-check', '--start-maximized', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', "--app=http://127.0.0.1:$Port/?$Query"
try {
    Start-Sleep 12
    $results += Measure-Load 'office visible'
    $browser.Refresh()
    [Office.Win]::ShowWindowAsync($browser.MainWindowHandle, 6) | Out-Null
    Start-Sleep 5
    $results += Measure-Load 'office minimized'
}
finally {
    Get-OfficeProcess | Where-Object ProcessName -eq 'chrome' | Stop-Process -Force -ErrorAction SilentlyContinue
    if ($server) { Stop-Process -Id $server.Id -ErrorAction SilentlyContinue }
    Start-Sleep 2
    Remove-Item $profileDir -Recurse -Force -ErrorAction SilentlyContinue
}
"logical cores: $cores"
$results | Format-Table -AutoSize | Out-String -Width 200
