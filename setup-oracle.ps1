# Bean Voyage: one-click setup for Oracle XE 21c on any Windows laptop.
# It finds Oracle, makes it listen on 127.0.0.1, creates the beanvoyage user,
# builds the tables and test data, and starts the website.
# Run it by double-clicking setup-oracle.cmd (it asks for administrator rights).
$ErrorActionPreference = "Continue"
Set-Location $PSScriptRoot

function Stop-WithMessage($message) {
  Write-Host "`n$message" -ForegroundColor Red
  Read-Host "Press Enter to close"
  exit 1
}

# ---------- 0. Administrator rights (needed to change the Oracle listener) ----------
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
  [Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
  Write-Host "Asking for administrator rights ..." -ForegroundColor Cyan
  Start-Process powershell -Verb RunAs -ArgumentList "-NoProfile -ExecutionPolicy Bypass -NoExit -File `"$PSCommandPath`""
  exit
}

# ---------- 1. Find Oracle and Deno ----------
Write-Host "`n[1/5] Finding Oracle XE and Deno ..." -ForegroundColor Cyan
$oracleHome = $null
foreach ($key in Get-ChildItem "HKLM:\SOFTWARE\Oracle" -ErrorAction SilentlyContinue) {
  $value = (Get-ItemProperty $key.PSPath -ErrorAction SilentlyContinue).ORACLE_HOME
  if ($value -and (Test-Path "$value\bin\sqlplus.exe")) { $oracleHome = $value; break }
}
if (-not $oracleHome) {
  $found = Get-ChildItem "C:\app\*\product\*\dbhomeXE\bin\sqlplus.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($found) { $oracleHome = Split-Path (Split-Path $found.FullName) }
}
if (-not $oracleHome) { Stop-WithMessage "Oracle XE was not found. Install Oracle Database 21c Express Edition first (see README.md)." }
Write-Host "  Oracle: $oracleHome"

if (-not (Get-Command deno -ErrorAction SilentlyContinue)) {
  Stop-WithMessage "Deno was not found. Install it (see README.md), close this window and run the setup again."
}
Write-Host "  Deno:   $((Get-Command deno).Source)"

$env:ORACLE_HOME = $oracleHome
$env:ORACLE_SID = "XE"
$bin = "$oracleHome\bin"

# ---------- 2. Make the listener accept 127.0.0.1 ----------
Write-Host "`n[2/5] Checking the Oracle listener ..." -ForegroundColor Cyan
$listenerOra = "$oracleHome\network\admin\listener.ora"
if (Test-Path $listenerOra) {
  $text = Get-Content $listenerOra -Raw
  if ($text -notmatch "127\.0\.0\.1") {
    Copy-Item $listenerOra "$listenerOra.bak" -Force
    $line = "      (ADDRESS = (PROTOCOL = TCP)(HOST = 127.0.0.1)(PORT = 1521))"
    $regex = [regex]"(?s)(LISTENER\s*=.*?\(DESCRIPTION\s*=\s*\r?\n)"
    $text = $regex.Replace($text, "`$1$line`r`n", 1)
    Set-Content $listenerOra $text -Encoding ASCII
    Write-Host "  Added 127.0.0.1 to listener.ora (backup: listener.ora.bak)"
  } else {
    Write-Host "  listener.ora already has 127.0.0.1"
  }
}

foreach ($service in Get-Service -Name "Oracle*TNSListener", "OracleServiceXE" -ErrorAction SilentlyContinue) {
  if ($service.Status -ne "Running") {
    Write-Host "  Starting $($service.Name) ..."
    Start-Service $service.Name
  }
}
& "$bin\lsnrctl.exe" reload | Select-String "completed|TNS-" | ForEach-Object { Write-Host "  $_" }

# ---------- 3. Register the database and create the beanvoyage user ----------
Write-Host "`n[3/5] Creating the beanvoyage database user ..." -ForegroundColor Cyan
$sql = @"
WHENEVER SQLERROR CONTINUE
SET FEEDBACK ON
ALTER SYSTEM SET LOCAL_LISTENER='(ADDRESS=(PROTOCOL=TCP)(HOST=127.0.0.1)(PORT=1521))' SCOPE=BOTH;
ALTER SYSTEM REGISTER;
ALTER PLUGGABLE DATABASE XEPDB1 OPEN;
ALTER PLUGGABLE DATABASE XEPDB1 SAVE STATE;
ALTER SESSION SET CONTAINER = XEPDB1;
DECLARE
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM dba_users WHERE username = 'BEANVOYAGE';
  IF n = 0 THEN
    EXECUTE IMMEDIATE 'CREATE USER beanvoyage IDENTIFIED BY "BeanVoyage2026"';
  ELSE
    EXECUTE IMMEDIATE 'ALTER USER beanvoyage IDENTIFIED BY "BeanVoyage2026" ACCOUNT UNLOCK';
  END IF;
END;
/
GRANT CREATE SESSION, CREATE TABLE, CREATE SEQUENCE, CREATE PROCEDURE, CREATE VIEW TO beanvoyage;
ALTER USER beanvoyage QUOTA UNLIMITED ON USERS;
EXIT
"@
$sql | & "$bin\sqlplus.exe" -S "/ as sysdba"

Write-Host "`nWaiting 15 seconds for the database to register ..." -ForegroundColor Cyan
Start-Sleep 15
$ok = (Test-NetConnection 127.0.0.1 -Port 1521 -WarningAction SilentlyContinue).TcpTestSucceeded
Write-Host "  Oracle reachable on 127.0.0.1:1521 -> $ok"
if (-not $ok) { Stop-WithMessage "Oracle is still not reachable. Restart the computer once, then run this setup again." }

# ---------- 4. Tables and test data ----------
Write-Host "`n[4/5] Creating the Bean Voyage tables and test data ..." -ForegroundColor Cyan
deno task db:create
if ($LASTEXITCODE -ne 0) { Stop-WithMessage "db:create failed. Copy the red error text above and send it on." }

# ---------- 5. Start the site ----------
Write-Host "`n[5/5] Starting the website on http://localhost:8000 ..." -ForegroundColor Green
Start-Process "http://localhost:8000"
deno task serve
