$ErrorActionPreference = 'Stop'
Import-Module (Join-Path $PSScriptRoot 'GEMINI-KEY.psm1') -Force

$nodeCommand = Get-Command node.exe -ErrorAction SilentlyContinue
if (-not $nodeCommand) {
    throw 'No se encontró Node.js 18 o superior.'
}

$hadPreviousKey = Test-Path Env:GEMINI_API_KEY
$previousKey = $env:GEMINI_API_KEY
$secureKey = $null
$plainKey = $null
$pointer = [IntPtr]::Zero

try {
    $secureKey = Read-Host 'Clave de Gemini (no se mostrará)' -AsSecureString
    $env:GEMINI_API_KEY = ''
    if ($secureKey -and $secureKey.Length -gt 0) {
        $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureKey)
        $plainKey = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
        $plainKey = ConvertTo-GeminiApiKey -Value $plainKey
        if ($plainKey.Length -eq 0) {
            throw 'La clave está vacía. No se ejecutó el diagnóstico.'
        }
        $env:GEMINI_API_KEY = $plainKey
        $plainKey = $null
    } else {
        throw 'La clave está vacía. No se ejecutó el diagnóstico.'
    }

    & $nodeCommand.Source (Join-Path $PSScriptRoot 'DIAGNOSTICO-IA.cjs')
    if ($LASTEXITCODE -ne 0) {
        throw 'El diagnóstico no pudo completarse.'
    }
}
finally {
    if ($hadPreviousKey) {
        $env:GEMINI_API_KEY = $previousKey
    } else {
        Remove-Item Env:GEMINI_API_KEY -ErrorAction SilentlyContinue
    }
    $previousKey = $null
    $plainKey = $null
    if ($pointer -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
    }
    if ($secureKey) {
        $secureKey.Dispose()
    }
}
