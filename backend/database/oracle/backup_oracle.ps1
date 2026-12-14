param(
    [string]$Container = "parkcontrol-oracle",
    [string]$SystemUser = "system",
    [string]$SystemPassword = $env:ORACLE_SYSTEM_PASSWORD,
    [string]$ServiceName = "XEPDB1",
    [string]$HostDirectory = (Join-Path $PSScriptRoot "../../storage/backups/oracle")
)

# Los comandos nativos (docker/expdp) escriben avance por stderr;
# se controla el resultado con $LASTEXITCODE y no con ErrorActionPreference.
$ErrorActionPreference = "Continue"

if ([string]::IsNullOrWhiteSpace($SystemPassword)) {
    throw "Define ORACLE_SYSTEM_PASSWORD antes de ejecutar el respaldo."
}

$consultaPendientes = @"
SET HEADING OFF FEEDBACK OFF PAGESIZE 0
ALTER SESSION SET CURRENT_SCHEMA = PARKCONTROL;
SELECT COUNT(*) FROM backup_control WHERE estado = 'pendiente';
EXIT;
"@

$textoPendientes = ($consultaPendientes | docker exec -i $Container sqlplus -s "$SystemUser/$SystemPassword@//localhost:1521/$ServiceName" 2>&1) -join "`n"
$pendientes = 0
foreach ($linea in ($textoPendientes -split "`n")) {
    $limpia = $linea.Trim()
    if ($limpia -match '^\d+$') { $pendientes = [int]$limpia }
}

if ($pendientes -eq 0) {
    Write-Host "No hay solicitudes de respaldo pendientes. No se genera un nuevo dump."
    exit 0
}

New-Item -ItemType Directory -Force -Path $HostDirectory | Out-Null

# Data Pump necesita un directorio Oracle dentro del contenedor.
docker exec $Container bash -lc "mkdir -p /tmp/parkcontrol_backups" | Out-Null

$directorioSql = @"
CREATE OR REPLACE DIRECTORY BACKUP_DIR AS '/tmp/parkcontrol_backups';
GRANT READ, WRITE ON DIRECTORY BACKUP_DIR TO parkcontrol;
exit;
"@

$directorioSql | docker exec -i $Container sqlplus -s "$SystemUser/$SystemPassword@//localhost:1521/$ServiceName" | Out-Null

$stamp = Get-Date -Format "yyyyMMdd_HHmmss"
$dump = "parkcontrol_$stamp.dmp"
$log = "parkcontrol_$stamp.log"

Write-Host "Generando respaldo Oracle $dump ..."

$salida = & docker exec $Container bash -lc "expdp $SystemUser/$SystemPassword@//localhost:1521/$ServiceName DIRECTORY=BACKUP_DIR DUMPFILE=$dump LOGFILE=$log SCHEMAS=PARKCONTROL" 2>&1
$codigo = $LASTEXITCODE

if ($codigo -ne 0) {
    $mensaje = "Data Pump falló con código $codigo"
    $sqlError = @"
ALTER SESSION SET CURRENT_SCHEMA = PARKCONTROL;
BEGIN
    FOR r IN (SELECT idBackup FROM backup_control WHERE estado = 'pendiente') LOOP
        pkg_parkcontrol.fallar_backup(r.idBackup, '$mensaje');
    END LOOP;
    COMMIT;
END;
/
exit;
"@
    $sqlError | docker exec -i $Container sqlplus -s "$SystemUser/$SystemPassword@//localhost:1521/$ServiceName" | Out-Null
    $salida | Select-Object -Last 20 | ForEach-Object { Write-Host $_ }
    throw $mensaje
}

docker cp "${Container}:/tmp/parkcontrol_backups/$dump" (Join-Path $HostDirectory $dump) | Out-Null
docker cp "${Container}:/tmp/parkcontrol_backups/$log" (Join-Path $HostDirectory $log) | Out-Null

$sqlOk = @"
ALTER SESSION SET CURRENT_SCHEMA = PARKCONTROL;
BEGIN
    FOR r IN (SELECT idBackup FROM backup_control WHERE estado = 'pendiente') LOOP
        pkg_parkcontrol.completar_backup(r.idBackup, '$dump', 'Data Pump export completado');
    END LOOP;
    COMMIT;
END;
/
exit;
"@

$sqlOk | docker exec -i $Container sqlplus -s "$SystemUser/$SystemPassword@//localhost:1521/$ServiceName" | Out-Null

Write-Host "Respaldo completado:"
Write-Host "  $(Join-Path $HostDirectory $dump)"
Write-Host "  $(Join-Path $HostDirectory $log)"
