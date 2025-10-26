# Jekyll Setup Script for Windows
# Run this script in PowerShell as Administrator

Write-Host "Jekyll Documentation Setup for Windows" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green

# Check if Ruby is installed
if (Get-Command ruby -ErrorAction SilentlyContinue) {
    Write-Host "✓ Ruby is already installed" -ForegroundColor Green
    ruby --version
} else {
    Write-Host "✗ Ruby is not installed" -ForegroundColor Red
    Write-Host "Please install Ruby from: https://rubyinstaller.org/downloads/" -ForegroundColor Yellow
    Write-Host "Choose Ruby+Devkit version (recommended: Ruby+Devkit 3.2.X x64)" -ForegroundColor Yellow
    Write-Host "After installation, restart PowerShell and run this script again." -ForegroundColor Yellow
    exit 1
}

# Check if gem is available
if (Get-Command gem -ErrorAction SilentlyContinue) {
    Write-Host "✓ RubyGems is available" -ForegroundColor Green
} else {
    Write-Host "✗ RubyGems is not available" -ForegroundColor Red
    exit 1
}

# Install Bundler and Jekyll
Write-Host "Installing Bundler and Jekyll..." -ForegroundColor Yellow
try {
    gem install bundler jekyll
    Write-Host "✓ Bundler and Jekyll installed successfully" -ForegroundColor Green
} catch {
    Write-Host "✗ Failed to install Bundler and Jekyll" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Navigate to docs directory
if (Test-Path "docs") {
    Set-Location docs
    Write-Host "✓ Changed to docs directory" -ForegroundColor Green
} else {
    Write-Host "✗ docs directory not found" -ForegroundColor Red
    Write-Host "Please run this script from the repository root directory" -ForegroundColor Yellow
    exit 1
}

# Install Jekyll dependencies
Write-Host "Installing Jekyll dependencies..." -ForegroundColor Yellow
try {
    bundle install
    Write-Host "✓ Jekyll dependencies installed successfully" -ForegroundColor Green
} catch {
    Write-Host "✗ Failed to install Jekyll dependencies" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host "" -ForegroundColor White
Write-Host "🎉 Setup completed successfully!" -ForegroundColor Green
Write-Host "" -ForegroundColor White
Write-Host "To start the documentation server, run:" -ForegroundColor Yellow
Write-Host "  bundle exec jekyll serve" -ForegroundColor Cyan
Write-Host "" -ForegroundColor White
Write-Host "Then open your browser to: http://localhost:4000" -ForegroundColor Yellow
Write-Host "" -ForegroundColor White