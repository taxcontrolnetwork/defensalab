$ErrorActionPreference = 'Stop'
Import-Module (Join-Path $PSScriptRoot 'GEMINI-KEY.psm1') -Force

$node = Join-Path $env:ProgramFiles 'nodejs\node.exe'
if (-not (Test-Path $node)) {
    $nodeCommand = Get-Command node -ErrorAction SilentlyContinue
    if (-not $nodeCommand) {
        throw 'No se encontró Node.js. Instala Node.js 18 o superior y vuelve a intentarlo.'
    }
    $node = $nodeCommand.Source
}

$secureKey = Read-Host 'Introduce tu nueva clave de Gemini (no se mostrará)' -AsSecureString
$pointer = [IntPtr]::Zero
$plainKey = $null
try {
    if ($secureKey.Length -eq 0) {
        throw 'La clave está vacía. No se inició DefensaLab.'
    }
    $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureKey)
    $plainKey = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
    $plainKey = ConvertTo-GeminiApiKey -Value $plainKey
    if ($plainKey.Length -eq 0) {
        throw 'La clave está vacía. No se inició DefensaLab.'
    }
    $env:GEMINI_API_KEY = $plainKey
    $plainKey = $null
    Write-Host 'Iniciando DefensaLab en http://127.0.0.1:4173. Mantén esta ventana abierta; Ctrl+C detiene el servidor.'
    & $node (Join-Path $PSScriptRoot 'server.cjs')
    if ($LASTEXITCODE -ne 0) {
        throw "El servidor terminó con código $LASTEXITCODE."
    }
}
finally {
    Remove-Item Env:GEMINI_API_KEY -ErrorAction SilentlyContinue
    $plainKey = $null
    if ($pointer -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
    }
    $secureKey.Dispose()
}
