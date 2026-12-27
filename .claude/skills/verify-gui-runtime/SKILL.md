---
name: verify-gui-runtime
description: Run GUI Creator generated scripts against real GliderUI on Windows and drive the window like a user (UI Automation) - show/close smoke tests, clicking buttons, typing, toggling, combo boxes, dialogs, mocked external cmdlets. Use whenever a change to code generation, examples, snippets or the launcher must be proven to work at run time (CI only parses scripts).
---

# Verify generated scripts at run time

CI checks syntax only. Anything that touches `js/codegen.js`, `js/controls.js`, `js/examples.js`, `js/snippets.js` or `Start-GuiCreator.ps1` should be run for real on Windows with GliderUI installed. Windows will briefly appear on the developer's screen; that is expected.

**GliderUI version:** generated scripts need GliderUI 0.8.0+ (`GC.GLIDERUI_MIN`), and with the default GliderUISetup they **install or update it into the user's profile** when it is missing or older. Check first with `Get-Module -ListAvailable GliderUI, GliderUI.Server.*`:

- **0.8.0 or later is installed:** use it as it is. Don't add another copy of the same version: GliderUI 0.6.0 then finds two server modules, joins their paths into one, and the window never starts ("An error occurred trying to start process '...0.6.0 C:\...\0.6.0/bin/...'", then "Object type mapping not found").
- **Only an older GliderUI:** don't let a test install into the profile. Save the minimum version to a temp folder and put it first on `PSModulePath` for the test processes:

```powershell
$mods = Join-Path $env:TEMP 'gc-gliderui-080'
New-Item -ItemType Directory -Force $mods | Out-Null          # Save-PSResource needs the folder
Save-PSResource -Name GliderUI, GliderUI.Server.win-x64 -Version 0.8.0 -Path $mods -Repository PSGallery -TrustRepository
$env:PSModulePath = $mods + [IO.Path]::PathSeparator + $env:PSModulePath   # child processes inherit it
```

## Full run: every example and interactive snippet

```powershell
./tests/tools/Invoke-RuntimeValidation.ps1                  # ~6 minutes; -Only Router, Exchange for a subset
```

It generates the scripts, then drives each window with the scenarios in `tests/tools/UIScenarios.ps1` (Exchange with `ExchangeOnlineMocks.ps1`), checks the console output and exits 1 if any case fails. It stops when the installed GliderUI is older than `GC.GLIDERUI_MIN`. When you add an example or an interactive snippet, add a case there and a scenario that checks what the user would see.

## Smoke test: show, check every control, close

```powershell
node tests/build-test-scripts.mjs "$env:TEMP\gc-out"          # or export a design from the designer
./tests/tools/Test-GeneratedScript.ps1 -Path "$env:TEMP\gc-out\examples\BasicInput.ps1"
# -> OK: window shown, 11 controls found   (exit code = the script's)
```

- Run it for every example and `all-controls.ps1` after generator changes (a loop over `*.ps1`).
- `-Prepend (Get-Content mocks.ps1 -Raw)` injects mock functions at the start of the startup form's script. Use this for every external dependency (`Connect-ExchangeOnline`, `Get-EXO*`, `Connect-MgGraph`, AD, …). Mocks should use `[CmdletBinding()]` with the real parameter names (plus `SupportsShouldProcess` when the script passes `-Confirm`), keep in-memory state, and `Write-Host "MOCK ..."` their calls so you can assert them.

## Drive the window like a user

Start the script with `-KeepOpen` as a separate process, then drive it from **Windows PowerShell 5.1**, which has the UI Automation assemblies. With `-KeepOpen` nothing closes the window except the driver, so the driver closes it in `finally`. If the run is still alive after that, kill its whole process tree. That tree is the test `pwsh`, the generated script's `pwsh` and the GliderUI server it started. Killing by this PID never touches the developer's own GliderUI windows.

