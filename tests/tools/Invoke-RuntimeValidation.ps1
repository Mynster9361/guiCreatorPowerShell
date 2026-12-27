<#
.SYNOPSIS
    Runs every example and every interactive snippet against the installed GliderUI and drives each
    window like a user (UI Automation), then checks the script's console output.
.DESCRIPTION
    Windows only. Generates the test scripts (node tests/build-test-scripts.mjs), starts each one with
    Test-GeneratedScript.ps1 -KeepOpen and runs its scenario from UIScenarios.ps1 in Windows PowerShell 5.1.
    A case fails on a failed check, an expected console line that is missing, an error in the console,
    a non-zero exit code, or a script that does not exit after its window closed (then only that run's
    own process tree is killed).

    Windows, dialogs and file pickers appear on the screen while it runs (a few minutes). The pickers get
    typed input with SendKeys, but only while the picker is the foreground window.

    Exchange Online is never contacted: ExchangeOnlineMocks.ps1 is injected with -Prepend.
    The installed GliderUI must be at least GC.GLIDERUI_MIN, otherwise the generated scripts would
    install it into the profile; the script stops instead.
.PARAMETER Only
    Run only the cases with these names (see the list in the output, e.g. Router, 'snippet: folder picker').
.PARAMETER SkipBuild
    Use the scripts already generated in $env:TEMP\gc-out.
.EXAMPLE
    ./tests/tools/Invoke-RuntimeValidation.ps1
.EXAMPLE
    ./tests/tools/Invoke-RuntimeValidation.ps1 -Only Router, Exchange
#>
param ([string[]]$Only, [switch]$SkipBuild)
$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$out = Join-Path ([IO.Path]::GetTempPath()) 'gc-out'

# Never let a test install GliderUI into the profile.
$minimum = [version]([regex]::Match((Get-Content (Join-Path $repo 'js\codegen.js') -Raw), "GC\.GLIDERUI_MIN = '([\d.]+)'").Groups[1].Value)
$installed = Get-Module -ListAvailable GliderUI | Sort-Object Version -Descending | Select-Object -First 1
if (-not $installed -or $installed.Version -lt $minimum) {
    throw "GliderUI $minimum or later must be installed first (found: $(if ($installed) { $installed.Version } else { 'none' })). Install it, or put a saved copy first on PSModulePath (see the verify-gui-runtime skill)."
}
"GliderUI $($installed.Version) from $($installed.ModuleBase)"

if (-not $SkipBuild) {
    & node (Join-Path $repo 'tests\build-test-scripts.mjs') $out
    if ($LASTEXITCODE) { throw 'build-test-scripts.mjs failed' }
}

$work = Join-Path ([IO.Path]::GetTempPath()) "gc-validate-$PID"
New-Item -ItemType Directory -Force $work, (Join-Path $work 'folder') | Out-Null
Set-Content (Join-Path $work 'alpha.txt') 'alpha'
Set-Content (Join-Path $work 'beta.txt') 'beta'
$mockFile = Join-Path $work 'mocks.ps1'
Copy-Item (Join-Path $PSScriptRoot 'ExchangeOnlineMocks.ps1') $mockFile

function Get-Snippet([string]$Pattern) {
    $file = Get-ChildItem (Join-Path $out 'snippets') -Filter "*$Pattern*.ps1" | Select-Object -First 1
    if (-not $file) { throw "no generated snippet script matching '$Pattern'" }
    $file.FullName
}

