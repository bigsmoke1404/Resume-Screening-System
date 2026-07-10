# TalentLens AI - GitHub Push Script
# Run this script once from PowerShell to push the entire repo to GitHub.

Set-StrictMode -Off
$repoPath = "C:\Users\SREERAG\Desktop\TalentLensAI"
$remoteUrl = "https://github.com/bigsmoke1404/Resume-Screening-System.git"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  TalentLens AI - GitHub Upload Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Set-Location -Path $repoPath

# ── Step 1: Initialize git if not already done ─────────────────────────────
if (-Not (Test-Path ".git")) {
    Write-Host "[1/6] Initializing git repository..." -ForegroundColor Yellow
    git init
    git config core.autocrlf false
} else {
    Write-Host "[1/6] Git repo already initialized." -ForegroundColor Green
}

# ── Step 2: Set default branch to main ────────────────────────────────────
Write-Host "[2/6] Setting default branch to 'main'..." -ForegroundColor Yellow
git checkout -b main 2>$null
if ($LASTEXITCODE -ne 0) {
    git branch -M main
}

# ── Step 3: Stage all project files ──────────────────────────────────────
Write-Host "[3/6] Staging all project files..." -ForegroundColor Yellow
git add .
Write-Host "      Files staged successfully." -ForegroundColor Green

# ── Step 4: Create initial commit ────────────────────────────────────────
Write-Host "[4/6] Creating initial commit..." -ForegroundColor Yellow
git commit -m "feat: TalentLens AI v1.0.0 - Complete enterprise SaaS platform

- Next.js 14 frontend with TailwindCSS, Framer Motion, Recharts
- Node.js Express backend with TypeScript, Prisma ORM, JWT auth
- Python FastAPI AI service with spaCy, Sentence Transformers, OpenAI
- PostgreSQL database with 18 Prisma models
- Role-based access control (Admin, Recruiter, HR)
- Resume parsing with NER + regex extraction pipeline
- 6-dimension semantic matching engine with BERT embeddings
- GPT-4o integration for candidate evaluations and interview questions
- Recruiter dashboard with KPIs, charts, and pipeline visualization
- Docker Compose full-stack orchestration
- GitHub Actions CI/CD with automated tests and Docker push"

# ── Step 5: Add remote origin ────────────────────────────────────────────
Write-Host "[5/6] Adding remote origin..." -ForegroundColor Yellow
$existingRemote = git remote get-url origin 2>$null
if ($existingRemote) {
    Write-Host "      Remote already exists. Updating URL..." -ForegroundColor DarkYellow
    git remote set-url origin $remoteUrl
} else {
    git remote add origin $remoteUrl
}
Write-Host "      Remote set to: $remoteUrl" -ForegroundColor Green

# ── Step 6: Push to GitHub ──────────────────────────────────────────────
Write-Host "[6/6] Pushing to GitHub..." -ForegroundColor Yellow
Write-Host "      This may take a moment for large files..." -ForegroundColor Gray
git push -u origin main --force

Write-Host ""
if ($LASTEXITCODE -eq 0) {
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "  SUCCESS! Repository pushed to GitHub." -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "  View at: https://github.com/bigsmoke1404/Resume-Screening-System" -ForegroundColor Cyan
    Write-Host ""
} else {
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "  PUSH FAILED. See errors above." -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
    Write-Host ""
    Write-Host "  Common fixes:" -ForegroundColor Yellow
    Write-Host "  1. Make sure you are logged into GitHub (git credential manager)" -ForegroundColor White
    Write-Host "  2. Run: git config --global credential.helper manager" -ForegroundColor White
    Write-Host "  3. Or use a Personal Access Token instead of your password" -ForegroundColor White
    Write-Host "     Generate one at: https://github.com/settings/tokens" -ForegroundColor White
    Write-Host ""
}

Read-Host "Press Enter to exit"
