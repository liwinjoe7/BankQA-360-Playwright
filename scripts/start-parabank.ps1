param(
  [string]$CatalinaHome = "$env:USERPROFILE\tools\apache-tomcat-11.0.29",
  [string]$JavaHome = 'C:\Program Files\Java\jdk-22',
  [int]$TimeoutSeconds = 60
)

$ErrorActionPreference = 'Stop'
$warPath = Join-Path $CatalinaHome 'webapps\parabank.war'
if (-not (Test-Path $warPath)) {
  throw "parabank.war not found at $warPath. Build and deploy ParaBank first."
}

$existing = Get-NetTCPConnection -LocalAddress 127.0.0.1 -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue
if ($existing) {
  Write-Host "Tomcat/ParaBank is already listening on 127.0.0.1:8080 (PID $($existing.OwningProcess))."
  exit 0
}

$catalinaBat = Join-Path $CatalinaHome 'bin\catalina.bat'
$cmdLine = "cmd.exe /c `"set JAVA_HOME=$JavaHome&& set CATALINA_HOME=$CatalinaHome&& set CATALINA_BASE=$CatalinaHome&& `"$catalinaBat`" start`""

# Launch via Win32_Process so Tomcat persists independently of the launching terminal/job object.
$launched = $false
try {
  $res = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{
    CommandLine = $cmdLine
    CurrentDirectory = $CatalinaHome
  }
  if ($res.ReturnValue -eq 0) {
    $launched = $true
  }
} catch {
  $launched = $false
}

if (-not $launched) {
  $env:JAVA_HOME = $JavaHome
  $env:CATALINA_HOME = $CatalinaHome
  $env:CATALINA_BASE = $CatalinaHome
  Start-Process -FilePath $catalinaBat -ArgumentList 'start' -WorkingDirectory $CatalinaHome -WindowStyle Hidden
}

$deadline = (Get-Date).AddSeconds($TimeoutSeconds)
while ((Get-Date) -lt $deadline) {
  try {
    $resp = Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:8080/parabank/index.htm' -TimeoutSec 5
    if ($resp.StatusCode -eq 200 -and $resp.Content -match 'ParaBank') {
      Write-Host 'ParaBank is up at http://localhost:8080/parabank/ (bound to 127.0.0.1:8080).'
      exit 0
    }
  } catch {
    Start-Sleep -Seconds 2
  }
}

throw "ParaBank did not respond with HTTP 200 within ${TimeoutSeconds}s. Check $CatalinaHome\logs."
