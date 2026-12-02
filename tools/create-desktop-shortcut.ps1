# Puts "NGI Presentation" on this user's Desktop, pointing at wherever this
# folder is right now. Run by START PRESENTATION.bat on a first start, so a
# colleague who unzips the folder gets the icon without doing anything.
# Does nothing when the Desktop shortcut already points here.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$bat  = Join-Path $root 'START PRESENTATION.bat'
$ico  = Join-Path $root 'NGI Presentation.ico'
$lnk  = Join-Path ([Environment]::GetFolderPath('Desktop')) 'NGI Presentation.lnk'
$sh   = New-Object -ComObject WScript.Shell

if (Test-Path $lnk) {
  if ($sh.CreateShortcut($lnk).TargetPath -eq $bat) { exit 0 }
}

$s = $sh.CreateShortcut($lnk)
$s.TargetPath       = $bat
$s.Arguments        = '/shortcut'
$s.WorkingDirectory = $root
if (Test-Path $ico) { $s.IconLocation = "$ico,0" }
$s.WindowStyle      = 7
$s.Description      = 'Start the NGI presentation'
$s.Save()
