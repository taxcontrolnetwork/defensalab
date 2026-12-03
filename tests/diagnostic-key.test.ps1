$ErrorActionPreference = 'Stop'
Import-Module (Join-Path $PSScriptRoot '..\GEMINI-KEY.psm1') -Force

function Assert-KeyEquals {
    param([string]$Actual, [string]$Expected)
    if ($Actual -cne $Expected) {
        throw 'La normalización de la clave no conservó el valor esperado.'
    }
}

function Assert-ControlRejected {
    param([string]$Value)
    $rejected = $false
    try {
        $null = ConvertTo-GeminiApiKey -Value $Value
    } catch {
        $rejected = $true
        if ($_.Exception.Message -ne 'La clave contiene caracteres de control. Vuelve a pegarla sin esos caracteres.') {
            throw 'El rechazo de caracteres de control no devolvió el mensaje esperado.'
        }
    }
    if (-not $rejected) {
        throw 'Se aceptó una clave con caracteres de control.'
    }
}

$fakeKey = 'fake-Key_01+/=.-'
$startMarker = [string][char]27 + '[200~'
$endMarker = [string][char]27 + '[201~'

Assert-KeyEquals (ConvertTo-GeminiApiKey -Value (" `r`n" + $fakeKey + "`n ")) $fakeKey
Assert-KeyEquals (ConvertTo-GeminiApiKey -Value ($startMarker + "  " + $fakeKey + "`r`n" + $endMarker)) $fakeKey
Assert-KeyEquals (ConvertTo-GeminiApiKey -Value ($startMarker + $fakeKey)) $fakeKey
Assert-KeyEquals (ConvertTo-GeminiApiKey -Value ($fakeKey + $endMarker)) $fakeKey
Assert-KeyEquals (ConvertTo-GeminiApiKey -Value $fakeKey) $fakeKey
Assert-ControlRejected ($fakeKey + [char]9 + 'tail')
Assert-ControlRejected ('head' + [char]27 + $fakeKey)

Write-Output 'Diagnóstico de clave: pruebas aprobadas.'
