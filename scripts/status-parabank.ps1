param(
  [string]$Url = 'http://localhost:8080/parabank/index.htm'
)

$listener = Get-NetTCPConnection -LocalAddress 127.0.0.1 -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue
if (-not $listener) {
  Write-Host 'STATUS: STOPPED (nothing listening on 127.0.0.1:8080)'
  exit 1
}

try {
  $resp = Invoke-WebRequest -UseBasicParsing -Uri $Url -TimeoutSec 5
  $hasParaBank = $resp.Content -match 'ParaBank'
  Write-Host "STATUS: RUNNING (PID $($listener.OwningProcess), HTTP $($resp.StatusCode), ParaBank=$hasParaBank, URL=$Url)"
  if ($resp.StatusCode -eq 200 -and $hasParaBank) { exit 0 } else { exit 1 }
} catch {
  Write-Host "STATUS: DEGRADED (listener PID $($listener.OwningProcess) present, HTTP check failed: $($_.Exception.Message))"
  exit 1
}
