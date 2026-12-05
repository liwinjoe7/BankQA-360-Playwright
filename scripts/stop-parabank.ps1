param(
  [string]$CatalinaHome = "$env:USERPROFILE\tools\apache-tomcat-11.0.29",
  [string]$JavaHome = 'C:\Program Files\Java\jdk-22',
  [int]$TimeoutSeconds = 20
)

$ErrorActionPreference = 'Stop'
$existing = Get-NetTCPConnection -LocalAddress 127.0.0.1 -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue
if (-not $existing) {
  Write-Host 'No server is currently listening on 127.0.0.1:8080.'
  exit 0
}

$env:JAVA_HOME = $JavaHome
$env:CATALINA_HOME = $CatalinaHome
$env:CATALINA_BASE = $CatalinaHome

& (Join-Path $CatalinaHome 'bin\catalina.bat') stop

$deadline = (Get-Date).AddSeconds($TimeoutSeconds)
while ((Get-Date) -lt $deadline) {
  $still = Get-NetTCPConnection -LocalAddress 127.0.0.1 -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue
  if (-not $still) {
    Write-Host 'Tomcat and ParaBank stopped cleanly; port 8080 released.'
    exit 0
  }
  Start-Sleep -Seconds 1
}

Write-Warning 'Tomcat shutdown timed out; port 8080 is still open.'
exit 1