```powershell
$out = Join-Path $env:TEMP "gc-ui-$PID.log"
$run = Start-Process pwsh -PassThru -RedirectStandardOutput $out -ArgumentList '-NoProfile', '-File',
    "$PWD\tests\tools\Test-GeneratedScript.ps1", '-Path', $script, '-KeepOpen'
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command @'
Import-Module ./tests/tools/UIAutomation.psm1
$w = $null
try {
    $w = Get-UIWindow 'Window Title'
    Set-UIText $w 0 'shared@contoso.com'          # Nth TextBox
    Switch-UIToggle $w 'Full Access'              # CheckBox / ToggleSwitch by its text
    Select-UIComboItem $w 0 'Editor'
    Invoke-UIButton $w 'Give Access'
    $d = Get-UIWindow 'Please confirm'; Invoke-UIButton $d 'Continue'   # dialogs are separate windows
    Get-UILabels $w; Get-UIText $w 2
} finally {
    if ($w) { Close-UIWindow $w }
}
'@
if (-not $run.WaitForExit(30000)) { $run.Kill($true); 'TIMEOUT: killed the test process tree' }
Get-Content $out
# Killed children release the log a moment later, so retry briefly.
foreach ($i in 1..10) { try { Remove-Item $out -ErrorAction Stop; break } catch { Start-Sleep -Milliseconds 500 } }
```

- If the run had to be killed, `Test-GeneratedScript`'s `finally` did not run, so its copy `%TEMP%\gc-test-<id>.ps1` is left behind. Remove `gc-test-*.ps1` files that no running process uses.
- If the startup window never appeared (`Get-UIWindow` threw), `$w` is `$null`, so the kill above is what ends the run.

## Rules learned the hard way

- **Find controls by AutomationId:** Avalonia uses the `x:Name` as the AutomationId, which is more robust than button texts (many contain an icon glyph, and labels can carry prefixes such as `● DEMO`).
- **DataGrid rows have no SelectionItem pattern.** Select a row with a real mouse click at its BoundingRectangle, after checking with `WindowFromPoint` that the point belongs to the GliderUI process.
- **The Windows file pickers expose no file name box or Open button to UIA** (only their toolbar). Bring the dialog to the front, check `GetForegroundWindow()` is the dialog, then type the path and Enter with `SendKeys`. A folder picker only navigates on Enter; a second Enter with an empty name box selects the folder. Owned pickers appear in the UIA tree under the GliderUI window (class `#32770`), not at the root.
- **Snippet test scripts** (`build-test-scripts.mjs` → `snippets/*.ps1`) append each snippet at load time. The interactive ones (dialog form, `Close-Dialog`, pickers) then run before `Show()`, so a plain smoke test waits for a human; drive them, and test `Close-Dialog` inside a handler.
- In a helper like `Wait-Until { ... }`, don't name its local variables like the caller's: the script block sees the helper's variables first (dynamic scoping).
- **Main-runspace callbacks only run inside `WaitForClosed()`.** A harness that sleeps before it reaches `WaitForClosed()` makes handlers look broken. `Test-GeneratedScript` handles this; with `-KeepOpen` the real loop runs.
- **Don't raise events from PowerShell.** Raising Avalonia events with `RaiseEvent` and client-made event args crashes the GliderUI server. Use UI Automation.
- **The first GliderUI start can take more than 10 seconds.** `Get-UIWindow` waits 30 s.
- Simulating "GliderUI / server not installed":
  - **Never uninstall.** Move `Documents\PowerShell\Modules\<module>` aside into a temp folder and move it back afterwards, checking the result with `Get-Module -ListAvailable`.
  - Or start the process with a `PSModulePath` that links (junction) only some modules. Note that a new `pwsh` re-adds the user module path itself.
- **Sign-in (WAM)** needs a console window. Test processes started with `CreateNoWindow` have none, so start them from a real console when that matters: `Start-Process pwsh -WindowStyle Minimized`.
- **Clean up only what you started.** Check `Get-Process GliderUI*` and each process's parent. The developer may have GliderUI windows open from VS Code; leave those alone.
- **Never sign in to a real Microsoft 365 tenant, AD or another service.** Ask the user to do the final real sign-in.

## Report

Say what ran (each scenario), how (mocks, real console or not), the results, and what was not tested in real life, such as real sign-in or the file pickers.
