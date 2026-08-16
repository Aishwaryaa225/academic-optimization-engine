# Development Environment Security Configuration

# Windows Defender Exclusions
$pathsToAdd = @(
    "C:\Users\lenove\Desktop\academic-optimization-engine",
    "C:\Users\lenove\AppData\Roaming\npm",
    "C:\Program Files\nodejs",
    "C:\Users\lenove\AppData\Local\Yarn"
)

$processesToAdd = @(
    "node.exe",
    "npm.cmd",
    "yarn.cmd",
    "powershell.exe"
)

Write-Host "Configuring Windows Defender for development..." -ForegroundColor Green

# Add path exclusions
foreach ($path in $pathsToAdd) {
    if (Test-Path $path) {
        try {
            Add-MpPreference -ExclusionPath $path -ErrorAction SilentlyContinue
            Write-Host "Added path exclusion: $path" -ForegroundColor Yellow
        } catch {
            Write-Host "Failed to add path exclusion: $path" -ForegroundColor Red
        }
    } else {
        Write-Host "Path not found: $path" -ForegroundColor Gray
    }
}

# Add process exclusions
foreach ($process in $processesToAdd) {
    try {
        Add-MpPreference -ExclusionProcess $process -ErrorAction SilentlyContinue
        Write-Host "Added process exclusion: $process" -ForegroundColor Yellow
    } catch {
        Write-Host "Failed to add process exclusion: $process" -ForegroundColor Red
    }
}

# Set execution policies
Write-Host "Setting PowerShell execution policies..." -ForegroundColor Green

try {
    Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force
    Write-Host "Set execution policy for current user" -ForegroundColor Yellow
} catch {
    Write-Host "Failed to set execution policy for current user" -ForegroundColor Red
}

try {
    Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process -Force
    Write-Host "Set execution policy for current process" -ForegroundColor Yellow
} catch {
    Write-Host "Failed to set execution policy for current process" -ForegroundColor Red
}

# Create trusted paths
Write-Host "Creating trusted paths..." -ForegroundColor Green

$trustedPaths = @(
    "HKCU:\Software\Microsoft\PowerShell\1\ShellIds\Microsoft.PowerShell",
    "HKCU:\Software\Policies\Microsoft\Windows\PowerShell"
)

foreach ($path in $trustedPaths) {
    if (!(Test-Path $path)) {
        try {
            New-Item -Path $path -Force | Out-Null
            Write-Host "Created registry path: $path" -ForegroundColor Yellow
        } catch {
            Write-Host "Failed to create registry path: $path" -ForegroundColor Red
        }
    }
}

# Set environment variables
Write-Host "Setting development environment variables..." -ForegroundColor Green

$env:NODE_ENV = "development"
$env:PORT = "3001"

[Environment]::SetEnvironmentVariable("NODE_ENV", "development", "User")
[Environment]::SetEnvironmentVariable("PORT", "3001", "User")

Write-Host "Environment variables set:" -ForegroundColor Yellow
Write-Host "  NODE_ENV=$env:NODE_ENV" -ForegroundColor White
Write-Host "  PORT=$env:PORT" -ForegroundColor White

# Test Node.js and npm
Write-Host "Testing Node.js and npm..." -ForegroundColor Green

try {
    $nodeVersion = node --version
    Write-Host "Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "Node.js not working" -ForegroundColor Red
}

try {
    $npmVersion = npm --version
    Write-Host "npm version: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "npm not working" -ForegroundColor Red
}

Write-Host "Security configuration complete!" -ForegroundColor Green
Write-Host "Please restart your terminal and try running npm commands again." -ForegroundColor Yellow
