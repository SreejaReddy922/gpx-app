# package-all.ps1
# Build frontend + backend and create one zip package.

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$frontend = Join-Path $root 'frontend'
$backend = Join-Path $root 'backend'
$dist = Join-Path $root 'dist'
$distFrontend = Join-Path $dist 'frontend'
$distBackend = Join-Path $dist 'backend'

Write-Host 'Cleaning previous output...'
Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $dist
New-Item -ItemType Directory -Force -Path $distFrontend, $distBackend | Out-Null

Write-Host 'Building frontend...'
Push-Location $frontend
npm install
npm run build
Pop-Location

Write-Host 'Copying frontend build to backend/wwwroot...'
$wwwroot = Join-Path $backend 'wwwroot'
Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $wwwroot
New-Item -ItemType Directory -Force $wwwroot | Out-Null
Copy-Item -Recurse -Force -Path (Join-Path $frontend 'build\*') -Destination $wwwroot
Copy-Item -Recurse -Force -Path (Join-Path $frontend 'build\*') -Destination $distFrontend

Write-Host 'Building backend...'
Push-Location $backend
dotnet restore
dotnet publish -c Release -o publish
Pop-Location
Copy-Item -Recurse -Force -Path (Join-Path $backend 'publish\*') -Destination $distBackend

Write-Host 'Creating distributable zip...'
$package = Join-Path $root 'gpx-app-package.zip'
Remove-Item -Force -ErrorAction SilentlyContinue $package
Compress-Archive -Path (Join-Path $dist '*') -DestinationPath $package -Force

Write-Host "Done. Package created: $package"
Write-Host "To run: dotnet backend.dll (or backend.exe in dist/backend) in backend/publish and browse http://localhost:5000"