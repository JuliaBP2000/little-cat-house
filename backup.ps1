param([Parameter(Mandatory)][ValidatePattern('^COM[0-9]+$')][string]$Port)
$ErrorActionPreference = 'Stop'
$tools = Join-Path $PSScriptRoot '..\.little-cat-tools'
$python = Join-Path $tools 'python\python.exe'
$esptool = Join-Path $tools 'core\packages\tool-esptoolpy\esptool.py'
if ($Port -notin [System.IO.Ports.SerialPort]::GetPortNames()) { throw 'Porta ausente' }
$opts = @($esptool,'--chip','esp8266','--port',$Port,'--after','no_reset')
$id = & $python @opts flash_id
$id | Write-Output
if ($LASTEXITCODE -ne 0 -or ($id -join ' ') -notmatch 'Detected flash size: 4MB') { throw 'Flash de 4 MB não confirmada' }
$folder = New-Item -ItemType Directory -Path "$env:LOCALAPPDATA\LittleCatHouse\$([guid]::NewGuid())"
$hashes = @()
foreach ($n in 1,2) {
  $file = Join-Path $folder.FullName "original-$n.bin"
  & $python @opts read_flash 0 0x400000 $file
  if ($LASTEXITCODE -ne 0 -or (Get-Item $file).Length -ne 4194304) { throw 'Leitura incompleta' }
  $hashes += (Get-FileHash -Algorithm SHA256 $file).Hash
}
if ($hashes[0] -ne $hashes[1]) { throw 'Leituras divergentes' }
$hashes[0] | Set-Content (Join-Path $folder.FullName 'sha256.txt')
Write-Output "Leituras idênticas em $folder. Restauração ainda não testada."
