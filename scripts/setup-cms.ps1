[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$uvProjectRoot = Split-Path -Parent $PSScriptRoot
$uvTokenSecure = Read-Host 'Supabase management access token' -AsSecureString
$uvPasswordSecure = Read-Host 'Password for admin@uvconsortium.co.bw' -AsSecureString
try {
    $env:SUPABASE_ACCESS_TOKEN = [System.Net.NetworkCredential]::new('', $uvTokenSecure).Password
    $env:UV_ADMIN_PASSWORD = [System.Net.NetworkCredential]::new('', $uvPasswordSecure).Password
    & node (Join-Path $PSScriptRoot 'setup-cms.mjs')
    if ($LASTEXITCODE -ne 0) { throw 'CMS setup did not finish. Resolve the error shown above before publishing.' }
} finally {
    Remove-Item Env:SUPABASE_ACCESS_TOKEN -ErrorAction SilentlyContinue
    Remove-Item Env:UV_ADMIN_PASSWORD -ErrorAction SilentlyContinue
    $uvTokenSecure.Dispose()
    $uvPasswordSecure.Dispose()
}
