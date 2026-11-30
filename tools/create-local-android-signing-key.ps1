$ErrorActionPreference = 'Stop'

if ($env:OS -ne 'Windows_NT') {
  throw 'This helper uses Windows DPAPI and is only available on Windows.'
}
if (-not $env:JAVA_HOME) {
  throw 'Set JAVA_HOME to JDK 17 before creating the Android signing key.'
}

$keytool = Join-Path $env:JAVA_HOME 'bin\keytool.exe'
if (-not (Test-Path -LiteralPath $keytool)) {
  throw "JDK keytool was not found at $keytool."
}

$privateDirectory = Join-Path $HOME '.campusops\week13-release'
$keystorePath = Join-Path $privateDirectory 'campusops-week13.p12'
$passwordPath = Join-Path $privateDirectory 'campusops-week13-password.dpapi'
if ((Test-Path -LiteralPath $keystorePath) -or (Test-Path -LiteralPath $passwordPath)) {
  throw "A local week 13 keystore or password already exists in $privateDirectory; inspect it instead of overwriting it."
}

New-Item -ItemType Directory -Force -Path $privateDirectory | Out-Null
$randomBytes = New-Object byte[] 48
$randomGenerator = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$randomGenerator.GetBytes($randomBytes)
$password = [Convert]::ToBase64String($randomBytes).TrimEnd('=').Replace('+', '-').Replace('/', '_')
[Array]::Clear($randomBytes, 0, $randomBytes.Length)
$randomGenerator.Dispose()

$env:CAMPUSOPS_RELEASE_STORE_PASSWORD = $password
$env:CAMPUSOPS_RELEASE_KEY_PASSWORD = $password
$keyCreated = $false
try {
  & $keytool `
    -genkeypair `
    -v `
    -storetype PKCS12 `
    -keystore $keystorePath `
    -alias campusops-week13 `
    -keyalg RSA `
    -keysize 3072 `
    -validity 3650 `
    -dname 'CN=CampusOps Week 13' `
    -storepass:env CAMPUSOPS_RELEASE_STORE_PASSWORD `
    -keypass:env CAMPUSOPS_RELEASE_KEY_PASSWORD
  if ($LASTEXITCODE -ne 0) {
    throw "keytool exited with status $LASTEXITCODE."
  }
  $keyCreated = $true

  $securePassword = ConvertTo-SecureString -String $password -AsPlainText -Force
  $protectedPassword = ConvertFrom-SecureString -SecureString $securePassword
  Set-Content -LiteralPath $passwordPath -Value $protectedPassword -NoNewline
  $securePassword.Dispose()

  Write-Output "Private keystore created at $keystorePath"
  Write-Output "Its password is DPAPI-protected for this Windows account at $passwordPath"
} catch {
  if ($keyCreated -and (Test-Path -LiteralPath $keystorePath)) {
    Remove-Item -LiteralPath $keystorePath
  }
  if (Test-Path -LiteralPath $passwordPath) {
    Remove-Item -LiteralPath $passwordPath
  }
  throw
} finally {
  Remove-Item Env:\CAMPUSOPS_RELEASE_STORE_PASSWORD -ErrorAction SilentlyContinue
  Remove-Item Env:\CAMPUSOPS_RELEASE_KEY_PASSWORD -ErrorAction SilentlyContinue
  $password = $null
}
