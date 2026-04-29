$ErrorActionPreference = "Stop"

$targets = @(
  "release\MarkDown Reader Setup 0.2.0.exe",
  "release\MarkDown Reader 0.2.0.exe",
  "release\win-unpacked\MarkDown Reader.exe"
)

foreach ($target in $targets) {
  if (-not (Test-Path $target)) {
    Write-Host "MISSING  $target"
    continue
  }

  $signature = Get-AuthenticodeSignature $target
  $status = $signature.Status
  $subject = if ($signature.SignerCertificate) { $signature.SignerCertificate.Subject } else { "-" }

  Write-Host "$status  $target  $subject"
}
