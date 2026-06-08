# run_all.ps1
# This script automates downloading, extracting, configuring, and running Node.js, MongoDB, 
# the Next.js React frontend, and the Java backend.

$ErrorActionPreference = "Stop"

# Define local directories
$BinDir = Join-Path $PSScriptRoot ".bin"
$NodeDir = Join-Path $BinDir "node-v20.11.1-win-x64"
$MongoDir = Join-Path $BinDir "mongodb-win32-x86_64-windows-7.0.6"
$MongoDataDir = Join-Path $BinDir "mongodb-data"

# Ensure .bin directory exists
if (-not (Test-Path $BinDir)) {
    New-Item -ItemType Directory -Path $BinDir | Out-Null
    Write-Host "[+] Created directory: $BinDir" -ForegroundColor Green
}

# Helper function to download and extract using curl.exe and tar.exe
function Download-And-Extract {
    param (
        [string]$Url,
        [string]$ZipPath,
        [string]$ExtractDir,
        [string]$CheckPath,
        [string]$Name
    )
    
    if (-not (Test-Path $CheckPath)) {
        Write-Host "[*] Downloading portable $Name..." -ForegroundColor Yellow
        # Use native curl.exe for fast, reliable download
        & curl.exe -L -o $ZipPath $Url
        if ($LASTEXITCODE -ne 0) {
            throw "Failed to download $Name"
        }
        
        Write-Host "[*] Extracting $Name..." -ForegroundColor Yellow
        # Use native tar.exe for fast extraction
        & tar.exe -xf $ZipPath -C $ExtractDir
        if ($LASTEXITCODE -ne 0) {
            throw "Failed to extract $Name"
        }
        
        Remove-Item $ZipPath -Force -ErrorAction SilentlyContinue
        Write-Host "[+] $Name configured successfully." -ForegroundColor Green
    } else {
        Write-Host "[+] $Name is already configured." -ForegroundColor Green
    }
}

# --- 1. SET UP PORTABLE NODE.JS ---
$NodeZip = Join-Path $BinDir "node.zip"
$NodeExe = Join-Path $NodeDir "node.exe"
$NpmCmd = Join-Path $NodeDir "npm.cmd"

Download-And-Extract -Url "https://nodejs.org/dist/v20.11.1/node-v20.11.1-win-x64.zip" -ZipPath $NodeZip -ExtractDir $BinDir -CheckPath $NodeExe -Name "Node.js 20.11.1"

# Add local Node to path for the execution of this script
$env:Path = "$NodeDir;" + $env:Path

# --- 2. SET UP PORTABLE MONGODB ---
$MongoZip = Join-Path $BinDir "mongodb.zip"
$MongodExe = Join-Path $MongoDir "bin/mongod.exe"

Download-And-Extract -Url "https://fastdl.mongodb.org/windows/mongodb-windows-x86_64-7.0.6.zip" -ZipPath $MongoZip -ExtractDir $BinDir -CheckPath $MongodExe -Name "MongoDB Community Server 7.0.6"

# Ensure data directory exists
if (-not (Test-Path $MongoDataDir)) {
    New-Item -ItemType Directory -Path $MongoDataDir | Out-Null
}

# --- 3. SET UP PORTABLE JDK 17 ---
$JdkZip = Join-Path $BinDir "jdk.zip"
$JdkDir = Get-ChildItem -Path $BinDir -Directory -Filter "jdk-17*" | Select-Object -First 1

if ($null -eq $JdkDir) {
    Write-Host "[*] Downloading portable JDK 17..." -ForegroundColor Yellow
    & curl.exe -L -o $JdkZip "https://api.adoptium.net/v3/binary/latest/17/ga/windows/x64/jdk/hotspot/normal/eclipse"
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to download JDK 17"
    }
    
    Write-Host "[*] Extracting JDK 17..." -ForegroundColor Yellow
    & tar.exe -xf $JdkZip -C $BinDir
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to extract JDK 17"
    }
    
    Remove-Item $JdkZip -Force -ErrorAction SilentlyContinue
    $JdkDir = Get-ChildItem -Path $BinDir -Directory -Filter "jdk-17*" | Select-Object -First 1
    Write-Host "[+] JDK 17 configured successfully at: $($JdkDir.FullName)" -ForegroundColor Green
} else {
    Write-Host "[+] JDK 17 is already configured at: $($JdkDir.FullName)" -ForegroundColor Green
}

