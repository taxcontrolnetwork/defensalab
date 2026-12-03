function ConvertTo-GeminiApiKey {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)]
        [AllowEmptyString()]
        [string]$Value
    )

    $trimCharacters = [char[]]@([char]32, [char]13, [char]10)
    $startMarker = [string][char]27 + '[200~'
    $endMarker = [string][char]27 + '[201~'
    $normalized = $Value.Trim($trimCharacters)

    if ($normalized.StartsWith($startMarker, [StringComparison]::Ordinal)) {
        $normalized = $normalized.Substring($startMarker.Length).Trim($trimCharacters)
    }
    if ($normalized.EndsWith($endMarker, [StringComparison]::Ordinal)) {
        $normalized = $normalized.Substring(0, $normalized.Length - $endMarker.Length).Trim($trimCharacters)
    }

    foreach ($character in $normalized.ToCharArray()) {
        if ([char]::IsControl($character)) {
            throw 'La clave contiene caracteres de control. Vuelve a pegarla sin esos caracteres.'
        }
    }

    return $normalized
}

Export-ModuleMember -Function ConvertTo-GeminiApiKey
