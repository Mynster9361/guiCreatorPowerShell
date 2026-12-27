<#
    UI Automation scenarios for GUI Creator's examples and snippets. Started by Invoke-RuntimeValidation.ps1
    in Windows PowerShell 5.1 (it has the UIAutomation assemblies) while the generated script runs with -KeepOpen.
    Prints PASS/FAIL lines and "FAILS: n". Closes the window it drives unless the scenario closed it.
    Controls are found by AutomationId, which Avalonia takes from x:Name.
#>
param ([string]$Repo, [string]$Scenario, [string]$Work)
$ErrorActionPreference = 'Stop'
Import-Module (Join-Path $Repo 'tests\tools\UIAutomation.psm1')
$AE = [System.Windows.Automation.AutomationElement]
$TS = [System.Windows.Automation.TreeScope]
$CT = [System.Windows.Automation.ControlType]
$script:fails = 0
function Check([bool]$Ok, [string]$What) { if ($Ok) { "PASS $What" } else { "FAIL $What"; $script:fails++ } }
function Cond($p, $v) { New-Object System.Windows.Automation.PropertyCondition($p, $v) }
function Wait-Until([scriptblock]$Test, [int]$Seconds = 10) {
    $deadline = (Get-Date).AddSeconds($Seconds)
    do { try { $__result = & $Test; if ($__result) { return $__result } } catch {}; Start-Sleep -Milliseconds 150 } while ((Get-Date) -lt $deadline)
    $null
}
function Id($Root, [string]$AutomationId) { $Root.FindFirst($TS::Descendants, (Cond $AE::AutomationIdProperty $AutomationId)) }
function Need($Root, [string]$AutomationId) { $el = Wait-Until { Id $Root $AutomationId } 10; if (-not $el) { throw "no element '$AutomationId'" }; $el }
function Click($Root, [string]$AutomationId, [int]$WaitMs = 600) {
    (Need $Root $AutomationId).GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke(); Start-Sleep -Milliseconds $WaitMs
}
function Text($Root, [string]$AutomationId) {
    $el = Need $Root $AutomationId
    $vp = $null
    if ($el.TryGetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern, [ref]$vp)) { return $vp.Current.Value }
    $el.Current.Name
}
function Set-Text($Root, [string]$AutomationId, [string]$Value) {
    (Need $Root $AutomationId).GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern).SetValue($Value)
}
function Set-Toggle($Root, [string]$AutomationId, [bool]$On) {
    $tp = (Need $Root $AutomationId).GetCurrentPattern([System.Windows.Automation.TogglePattern]::Pattern)
    if (($tp.Current.ToggleState -eq 'On') -ne $On) { $tp.Toggle() }
}
function Select-Item($Root, [string]$Name, [string]$Type = 'ListItem') {
    $items = @($Root.FindAll($TS::Descendants, (Cond $AE::ControlTypeProperty $CT::$Type)) | Where-Object { $_.Current.Name -eq $Name -or $_.Current.Name -match ("\s" + [regex]::Escape($Name) + "$") })
    if (-not $items) { throw "no $Type '$Name'" }
    $items[0].GetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern).Select()
}
function Range($Root, [string]$AutomationId) { (Need $Root $AutomationId).GetCurrentPattern([System.Windows.Automation.RangeValuePattern]::Pattern).Current.Value }
function Set-Range($Root, [string]$AutomationId, [double]$Value) { (Need $Root $AutomationId).GetCurrentPattern([System.Windows.Automation.RangeValuePattern]::Pattern).SetValue($Value) }
function Rows($Root, [string]$AutomationId) { @((Need $Root $AutomationId).FindAll($TS::Descendants, (Cond $AE::ControlTypeProperty $CT::DataItem))) }
function Row-Text($Row) { (@($Row.FindAll($TS::Descendants, (Cond $AE::ControlTypeProperty $CT::Text)) | ForEach-Object { $_.Current.Name }) -join ' | ') }
function Find-Window([string]$Title, [int]$Seconds = 15) { Wait-Until { $AE::RootElement.FindFirst($TS::Children, (Cond $AE::NameProperty $Title)) } $Seconds }
function Gone([string]$Title, [int]$Seconds = 10) { [bool](Wait-Until { -not $AE::RootElement.FindFirst($TS::Children, (Cond $AE::NameProperty $Title)) } $Seconds) }
function Label($Root, [string]$Pattern) { @(Get-UILabels $Root | Where-Object { $_ -match $Pattern })[0] }
function Wait-Label($Root, [string]$Pattern, [int]$Seconds = 10) { Wait-Until { Label $Root $Pattern } $Seconds }
function Close-Window($Window) { try { $Window.GetCurrentPattern([System.Windows.Automation.WindowPattern]::Pattern).Close() } catch {} }