# Add local JDK to path and set JAVA_HOME for this script/process
$env:JAVA_HOME = $JdkDir.FullName
$env:Path = "$(Join-Path $JdkDir.FullName "bin");" + $env:Path

# --- 4. START MONGODB SERVER ---
Write-Host "[*] Starting local MongoDB on port 27017..." -ForegroundColor Yellow
$MongoProcess = Start-Process -FilePath $MongodExe -ArgumentList "--dbpath=`"$MongoDataDir`" --port 27017" -NoNewWindow -PassThru

# Wait for MongoDB to initialize
Write-Host "[*] Waiting 4 seconds for MongoDB to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 4

# --- 5. CONFIGURE FRONTEND ENVIRONMENT ---
$EnvLocalFile = Join-Path $PSScriptRoot ".env.local"
if (-not (Test-Path $EnvLocalFile)) {
    Set-Content -Path $EnvLocalFile -Value "MONGODB_URI=mongodb://127.0.0.1:27017/nuroxa"
    Write-Host "[+] Created .env.local with MONGODB_URI." -ForegroundColor Green
} else {
    Write-Host "[+] .env.local already exists." -ForegroundColor Green
}

# --- 6. INSTALL FRONTEND DEPENDENCIES ---
Write-Host "[*] Installing frontend dependencies (this may take a minute)..." -ForegroundColor Yellow
Start-Process -FilePath $NpmCmd -ArgumentList "install" -WorkingDirectory $PSScriptRoot -NoNewWindow -Wait

# --- 7. SEED DATABASE ---
Write-Host "[*] Seeding database with sample products and watches..." -ForegroundColor Yellow
$NodeExe = Join-Path $NodeDir "node.exe"
Start-Process -FilePath $NodeExe -ArgumentList "seed.js" -WorkingDirectory $PSScriptRoot -NoNewWindow -Wait
Write-Host "[+] Database seeded successfully." -ForegroundColor Green

# --- 8. START FRONTEND DEV SERVER ---
Write-Host "[*] Starting React/Next.js Dev Server (http://localhost:3000)..." -ForegroundColor Yellow
$FrontendProcess = Start-Process -FilePath $NpmCmd -ArgumentList "run dev" -WorkingDirectory $PSScriptRoot -NoNewWindow -PassThru

# --- 9. RUN SPRING BOOT BACKEND ---
Write-Host "[*] Running Spring Boot Java Backend (http://localhost:8080)..." -ForegroundColor Yellow
$BackendDir = Join-Path $PSScriptRoot "backend"
$MvnwCmd = Join-Path $BackendDir "mvnw.cmd"

# Run backend
$BackendProcess = Start-Process -FilePath $MvnwCmd -ArgumentList "spring-boot:run" -WorkingDirectory $BackendDir -NoNewWindow -PassThru

Write-Host "[+] All servers are running!" -ForegroundColor Green
Write-Host "    - Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host "    - Backend:  http://localhost:8080" -ForegroundColor Cyan
Write-Host "    - MongoDB:  127.0.0.1:27017" -ForegroundColor Cyan
Write-Host "Press Ctrl+C in this terminal to stop all servers." -ForegroundColor Gray

# Wait for exit, and kill processes on exit
try {
    while ($true) {
        Start-Sleep -Seconds 1
    }
} finally {
    Write-Host "`n[*] Stopping all servers..." -ForegroundColor Yellow
    Stop-Process -Id $FrontendProcess.Id -Force -ErrorAction SilentlyContinue
    Stop-Process -Id $BackendProcess.Id -Force -ErrorAction SilentlyContinue
    Stop-Process -Id $MongoProcess.Id -Force -ErrorAction SilentlyContinue
    Write-Host "[+] All servers stopped." -ForegroundColor Green
}
