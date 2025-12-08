Param(
    [int]$Port = 3000,
    [int]$KillWaitMs = 1500
)

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Resolve-Path (Join-Path $scriptDir "..")
$projectRoot = $projectRoot.Path

function Get-PidByPort($port) {
    # Try Get-NetTCPConnection (PowerShell 5+). Fallback to netstat parsing.
    try {
        $conn = Get-NetTCPConnection -LocalPort $port -ErrorAction Stop | Where-Object { $_.State -eq 'Listen' }
        if ($conn) { return $conn.OwningProcess }
    } catch {
        # fallback
    }

    $out = & netstat -ano | findstr ":$port"
    if (-not $out) { return $null }
    $lines = $out -split "`n" | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne "" }
    foreach ($line in $lines) {
        $parts = $line -split '\s+'
        $pid = $parts[-1]
        if ($pid -match '^[0-9]+$') { return [int]$pid }
    }
    return $null
}

$pidFile = Join-Path $projectRoot ".dev.pid"
$logDir = Join-Path $projectRoot "logs"
if (-not (Test-Path $logDir)) { New-Item -ItemType Directory -Path $logDir | Out-Null }
$logFile = Join-Path $logDir "dev.log"

Write-Host "Project root: $projectRoot"

# Check port
$existingPid = Get-PidByPort -port $Port
if ($existingPid) {
    Write-Host "Port $Port is in use by PID $existingPid. Attempting to stop it..."
    try {
        $proc = Get-Process -Id $existingPid -ErrorAction SilentlyContinue
        if ($proc) {
            Stop-Process -Id $existingPid -Force -ErrorAction Stop
            Start-Sleep -Milliseconds $KillWaitMs
            if (Get-Process -Id $existingPid -ErrorAction SilentlyContinue) {
                Write-Host "Failed to stop process $existingPid. Aborting start."; exit 1
            } else {
                Write-Host "Stopped process $existingPid. Continuing."
            }
        } else {
            Write-Host "No running process found with PID $existingPid. Continuing."
        }
    } catch {
        Write-Host "Error stopping PID $existingPid"
        Write-Host $_
        exit 1
    }
}

# Ensure node exists
$nodeCmdObj = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCmdObj) { Write-Error "Node not found in PATH. Install Node.js and try again."; exit 1 }
$nodeCmd = $nodeCmdObj.Source

# Locate Next CLI (supports 'next' or 'next.js' in dist/bin)
$candidates = @(
    [System.IO.Path]::Combine($projectRoot,'node_modules','next','dist','bin','next.js'),
    [System.IO.Path]::Combine($projectRoot,'node_modules','next','dist','bin','next')
)
$nextCli = $null
foreach ($c in $candidates) { if (Test-Path $c) { $nextCli = $c; break } }
if (-not $nextCli) {
    Write-Host "Next CLI not found in dist/bin. Running 'npm.cmd install' to recover..."
    & npm.cmd --prefix $projectRoot install
    foreach ($c in $candidates) { if (Test-Path $c) { $nextCli = $c; break } }
    if (-not $nextCli) { Write-Error "Next CLI still missing after install. Run npm install manually."; exit 1 }
}

# Start Next dev using node directly
$argList = @($nextCli, 'dev', '-p', [string]$Port)
$outFile = Join-Path $logDir 'dev.out.log'
$errFile = Join-Path $logDir 'dev.err.log'
$proc = Start-Process -FilePath $nodeCmd -ArgumentList $argList -WorkingDirectory $projectRoot -RedirectStandardOutput $outFile -RedirectStandardError $errFile -WindowStyle Hidden -PassThru

try {
    $proc.Id | Out-File -FilePath $pidFile -Encoding ascii -Force
} catch { }

Write-Host "Started Next dev: PID=$($proc.Id) Port=$Port"
Write-Host "Stdout: $outFile"
Write-Host "Stderr: $errFile"

exit 0
