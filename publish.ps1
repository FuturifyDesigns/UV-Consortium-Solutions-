# Run from PowerShell after signing into GitHub CLI as FuturifyDesigns.
# This clones the remote history and copies only the website files. No force push.
[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$websiteRoot = $PSScriptRoot
$repository = 'FuturifyDesigns/UV-Consortium-Solutions-'
$remoteUrl = "https://github.com/$repository.git"

function Invoke-CheckedGit {
    param([Parameter(ValueFromRemainingArguments = $true)][string[]]$GitArguments)
    & git @GitArguments
    if ($LASTEXITCODE -ne 0) { throw "Git failed: $($GitArguments -join ' ')" }
}

$accountJson = & gh api user
if ($LASTEXITCODE -ne 0) { throw 'GitHub login could not be verified. Run gh auth login --hostname github.com --git-protocol https --web --scopes workflow, sign in as FuturifyDesigns, then run this script again.' }
$account = $accountJson | ConvertFrom-Json
if ($account.login -ine 'FuturifyDesigns') { throw 'Select the correct account first: gh auth switch --hostname github.com --user FuturifyDesigns' }

& gh auth setup-git --hostname github.com
if ($LASTEXITCODE -ne 0) { throw 'GitHub CLI could not configure Git authentication.' }

$publishDirectory = Join-Path $websiteRoot ("work\publish-" + (Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Path (Split-Path -Parent $publishDirectory) -Force | Out-Null
Invoke-CheckedGit clone $remoteUrl $publishDirectory

$websiteFiles = @('.gitignore', '.github', 'index.html', 'package.json', 'package-lock.json', 'vite.config.js', 'README.md', 'src', 'public', 'supabase', 'scripts', 'CMS-SETUP.md', 'publish.ps1')
foreach ($websiteFile in $websiteFiles) {
    $source = Join-Path $websiteRoot $websiteFile
    if (-not (Test-Path -LiteralPath $source)) { throw "Missing website file: $websiteFile" }
    Copy-Item -LiteralPath $source -Destination $publishDirectory -Recurse -Force
}

Push-Location -LiteralPath $publishDirectory
try {
    Invoke-CheckedGit switch main
    Invoke-CheckedGit config user.name $account.login
    Invoke-CheckedGit config user.email "$($account.id)+$($account.login)@users.noreply.github.com"
    Invoke-CheckedGit add -- .gitignore .github index.html package.json package-lock.json vite.config.js README.md src public supabase scripts CMS-SETUP.md publish.ps1
    & git diff --cached --quiet
    if ($LASTEXITCODE -eq 1) {
        Invoke-CheckedGit commit -m 'Build UV Consortium React website and restore product photography'
    } elseif ($LASTEXITCODE -ne 0) {
        throw 'Could not inspect staged changes.'
    }
    Invoke-CheckedGit push --set-upstream origin main
    Write-Host "Pushed to https://github.com/$repository" -ForegroundColor Green
    Write-Host 'In repository Settings > Pages, set Source to GitHub Actions. Check the Actions tab for deployment status.'
} finally {
    Pop-Location
}
