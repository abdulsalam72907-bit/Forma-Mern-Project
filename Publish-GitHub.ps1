$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
function Invoke-CheckedCommand {
    param([string]$Program,[string[]]$Arguments)
    & $Program @Arguments
    if ($LASTEXITCODE -ne 0) {throw "$Program failed. Check the message above."}
}
if (!(Get-Command git -ErrorAction SilentlyContinue) -or !(Get-Command gh -ErrorAction SilentlyContinue)) {throw "Install Git for Windows and GitHub CLI, then reopen VS Code."}
gh auth status
if ($LASTEXITCODE -ne 0) {Invoke-CheckedCommand gh @('auth','login','--hostname','github.com','--web','--git-protocol','https')}
Invoke-CheckedCommand gh @('auth','setup-git')
if (!(Test-Path .git)) {Invoke-CheckedCommand git @('init','-b','main')}
Invoke-CheckedCommand git @('add','--','.gitignore','.vercelignore','api','frontend','backend','package.json','package-lock.json','vercel.json','README.md','DEPLOY.md','Architecture.md','photo-sources.txt','photos.txt','Run-Forma.bat','launch.mjs','Publish-GitHub.ps1')
$blocked = git diff --cached --name-only | Where-Object { $_ -match '(^|/)(\.env(?!\.example$)|demo-data\.json|node_modules/|dist/)' }
if ($blocked) {throw "Remove private or generated files from staging."}
$account = gh api user --jq .login
if (!$account) {throw "GitHub login required"}
git diff --cached --quiet
if ($LASTEXITCODE -eq 1) {Invoke-CheckedCommand git @('-c',"user.name=$account",'-c',"user.email=$account@users.noreply.github.com",'commit','-m','Prepare Forma storefront and API for Vercel')}
if (git remote) {throw "An existing remote was detected. Check git remote -v before pushing."}
Invoke-CheckedCommand gh @('repo','create','forma-fullstack','--private','--source=.','--remote=origin','--push')
Start-Process 'https://vercel.com/new'
