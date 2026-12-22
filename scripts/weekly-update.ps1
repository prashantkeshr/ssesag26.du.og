# Weekly Senses data update. Runs from Windows Task Scheduler.
# Counts new records, asks for approval, and only publishes on "Yes".
#   -CheckOnly : report the counts and exit (no prompt, no changes)
param([switch]$CheckOnly)

$ErrorActionPreference = 'Stop'
$repo = Split-Path $PSScriptRoot -Parent
$log  = Join-Path $env:USERPROFILE 'senses-weekly-update.log'
Add-Type -AssemblyName System.Windows.Forms

function Write-Log($text) { "$(Get-Date -Format 'yyyy-MM-dd HH:mm') $text" | Add-Content -Path $log -Encoding utf8 }
function Show-Box($text, $buttons, $icon) {
    # An owner window that is topmost keeps the box from opening behind other windows.
    $owner = New-Object System.Windows.Forms.Form -Property @{ TopMost = $true }
    try { [System.Windows.Forms.MessageBox]::Show($owner, $text, 'Senses weekly update', $buttons, $icon) }
    finally { $owner.Dispose() }
}
function Invoke-Step($exe, [string[]]$arguments) {
    $previous = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'   # git writes progress to stderr
    $out = & $exe @arguments 2>&1 | Out-String
    $code = $LASTEXITCODE
    $ErrorActionPreference = $previous
    if ($code -ne 0) { throw "$exe $($arguments -join ' ') failed: $out" }
    return $out
}

try {
    Set-Location $repo
    Invoke-Step git @('pull', '--ff-only', 'origin', 'main') | Out-Null

    $report = (Invoke-Step node @('scripts/import-new.mjs', '--dry')).Trim().Split("`n")[-1] | ConvertFrom-Json
    Write-Log "check: $($report.total) new items ready"
    if ($CheckOnly) { $report | ConvertTo-Json -Compress; return }
    if ($report.total -eq 0) { return }

    $message = "This week's batch for senses.dhurta.org:`n`n" +
        "Images: $($report.img.adding)`nVideos: $($report.vid.adding)`n" +
        "Music: $($report.mus.adding)`n3D models: $($report.'3d'.adding)`n`n" +
        "Total: $($report.total)`n`nAdd these and publish now?"
    if ((Show-Box $message 'YesNo' 'Question') -ne 'Yes') { Write-Log 'declined'; return }

    Invoke-Step node @('scripts/import-new.mjs') | Out-Null
    Invoke-Step git @('add', 'public/data/pb/more') | Out-Null
    Invoke-Step git @('-c', 'user.name=Prashant Keshri', '-c', 'user.email=prashantkeshr@gmail.com',
        'commit', '-m', "data: weekly batch of $($report.total) new items") | Out-Null
    Invoke-Step git @('push', 'origin', 'HEAD:main') | Out-Null
    Write-Log "published $($report.total) items"
    Show-Box "Published $($report.total) items. The site updates in a few minutes." 'OK' 'Information' | Out-Null
}
catch {
    Write-Log "ERROR: $_"
    if (-not $CheckOnly) { Show-Box "The update failed. Nothing further was published.`n`n$_" 'OK' 'Warning' | Out-Null }
    exit 1
}
