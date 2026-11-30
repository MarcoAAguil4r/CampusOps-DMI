$ErrorActionPreference = 'Stop'

if ($env:OS -ne 'Windows_NT') {
  throw 'This helper uses Windows DPAPI and is only available on Windows.'
}

$privateDirectory = Join-Path $HOME '.campusops\week13-release'
$keystorePath = Join-Path $privateDirectory 'campusops-week13.p12'
$passwordPath = Join-Path $privateDirectory 'campusops-week13-password.dpapi'
if (-not (Test-Path -LiteralPath $keystorePath) -or -not (Test-Path -LiteralPath $passwordPath)) {
  throw "Create the local signing key first with tools\create-local-android-signing-key.ps1."
}
if (-not $env:JAVA_HOME -or -not $env:ANDROID_HOME -and -not $env:ANDROID_SDK_ROOT) {
  throw 'Set JAVA_HOME and ANDROID_HOME (or ANDROID_SDK_ROOT) for JDK 17 and the Android SDK.'
}

$repositoryRoot = Split-Path -Parent $PSScriptRoot
if ($repositoryRoot -match '[^\x00-\x7F]') {
  throw 'Android NDK requires an ASCII-only repository path on Windows; move the repository before building.'
}

$releaseVariableNames = @(
  'CAMPUSOPS_RELEASE_STORE_FILE',
  'CAMPUSOPS_RELEASE_STORE_PASSWORD',
  'CAMPUSOPS_RELEASE_KEY_ALIAS',
  'CAMPUSOPS_RELEASE_KEY_PASSWORD'
)
$previousReleaseEnvironment = @{}
foreach ($name in $releaseVariableNames) {
  $previousReleaseEnvironment[$name] = [Environment]::GetEnvironmentVariable($name, 'Process')
}

$securePassword = $null
$passwordPointer = [IntPtr]::Zero
$locationPushed = $false
try {
  $encryptedPassword = [System.IO.File]::ReadAllText($passwordPath).Trim()
  $securePassword = ConvertTo-SecureString -String $encryptedPassword
  $passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
  $password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)

  Push-Location -LiteralPath $repositoryRoot
  $locationPushed = $true
  $env:CAMPUSOPS_RELEASE_STORE_FILE = $keystorePath
  $env:CAMPUSOPS_RELEASE_STORE_PASSWORD = $password
  $env:CAMPUSOPS_RELEASE_KEY_ALIAS = 'campusops-week13'
  $env:CAMPUSOPS_RELEASE_KEY_PASSWORD = $password
  npm run package:android
  if ($LASTEXITCODE -ne 0) {
    throw "Android release build exited with status $LASTEXITCODE."
  }
} finally {
  foreach ($name in $releaseVariableNames) {
    $previousValue = $previousReleaseEnvironment[$name]
    if ($null -eq $previousValue) {
      Remove-Item "Env:\$name" -ErrorAction SilentlyContinue
    } else {
      Set-Item "Env:\$name" -Value $previousValue
    }
  }
  if ($passwordPointer -ne [IntPtr]::Zero) {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
  }
  if ($securePassword) {
    $securePassword.Dispose()
  }
  $encryptedPassword = $null
  $password = $null
  if ($locationPushed) {
    Pop-Location
  }
}
