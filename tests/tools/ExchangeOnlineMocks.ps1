# Mock Exchange Online cmdlets with in-memory state, for Invoke-RuntimeValidation.ps1 (-Prepend).
# Nothing here talks to a tenant; every call that changes something is logged with Write-Host 'MOCK ...'.
$script:mock = @{ Connected = $false; Full = @{}; SendAs = @{}; Behalf = @{}; Calendar = @{} }
function Connect-ExchangeOnline { [CmdletBinding()] param ([switch]$ShowBanner, [switch]$DisableWAM) $script:mock.Connected = $true; Write-Host 'MOCK Connect-ExchangeOnline' }
function Disconnect-ExchangeOnline { [CmdletBinding(SupportsShouldProcess)] param () $script:mock.Connected = $false; Write-Host 'MOCK Disconnect-ExchangeOnline' }
function Get-ConnectionInformation { [CmdletBinding()] param () if ($script:mock.Connected) { [pscustomobject]@{ State = 'Connected'; UserPrincipalName = 'admin@contoso.test'; TenantID = '00000000-test' } } }
function Get-EXOMailboxFolderStatistics { [CmdletBinding()] param ($Identity, $FolderScope) [pscustomobject]@{ FolderType = 'Calendar'; Name = 'Calendar' } }
function Get-EXOMailbox { [CmdletBinding()] param ($Identity, $Properties) [pscustomobject]@{ GrantSendOnBehalfTo = @($script:mock.Behalf.Keys) } }
function Get-EXOMailboxPermission { [CmdletBinding()] param ($Identity) @([pscustomobject]@{ User = 'NT AUTHORITY\SELF'; AccessRights = 'FullAccess' }) + @($script:mock.Full.Keys | ForEach-Object { [pscustomobject]@{ User = $_; AccessRights = 'FullAccess' } }) }
function Get-EXORecipientPermission { [CmdletBinding()] param ($Identity) @($script:mock.SendAs.Keys | ForEach-Object { [pscustomobject]@{ Trustee = $_; AccessRights = 'SendAs' } }) }
function Get-EXOMailboxFolderPermission { [CmdletBinding()] param ($Identity, $User)
    $rows = @([pscustomobject]@{ User = 'Default'; AccessRights = 'AvailabilityOnly' }) + @($script:mock.Calendar.GetEnumerator() | ForEach-Object { [pscustomobject]@{ User = $_.Key; AccessRights = $_.Value } })
    if ($User) { $rows | Where-Object User -EQ $User } else { $rows } }
function Add-MailboxPermission { [CmdletBinding(SupportsShouldProcess)] param ($Identity, $User, $AccessRights, $InheritanceType, $AutoMapping) $script:mock.Full[$User] = 1; Write-Host "MOCK Add-MailboxPermission $User" }
function Remove-MailboxPermission { [CmdletBinding(SupportsShouldProcess)] param ($Identity, $User, $AccessRights, $InheritanceType) $script:mock.Full.Remove($User); Write-Host "MOCK Remove-MailboxPermission $User" }
function Add-RecipientPermission { [CmdletBinding(SupportsShouldProcess)] param ($Identity, $Trustee, $AccessRights) $script:mock.SendAs[$Trustee] = 1; Write-Host "MOCK Add-RecipientPermission $Trustee" }
function Remove-RecipientPermission { [CmdletBinding(SupportsShouldProcess)] param ($Identity, $Trustee, $AccessRights) $script:mock.SendAs.Remove($Trustee); Write-Host "MOCK Remove-RecipientPermission $Trustee" }
function Set-Mailbox { [CmdletBinding(SupportsShouldProcess)] param ($Identity, $GrantSendOnBehalfTo)
    if ($GrantSendOnBehalfTo.Add) { $script:mock.Behalf[$GrantSendOnBehalfTo.Add] = 1 }; if ($GrantSendOnBehalfTo.Remove) { $script:mock.Behalf.Remove($GrantSendOnBehalfTo.Remove) }; Write-Host 'MOCK Set-Mailbox' }
function Add-MailboxFolderPermission { [CmdletBinding(SupportsShouldProcess)] param ($Identity, $User, $AccessRights) $script:mock.Calendar[$User] = "$AccessRights"; Write-Host "MOCK Add-MailboxFolderPermission $User $AccessRights" }
function Set-MailboxFolderPermission { [CmdletBinding(SupportsShouldProcess)] param ($Identity, $User, $AccessRights) $script:mock.Calendar[$User] = "$AccessRights"; Write-Host "MOCK Set-MailboxFolderPermission $User" }
function Remove-MailboxFolderPermission { [CmdletBinding(SupportsShouldProcess)] param ($Identity, $User) $script:mock.Calendar.Remove($User); Write-Host "MOCK Remove-MailboxFolderPermission $User" }