Add-Type -AssemblyName System.Windows.Forms
Add-Type @"
using System; using System.Runtime.InteropServices;
public static class GcMouse {
    [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X, Y; }
    [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
    [DllImport("user32.dll")] public static extern void mouse_event(uint f, uint dx, uint dy, uint d, IntPtr e);
    [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
    [DllImport("user32.dll")] public static extern IntPtr WindowFromPoint(POINT p);
    [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
    [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr h);
}
"@
# Real mouse click on an element (for DataGrid rows, which have no UIA selection). Clicks only when the
# point belongs to the element's own process, so nothing else on the screen can be hit.
function Click-Mouse($Window, $Element) {
    [GcMouse]::SetForegroundWindow([IntPtr]$Window.Current.NativeWindowHandle) | Out-Null
    Start-Sleep -Milliseconds 300
    $r = $Element.Current.BoundingRectangle
    $pt = New-Object GcMouse+POINT; $pt.X = [int]($r.Left + [Math]::Min(40, $r.Width / 2)); $pt.Y = [int]($r.Top + $r.Height / 2)
    [uint32]$owner = 0; [GcMouse]::GetWindowThreadProcessId([GcMouse]::WindowFromPoint($pt), [ref]$owner) | Out-Null
    if ($owner -ne $Element.Current.ProcessId) { throw "click point $($pt.X),$($pt.Y) is covered by another window" }
    [GcMouse]::SetCursorPos($pt.X, $pt.Y) | Out-Null
    [GcMouse]::mouse_event(0x2, 0, 0, 0, [IntPtr]::Zero); [GcMouse]::mouse_event(0x4, 0, 0, 0, [IntPtr]::Zero)
    Start-Sleep -Milliseconds 500
}
# Windows common file dialog (owned by the GliderUI server). UIA does not expose its file name box,
# so type into it (it has the focus when the dialog opens) - only while the dialog is the foreground window.
function Find-FileDialog([string]$Title) {
    $top = $AE::RootElement.FindFirst($TS::Children, (Cond $AE::NameProperty $Title))
    if ($top) { return $top }
    foreach ($c in $AE::RootElement.FindAll($TS::Children, [System.Windows.Automation.Condition]::TrueCondition)) {
        if ((Get-Process -Id $c.Current.ProcessId -ErrorAction SilentlyContinue).ProcessName -notlike 'GliderUI*') { continue }
        $d = $c.FindFirst($TS::Descendants, (New-Object System.Windows.Automation.AndCondition((Cond $AE::ClassNameProperty '#32770'), (Cond $AE::NameProperty $Title))))
        if ($d) { return $d }
    }
}
function Use-FileDialog([string]$Title, [string[]]$Entries) {
    $dlg = Wait-Until { Find-FileDialog $Title } 20
    if (-not $dlg) { throw "file dialog '$Title' did not open" }
    $h = [IntPtr]$dlg.Current.NativeWindowHandle
    Start-Sleep -Milliseconds 1000
    foreach ($entry in $Entries) {
        $front = Wait-Until { [GcMouse]::SetForegroundWindow($h) | Out-Null; Start-Sleep -Milliseconds 200; [GcMouse]::GetForegroundWindow() -eq $h } 5
        if (-not $front) { throw "file dialog '$Title' did not come to the front: not typing" }
        if ($entry -eq '<select-current>') { [System.Windows.Forms.SendKeys]::SendWait('^a{BACKSPACE}{ENTER}') } else { [System.Windows.Forms.SendKeys]::SendWait(($entry -replace '([+^%~(){}\[\]])', '{$1}') + '{ENTER}') }
        Start-Sleep -Milliseconds 1500
    }
    if (-not (Wait-Until { -not [GcMouse]::IsWindow($h) } 8)) { throw "file dialog '$Title' is still open" }
}

$w = $null
try {
    switch ($Scenario) {
        'QuickStart' {
            $w = Get-UIWindow 'Hello from PowerShell!' 60
            Click $w 'button'
            Check ((Wait-Until { (Text $w 'button') -eq 'Clicked!' }) -ne $null) "button content after click: '$(Text $w 'button')'"
        }
        'SignInForm' {
            $w = Get-UIWindow 'Hello from PowerShell!' 60
            Set-Text $w 'name' 'Ada'; Set-Text $w 'password' 'secret'
            Click $w 'button' 300
            Check ([bool](Wait-Label $w '^Ada - Logging in\.\.\.$' 3)) 'status shows "Ada - Logging in..."'
            Check (-not (Need $w 'button').Current.IsEnabled) 'Login button disabled while the handler runs'
            Check ([bool](Wait-Label $w '^Success!$' 8)) 'status shows "Success!"'
            Check ([bool](Wait-Until { (Need $w 'button').Current.IsEnabled } 3)) 'Login button enabled again'
        }
        'BasicInput' {
            $w = Get-UIWindow 'Basic Input' 60
            Set-Toggle $w 'toggleButton' $true; Set-Toggle $w 'toggleSwitch' $true; Set-Toggle $w 'checkBox' $true
            Select-UIComboItem $w 0 'Banana'
            Select-Item $w 'Option2' 'RadioButton'
            Set-Range $w 'horizontalSlider' 40; Set-Range $w 'verticalSlider' 60
            Set-Range $w 'numericUpDown' 3
            Start-Sleep -Milliseconds 1000
            Check $true 'inputs changed (handlers checked in the console output)'
        }
        'Cancel' {
            $w = Get-UIWindow 'Cancel Long-Running EventCallback' 60
            Click $w 'startButton' 700
            $mid = Range $w 'progressBar'
            Check ($mid -gt 0 -and $mid -lt 100) "progress moves while running ($mid)"
            Check (-not (Need $w 'startButton').Current.IsEnabled) 'Start disabled while running'
            Click $w 'cancelButton' 600
            Check ((Wait-Until { (Range $w 'progressBar') -eq 0 } 3) -ne $null) "Cancel resets the progress ($(Range $w 'progressBar'))"
            Click $w 'startButton' 100
            Check ((Wait-Until { (Range $w 'progressBar') -eq 100 } 8) -ne $null) "a full run reaches 100 ($(Range $w 'progressBar'))"
            Check ([bool](Wait-Until { (Need $w 'startButton').Current.IsEnabled } 3)) 'Start enabled again'
        }
        'DataGrid' {
            $w = Get-UIWindow 'DataGrid' 60
            $rows = Rows $w 'dataGrid'
            Check ($rows.Count -gt 0) "process rows shown ($($rows.Count) realized)"
            $first = Row-Text $rows[0]
            Click-Mouse $w $rows[0]
            Start-Sleep -Milliseconds 400
            Click $w 'button' 1200
            $after = Row-Text (Rows $w 'dataGrid')[0]
            Check ($after -ne $first) "Remove deletes the selected row ('$($first.Substring(0, [Math]::Min(60, $first.Length)))' gone)"
        }
        'InstallDialog' {
            $w = Wait-Until { foreach ($c in $AE::RootElement.FindAll($TS::Children, [System.Windows.Automation.Condition]::TrueCondition)) {
                        if ((Get-Process -Id $c.Current.ProcessId -ErrorAction SilentlyContinue).ProcessName -like 'GliderUI.Server*' -and (Id $c 'button')) { return $c } } } 60
            if (-not $w) { throw 'install window not found' }
            Click $w 'button' 300
            Check ([bool](Wait-Label $w '^Downloading\.\.\.$' 3)) 'status: Downloading...'
            Check ([bool](Wait-Label $w '^Error!$' 8)) 'status: Error!'
            Check ([bool](Wait-Label $w '^Restoring\.\.\.$' 4)) 'status: Restoring...'
            Check ([bool](Wait-Label $w 'Done!$' 12)) 'status: Done!'
            Check ((Text $w 'button') -eq 'Close') "button now says '$(Text $w 'button')'"
            Click $w 'button' 1500
            Check (-not (Wait-Until { Id $w 'button' } 1)) 'Close closes the window'
            $w = $null
        }
        'MultipleProgressBars' {
            $w = Get-UIWindow 'Multiple ProgressBars' 60
            Click $w 'startButton1' 100; Click $w 'startButton2' 100; Click $w 'startButton3' 300
            Click $w 'pauseButton1' 400
            Check ((Text $w 'pauseButton1') -eq 'Resume') "pause button 1 says '$(Text $w 'pauseButton1')'"
            $p1 = Range $w 'progressBar1'; Start-Sleep -Milliseconds 800
            Check ((Range $w 'progressBar1') -eq $p1 -and (Range $w 'progressBar2') -gt $p1) "bar 1 paused at $p1 while bar 2 runs ($(Range $w 'progressBar2'))"
            Click $w 'pauseButton1' 200
            Check ((Wait-Until { (Range $w 'progressBar1') -eq 100 -and (Range $w 'progressBar2') -eq 100 -and (Range $w 'progressBar3') -eq 100 } 10) -ne $null) 'all three bars reach 100 in parallel'
        }
        'StorageProvider' {
            $w = Get-UIWindow 'Storage Provider' 60
            Click $w 'button0' 0; Use-FileDialog 'Pick Single File' @("$Work\alpha.txt")
            Check ((Wait-Until { (Text $w 'textBox0') -like '*/alpha.txt' } 5) -ne $null) "single file: '$(Text $w 'textBox0')'"
            Click $w 'button1' 0; Use-FileDialog 'Pick Multiple Files' @($Work, '"alpha.txt" "beta.txt"')
            Check ((Wait-Until { $t = Text $w 'textBox1'; $t -like '*alpha.txt*' -and $t -like '*beta.txt*' -and $t -like '*;*' } 5) -ne $null) "multiple files: '$(Text $w 'textBox1')'"
            Click $w 'button2' 0; Use-FileDialog 'Save File' @("$Work\saved-by-test.ps1")
            Check ((Wait-Until { (Text $w 'textBox2') -like '*/saved-by-test.ps1' } 5) -ne $null) "save file: '$(Text $w 'textBox2')'"
            Click $w 'button3' 0; Use-FileDialog 'Pick Folder' @("$Work\folder", '<select-current>')
            Check ((Wait-Until { (Text $w 'textBox3') -like '*/folder*' } 5) -ne $null) "folder: '$(Text $w 'textBox3')'"
        }
        'Wizard' {
            $w = Get-UIWindow 'Setup Wizard' 60
            Check (-not (Need $w 'buttonBack').Current.IsEnabled) 'Back disabled on page 1'
            Click $w 'buttonNext'
            Set-Text $w 'textboxFolder' 'D:\UIA Test'
            Set-Toggle $w 'checkboxUpdates' $false
            Click $w 'buttonAdvanced' 0
            $d = Find-Window 'Advanced Options'
            Check ([bool]$d) 'Advanced... opens the dialog'
            Set-Range $d 'numericThreads' 8
            Select-UIComboItem $d 0 'Preview'
            Click $d 'buttonOK' 800
            Check (Gone 'Advanced Options') 'OK closes the dialog'
            Check ((Text $w 'labelAdvanced') -eq '8 parallel downloads, Preview channel') "dialog result used: '$(Text $w 'labelAdvanced')'"
            Click $w 'buttonNext'
            $summary = Wait-Until { $x = Text $w 'labelSummary'; if ($x -match 'UIA Test') { $x } } 5
            Check ($summary -match 'D:\\UIA Test' -and $summary -match 'updates:\s+no' -and $summary -match '8 parallel') "summary: '$($summary -replace '\s+', ' ')'"
            Check ((Text $w 'buttonNext') -eq 'Install') 'Next says Install on the last page'
            Click $w 'buttonBack'; Check ((Text $w 'buttonNext') -eq 'Next') 'Back returns to page 2'
            Click $w 'buttonNext'; Click $w 'buttonNext'
            Check ((Text $w 'labelSummaryTitle') -like 'Done!*') "finish: '$(Text $w 'labelSummaryTitle')'"
            Check ((Text $w 'buttonCancel') -eq 'Close') 'Cancel became Close'
            Click $w 'buttonCancel' 1500
            Check (Gone 'Setup Wizard') 'Close closes the wizard'
            $w = $null
        }
        'ProjectDashboard' {
            $w = Get-UIWindow 'Project Management' 60
            foreach ($nav in 'Home', 'My tasks', 'Calendar', 'Team', 'Reports', 'Projects') {
                Select-Item $w $nav; Start-Sleep -Milliseconds 700
                Check ($w.Current.IsOffscreen -eq $false) "nav '$nav' (window alive)"
            }
            Select-Item $w 'Mobile App 2.0'; Start-Sleep -Milliseconds 1200
            Check ([bool](Wait-Label $w '^Mobile App 2\.0$' 5)) 'project "Mobile App 2.0" selected'
            foreach ($tab in 'Overview', 'Timeline', 'Files', 'Activity', 'Tasks') { Select-Item $w $tab 'TabItem'; Start-Sleep -Milliseconds 500 }
            Check ($w.Current.IsOffscreen -eq $false) 'all project tabs shown'
            $rows = Rows $w 'gridTasks'
            Check ($rows.Count -gt 0) "task rows: $($rows.Count)"
            Click-Mouse $w $rows[0]; Start-Sleep -Milliseconds 900
            $name = Text $w 'textTaskName'
            Check ([bool]$name -and (Row-Text $rows[0]) -like "*$name*") "selecting a row fills the details ('$name')"
            Set-Text $w 'textTaskName' 'Renamed by UIA'
            Click $w 'buttonSave' 900
            Check ([bool](Wait-Label $w "Saved 'Renamed by UIA'" 5)) 'Save renames the task'
            Click $w 'buttonNewTask' 0
            $d = Find-Window 'New task'; Check ([bool]$d) 'New task dialog opens'
            Set-Text $d 'textNewName' 'Task from UIA'
            Click $d 'buttonNewOK' 1200
            Check ([bool](Wait-Label $w "Added 'Task from UIA'" 5)) 'Add task adds and selects it'
            Check ((Text $w 'textTaskName') -eq 'Task from UIA') 'new task is selected in the details'
            Click $w 'buttonDelete' 0
            $d = Find-Window 'Delete task'; Check ([bool]$d) 'Delete asks for confirmation'
            Click $d 'buttonConfirmCancel' 900
            Check ((Text $w 'textTaskName') -eq 'Task from UIA') 'Cancel keeps the task'
            Click $w 'buttonDelete' 0
            $d = Find-Window 'Delete task'; Click $d 'buttonConfirmDelete' 1200
            Check ([bool](Wait-Label $w "Deleted 'Task from UIA'" 5)) 'confirmed Delete removes it'
            Click $w 'buttonSettings' 0
            $d = Find-Window 'Settings'; Check ([bool]$d) 'Settings dialog opens'
            Click $d 'buttonSettingsCancel' 800; Check (Gone 'Settings') 'Settings Cancel closes it'
            Click $w 'buttonBell' 0
            $d = Find-Window 'Notifications'; Check ([bool]$d) 'Notifications dialog opens'
            Click $d 'buttonNotifyClose' 800; Check (Gone 'Notifications') 'Notifications Close closes it'
            Set-Text $w 'textSearch' 'design'; Start-Sleep -Milliseconds 1200
            Check ($w.Current.IsOffscreen -eq $false) "search 'design' (status: '$(Text $w 'labelStatus')')"
        }
        'Router' {
            $w = Get-UIWindow 'Router DNS & WireGuard Dashboard' 60
            Check ([bool](Wait-Label $w '^DEMO-ROUTER DNS' 40)) 'OpenWrt demo loads at start'
            $routers = [ordered]@{ 'Demo: GL.iNet' = 'AdGuard'; 'Demo: Asus Merlin' = 'Unbound'; 'Demo: FreshTomato' = 'dnsmasq'; 'Demo: DD-WRT' = 'dnsmasq'
                'Demo: UniFi' = 'dnsmasq'; 'Demo: pfSense' = 'Unbound'; 'Demo: OPNsense' = 'Unbound'; 'Demo: OpenWrt' = 'dnsmasq' }
            foreach ($r in $routers.Keys) {
                $before = Text $w 'labelSubtitle'
                Select-UIComboItem $w 0 $r
                $sub = Wait-Until { $t = Text $w 'labelSubtitle'; if ($t -ne $before -and $t -match ('DNS: ' + $routers[$r])) { $t } } 20
                $badge = Wait-Until { $t = Text $w 'labelConn'; if ($t -match 'DEMO$') { $t } } 10
                Check ($sub -and $badge) "$r -> '$sub'"
            }
            foreach ($tab in 'WireGuard DNS path', 'DNS firewall audit (53 / 853 / 443)', 'Raw router snapshot', 'Upstreams & cache engine') { Select-Item $w $tab 'TabItem'; Start-Sleep -Milliseconds 500 }
            Check ($w.Current.IsOffscreen -eq $false) 'all tabs shown'
            Select-Item $w 'DNS firewall audit (53 / 853 / 443)' 'TabItem'
            Set-Text $w 'textFwFilter' 'drop'
            Check ([bool](Wait-Label $w '^MATCHING DNS RULES \(\d+ of \d+\)' 5)) "filter: '$(Label $w '^MATCHING DNS RULES')'"
            Set-Text $w 'textFwFilter' ''
            Click $w 'buttonTheme' 800; Click $w 'buttonTheme' 800
            Check ($w.Current.IsOffscreen -eq $false) 'theme toggled twice'
            Click $w 'buttonProfiles' 0
            $d = Find-Window 'Router connection profiles'; Check ([bool]$d) 'Profiles dialog opens'
            Click $d 'buttonDialogCancel' 800; Check (Gone 'Router connection profiles') 'Profiles Cancel closes it'
            Click $w 'buttonRefresh' 1500
            Check ([bool](Wait-Label $w '^Updated ' 5)) 'Refresh updates the status bar'
        }
        'Exchange' {
            $w = Get-UIWindow 'Exchange Online Access Control' 60
            Check ((Wait-Until { (Text $w 'labelConnection') -eq 'Not connected to Exchange Online' } 5) -ne $null) 'starts not connected'
            Set-Text $w 'textboxMailbox' 'shared@contoso.test'
            Click $w 'buttonCheck' 800
            Check ((Text $w 'labelStatus') -like 'Not connected*') "Check before Connect: '$(Text $w 'labelStatus')'"
            Click $w 'buttonConnect' 1200
            Check ((Wait-Until { (Text $w 'labelConnection') -like 'Connected as admin@contoso.test*' } 5) -ne $null) "connected: '$(Text $w 'labelConnection')'"
            Check ((Text $w 'buttonConnect') -eq 'Reconnect') 'Connect became Reconnect'
            Set-Text $w 'textboxUser' 'ada@contoso.test'
            foreach ($c in 'checkboxSendAs', 'checkboxSendOnBehalf') { Set-Toggle $w $c $false }
            Set-Toggle $w 'checkboxFullAccess' $true; Set-Toggle $w 'checkboxCalendar' $true
            Click $w 'buttonGive' 0
            $d = Find-Window 'Please confirm'; Check ([bool]$d) 'Give asks for confirmation'
            Click $d 'buttonCancel' 800
            Check ((Wait-Until { (Text $w 'labelStatus') -eq 'Cancelled.' } 5) -ne $null) 'Cancel: nothing changed'
            Click $w 'buttonGive' 0
            $d = Find-Window 'Please confirm'; Click $d 'buttonOK' 1500
            Check ((Wait-Until { (Text $w 'labelStatus') -like 'Give access: done*' } 8) -ne $null) "give: '$(Text $w 'labelStatus')'"
            $report = Text $w 'textboxResults'
            Check ($report -match 'Full Access:\s+User\s+AccessRights\s+-+\s+-+\s+ada@contoso\.test' -and $report -match 'Add-MailboxFolderPermission') 'report shows the new Full Access and the commands'
            Click $w 'buttonCheck' 1200
            Check ((Text $w 'textboxResults') -match 'ada@contoso\.test') 'Check Access lists ada'
            Click $w 'buttonRemove' 0
            $d = Find-Window 'Please confirm'; Click $d 'buttonOK' 1500
            Check ((Wait-Until { (Text $w 'labelStatus') -like 'Remove access: done*' } 8) -ne $null) "remove: '$(Text $w 'labelStatus')'"
            Click $w 'buttonClear' 600
            Check ((Text $w 'textboxResults') -eq '' -and (Text $w 'labelStatus') -eq 'Ready') 'Clear empties the report'
            Click $w 'buttonExit' 1500
            Check (Gone 'Exchange Online Access Control') 'Exit closes the window'
            $w = $null
        }
        'Snip11' {
            $d = Find-Window 'Advanced Options' 60; Check ([bool]$d) 'snippet opens the dialog form'
            Click $d 'buttonOK' 1000
            $w = Find-Window 'Setup Wizard' 20; Check ([bool]$w) 'main window opens after the dialog'
        }
        'Snip12' {
            $w = Get-UIWindow 'Setup Wizard' 60
            Click $w 'buttonNext'
            Click $w 'buttonAdvanced' 0
            $d = Find-Window 'Advanced Options'; Check ([bool]$d) 'dialog opens'
            Set-Range $d 'numericThreads' 8
            Click $d 'buttonCancel' 1000
            Check (Gone 'Advanced Options') 'Close-Dialog in the Cancel handler closes the dialog'
            Check ((Text $w 'labelAdvanced') -eq '8 parallel downloads, Stable channel') "result was OK, so the value was used: '$(Text $w 'labelAdvanced')'"
        }
        'Snip13' {
            Use-FileDialog 'Pick a file' @("$Work\alpha.txt")
            $w = Find-Window 'Setup Wizard' 20
            Click $w 'buttonNext'
            Check ((Text $w 'textboxFolder') -eq "$Work\alpha.txt") "picked file in the TextBox: '$(Text $w 'textboxFolder')'"
        }
        'Snip14' {
            Use-FileDialog 'Save as' @("$Work\report-by-test.txt")
            $w = Find-Window 'Setup Wizard' 20
            Click $w 'buttonNext'
            $want = Text $w 'textboxFolder'
            $got = if (Test-Path "$Work\report-by-test.txt") { (Get-Content "$Work\report-by-test.txt" -Raw).Trim() }
            Check ($got -and $got -eq $want) "saved file holds the TextBox text ('$got')"
        }
        'Snip15' {
            Use-FileDialog 'Pick a folder' @("$Work\folder", '<select-current>')
            $w = Find-Window 'Setup Wizard' 20
            Click $w 'buttonNext'
            Check ((Text $w 'textboxFolder').TrimEnd('\') -eq "$Work\folder") "picked folder in the TextBox: '$(Text $w 'textboxFolder')'"
        }
        'MsgBox' {
            $w = Get-UIWindow 'Hello from PowerShell!' 60
            Click $w 'button' 0
            $d = Find-Window 'Confirm'; Check ([bool]$d) "Show-MessageDialog shows '$(if ($d) { @(Get-UILabels $d) -join ' / ' })'"
            Invoke-UIButton $d 'No' 1200
            Check (Gone 'Confirm') 'No closes the dialog'
            Click $w 'button' 0
            $d = Find-Window 'Confirm'; Close-Window $d
            Check (Gone 'Confirm') 'X closes the dialog'
        }
        default { throw "unknown scenario $Scenario" }
    }
} catch {
    "FAIL exception: $($_.Exception.Message) (line $($_.InvocationInfo.ScriptLineNumber))"; $script:fails++
} finally {
    if ($w) { Close-Window $w }
}
"FAILS: $script:fails"
