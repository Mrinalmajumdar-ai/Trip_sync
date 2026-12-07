# TripSync India — Concurrent Double-Booking Test (Windows PowerShell)
# Usage:
#   Local:    .\tests\test-concurrency.ps1
#   Deployed: .\tests\test-concurrency.ps1 https://<your-render-service>.onrender.com/api
#         or: $env:BASE_URL="https://<your-render-service>.onrender.com/api"; .\tests\test-concurrency.ps1

param(
  [string]$BaseUrl = $env:BASE_URL
)

if ([string]::IsNullOrWhiteSpace($BaseUrl)) {
  $BaseUrl = "http://localhost:5000/api"
}
$BaseUrl = $BaseUrl.TrimEnd('/')
$Body = '{"itemId":"stay-1","roomId":"stay-1-rm-4","checkInDate":"2027-02-10","checkOutDate":"2027-02-12"}'

Write-Host "Target API: $BaseUrl"
Write-Host "Firing 2 parallel room hold requests for the last Royal Durbar Grand Suite..."
$job1 = Start-Job -ScriptBlock {
  param($url, $body)
  try {
    $res = Invoke-RestMethod -Uri "$url/holds" -Method POST -ContentType "application/json" -Body $body
    return @{ status = 201; holdToken = $res.data.holdToken }
  } catch {
    $code = if ($_.Exception.Response) { [int]$_.Exception.Response.StatusCode } else { 0 }
    return @{ status = $code; error = $_.ErrorDetails.Message }
  }
} -ArgumentList $BaseUrl, $Body

$job2 = Start-Job -ScriptBlock {
  param($url, $body)
  try {
    $res = Invoke-RestMethod -Uri "$url/holds" -Method POST -ContentType "application/json" -Body $body
    return @{ status = 201; holdToken = $res.data.holdToken }
  } catch {
    $code = if ($_.Exception.Response) { [int]$_.Exception.Response.StatusCode } else { 0 }
    return @{ status = $code; error = $_.ErrorDetails.Message }
  }
} -ArgumentList $BaseUrl, $Body

$results = Wait-Job $job1, $job2 | Receive-Job
Remove-Job $job1, $job2
$results | ConvertTo-Json -Depth 4

$winner = $results | Where-Object { $_.status -eq 201 } | Select-Object -First 1
if ($winner) {
  Write-Host "Releasing winning test hold $($winner.holdToken)..."
  Invoke-RestMethod -Uri "$BaseUrl/holds/$($winner.holdToken)" -Method DELETE | ConvertTo-Json
}