# Show-MessageDialog test: QuickStart's button calls it and prints the answer.
$messageBoxTest = {
    param ($Function)
    {
        param ($Text)
        $call = "`$a = Show-MessageDialog -Owner `$formHello -Title 'Confirm' -Message 'Continue?' -Buttons 'Yes', 'No'`n    Write-Host `"ANSWER: [`$a]`""
        $Text.Replace("`$button.Content = 'Clicked!'", $call).Replace('#region Script - formHello', "#region Script - formHello`n$Function")
    }.GetNewClosure()
}
$snippet10 = [regex]::Match((Get-Content (Get-Snippet 'Confirmation-box') -Raw), '(?s)function Show-MessageDialog \{.*?\n\}').Value
$exchangeExpect = 'MOCK Connect-ExchangeOnline', 'MOCK Add-MailboxPermission ada@contoso.test', 'MOCK Add-MailboxFolderPermission ada@contoso.test',
    'MOCK Remove-MailboxPermission ada@contoso.test', 'MOCK Remove-MailboxFolderPermission ada@contoso.test', 'MOCK Disconnect-ExchangeOnline'

# N = scenario in UIScenarios.ps1; Expect = regexes the console output must contain.
$cases = @(
    @{ N = 'QuickStart'; P = "$out\examples\QuickStart.ps1" }
    @{ N = 'SignInForm'; P = "$out\examples\SignInForm.ps1" }
    @{ N = 'BasicInput'; P = "$out\examples\BasicInput.ps1"; Expect = 'Toggled \[True\]', 'Checked \[True\]', 'Selection changed to \[Banana\]', 'Selection changed to \[Option2\]', 'Slider value changed to \[40\]', 'Slider value changed to \[60\]', 'NumericUpDown value changed to \[3\]' }
    @{ N = 'Cancel'; P = "$out\examples\CancelLongRunningEventCallback.ps1" }
    @{ N = 'DataGrid'; P = "$out\examples\DataGrid.ps1" }
    @{ N = 'InstallDialog'; P = "$out\examples\InstallDialog.ps1" }
    @{ N = 'MultipleProgressBars'; P = "$out\examples\MultipleProgressBars.ps1" }
    @{ N = 'StorageProvider'; P = "$out\examples\StorageProvider.ps1" }
    @{ N = 'Wizard'; P = "$out\examples\GUICreator.ps1" }
    @{ N = 'ProjectDashboard'; P = "$out\examples\ProjectDashboard.ps1" }
    @{ N = 'Router'; P = "$out\examples\RouterDnsDashboard.ps1"; AppData = $true }
    @{ N = 'Exchange'; P = "$out\examples\ExchangeOnlineAccessRights.ps1"; Mocks = $true; Expect = $exchangeExpect }
    @{ N = 'Exchange'; Label = 'Exchange (repo export)'; P = "$repo\examples\ExchangeOnlineAccessControl.ps1"; Mocks = $true; Expect = $exchangeExpect }
    @{ N = 'Snip11'; Label = 'snippet: dialog form'; P = (Get-Snippet 'Show-a-dialog-form'); Expect = 'DialogResult\s*:\s*OK', 'numericThreads\s*:\s*4' }
    # The generator appends a snippet at load time; Close-Dialog belongs in a handler, so test it in the Cancel handler.
    @{ N = 'Snip12'; Label = 'snippet: Close-Dialog'; P = (Get-Snippet 'Close-this-dialog'); Transform = { param ($Text)
            $line = "`nClose-Dialog 'OK'`n#endregion"
            if ($Text.IndexOf($line) -lt 0) { throw 'the appended Close-Dialog line was not found' }
            $Text.Replace($line, "`n`$buttonCancel_Click = {`n    param (`$argumentList, `$s, `$e)`n    Close-Dialog 'OK'`n}`n#endregion") } }
    @{ N = 'Snip13'; Label = 'snippet: open file picker'; P = (Get-Snippet 'Open-file-picker') }
    @{ N = 'Snip14'; Label = 'snippet: save file picker'; P = (Get-Snippet 'Save-file-picker') }
    @{ N = 'Snip15'; Label = 'snippet: folder picker'; P = (Get-Snippet 'Folder-picker') }
    @{ N = 'MsgBox'; Label = 'snippet: Confirmation box'; P = "$out\examples\QuickStart.ps1"; Transform = (& $messageBoxTest $snippet10); Expect = 'ANSWER: \[No\]', 'ANSWER: \[\]' }
    @{ N = 'MsgBox'; Label = 'snippets/Show-MessageDialog.ps1'; P = "$out\examples\QuickStart.ps1"; Transform = (& $messageBoxTest (Get-Content "$repo\snippets\Show-MessageDialog.ps1" -Raw)); Expect = 'ANSWER: \[No\]', 'ANSWER: \[\]' }
)

$failed = [System.Collections.Generic.List[string]]::new()
$i = 0
foreach ($c in $cases) {
    $i++
    $label = if ($c.Label) { $c.Label } else { $c.N }
    if ($Only -and $label -notin $Only -and $c.N -notin $Only) { continue }
    "===== $label"
    $fails = 0
    $path = $c.P
    if ($c.Transform) {
        $path = Join-Path $work "case$i.ps1"
        Set-Content $path (& $c.Transform (Get-Content $c.P -Raw)) -Encoding utf8
    }
    $log = Join-Path $work "case$i.log"
    $test = Join-Path $PSScriptRoot 'Test-GeneratedScript.ps1'
    $argList = if ($c.Mocks) { '-NoProfile', '-Command', "& '$test' -Path '$path' -KeepOpen -Prepend (Get-Content '$mockFile' -Raw)" }
    else { '-NoProfile', '-File', $test, '-Path', $path, '-KeepOpen' }
    $savedAppData = $env:APPDATA
    if ($c.AppData) { $env:APPDATA = Join-Path $work "appdata$i"; New-Item -ItemType Directory -Force $env:APPDATA | Out-Null }   # fresh settings
    try {
        $run = Start-Process pwsh -PassThru -RedirectStandardOutput $log -RedirectStandardError "$log.err" -ArgumentList $argList
    } finally {
        $env:APPDATA = $savedAppData
    }
    $driver = powershell.exe -NoProfile -STA -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'UIScenarios.ps1') -Repo $repo -Scenario $c.N -Work $work
    $driver | Where-Object { $_ -notmatch '^FAILS:' }
    $fails += [int](($driver | Where-Object { $_ -match '^FAILS: \d+' } | Select-Object -Last 1) -replace '\D', '')
    if (-not ($driver -match '^FAILS: \d+')) { 'FAIL the scenario did not finish'; $fails++ }
    if (-not $run.WaitForExit(30000)) { $run.Kill($true); 'FAIL the script did not exit after its window closed: killed its process tree'; $fails++ }
    $console = (Get-Content $log -Raw -ErrorAction SilentlyContinue) + (Get-Content "$log.err" -Raw -ErrorAction SilentlyContinue)
    foreach ($e in @($c.Expect)) { if ($e) { if ($console -match $e) { "PASS console: $e" } else { "FAIL console lacks: $e"; $fails++ } } }
    $errors = @(($console -split "`r?`n") | Where-Object { $_ -match 'Exception|Error|error:|at line|Unhandled|already exists' })
    if ($errors) { 'FAIL errors in the console:'; $errors | Select-Object -First 8 | ForEach-Object { "    $_" }; $fails++ } else { 'PASS no errors in the console' }
    if ($run.ExitCode -ne 0) { "FAIL exit code $($run.ExitCode)"; $fails++ }
    "-> $label : $(if ($fails) { "$fails FAILED" } else { 'OK' })"
    if ($fails) { $failed.Add($label) }
}
foreach ($try in 1..10) { try { Remove-Item $work -Recurse -Force -ErrorAction Stop; break } catch { Start-Sleep -Milliseconds 500 } }   # killed runs release logs late
if ($failed.Count) { "FAILED: $($failed -join ', ')"; exit 1 }
'ALL PASSED'
