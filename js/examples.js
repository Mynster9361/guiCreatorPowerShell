/* GUI Creator - GliderUI examples rebuilt as designer projects.
 * Ported from https://github.com/mdgrs-mei/GliderUI/tree/main/examples
 * (MIT License, Copyright (c) 2026 mdgrs-mei). The original scripts build the
 * window in code with StackPanels/Grids; here the same layouts are placed on the
 * designer canvas and the logic lives in the Script tab. */
(function () {
  'use strict';
  const GC = (window.GC = window.GC || {});
  let nid = 1;

  /** Create a control with all property defaults filled in. */
  function ctl(type, name, x, y, w, h, props, opts) {
    const t = GC.TYPES[type];
    const n = { id: 'c' + nid++, type, name, x, y, w, h, props: {}, events: {} };
    GC.propsFor(type).forEach((p) => (n.props[p.key] = p.def));
    Object.assign(n.props, t.preset || {}, props || {});
    opts = opts || {};
    if (opts.events) n.events = opts.events;
    if (t.container) {
      n.slots = opts.slots || [opts.children || []];
      n.activeSlot = 0;
    }
    return n;
  }

  function project(formName, formProps, children, script, formEvents) {
    const p = { version: 1, nextId: 0, form: { id: 'form', type: 'Window', name: formName, x: 0, y: 0, props: {}, events: formEvents || {}, slots: [children] }, menu: null, script };
    GC.FORM_PROPS.forEach((x) => (p.form.props[x.key] = x.def));
    Object.assign(p.form.props, formProps);
    p.nextId = nid;
    return p;
  }

  const credit = (file) =>
    `# Based on GliderUI's examples/${file}.ps1 (MIT License, Copyright (c) 2026 mdgrs-mei)\n# https://github.com/mdgrs-mei/GliderUI/blob/main/examples/${file}.ps1\n`;

  /** Wrap a builder so every example starts numbering ids from 1. */
  const ex = (name, file, tag, description, build) => ({
    name, file, tag, description,
    build: () => {
      nid = 1;
      return build();
    },
  });

  /** Combine single-form projects into one multi-form project (first = startup form). */
  const multi = (...forms) => ({
    version: 2,
    nextId: nid,
    active: 0,
    forms: forms.map((p, i) => ({ uid: 'f' + (i + 1), form: p.form, menu: p.menu, script: p.script })),
  });

  GC.EXAMPLES = [
    // ------------------------------------------------------------------ QuickStart
    ex('Quick Start', 'QuickStart', 'Click', 'A single button that changes its text when clicked.', () =>
      project('formHello', { Title: 'Hello from PowerShell!', Width: 400, Height: 200 }, [
        ctl('Button', 'button', 150, 84, 100, 32, { Content: 'Click Me' }, { events: { Click: 'button_Click' } }),
      ], credit('QuickStart') + String.raw`
$button_Click = {
    param ($argumentList, $s, $e)
    $button.Content = 'Clicked!'
}
`)
    ),

    // ------------------------------------------------------------------ BasicInput
    ex('Basic Input', 'BasicInput', 'Input controls', 'Toggle buttons, a check box, combo box, radio buttons, sliders and a NumericUpDown. Events are written to the console.', () =>
      project('formBasicInput', { Title: 'Basic Input', Width: 420, Height: 400 }, [
        ctl('ToggleButton', 'toggleButton', 32, 32, 140, 32, { Content: 'ToggleButton' }, { events: { IsCheckedChanged: 'toggleButton_IsCheckedChanged' } }),
        ctl('ToggleSwitch', 'toggleSwitch', 32, 80, 140, 32, {}, { events: { IsCheckedChanged: 'toggleSwitch_IsCheckedChanged' } }),
        ctl('CheckBox', 'checkBox', 32, 128, 140, 32, { Content: 'CheckBox' }, { events: { IsCheckedChanged: 'checkBox_IsCheckedChanged' } }),
        ctl('ComboBox', 'comboBox', 32, 176, 140, 32, { PlaceholderText: 'Placeholder', Items: 'Apple\nBanana\nOrange' }, { events: { SelectionChanged: 'comboBox_SelectionChanged' } }),
        ctl('GroupBox', 'radioButtonGroup', 32, 224, 140, 160, { Header: 'RadioButton' }, {
          children: [
            ctl('RadioButton', 'radioButton1', 0, 0, 110, 32, { Content: 'Option1', GroupName: 'Group', IsChecked: true }, { events: { IsCheckedChanged: 'radioButton_IsCheckedChanged' } }),
            ctl('RadioButton', 'radioButton2', 0, 40, 110, 32, { Content: 'Option2', GroupName: 'Group' }, { events: { IsCheckedChanged: 'radioButton_IsCheckedChanged' } }),
            ctl('RadioButton', 'radioButton3', 0, 80, 110, 32, { Content: 'Option3', GroupName: 'Group' }, { events: { IsCheckedChanged: 'radioButton_IsCheckedChanged' } }),
          ],
        }),
        ctl('Slider', 'horizontalSlider', 204, 32, 200, 32, {}, { events: { ValueChanged: 'horizontalSlider_ValueChanged' } }),
        ctl('Slider', 'verticalSlider', 204, 80, 40, 200, { Orientation: 'Vertical', TickPlacement: 'Outside', TickFrequency: 20 }, { events: { ValueChanged: 'verticalSlider_ValueChanged' } }),
        ctl('NumericUpDown', 'numericUpDown', 204, 296, 140, 32, { Value: 0 }, { events: { ValueChanged: 'numericUpDown_ValueChanged' } }),
      ], credit('BasicInput') + String.raw`
$toggleSwitch_IsCheckedChanged = {
    param ($argumentList, $s, $e)
    Write-Host "Toggled [$($toggleSwitch.IsChecked)]"
}

$toggleButton_IsCheckedChanged = {
    param ($argumentList, $s, $e)
    Write-Host "Toggled [$($toggleButton.IsChecked)]"
}

$checkBox_IsCheckedChanged = {
    param ($argumentList, $s, $e)
    Write-Host "Checked [$($checkBox.IsChecked)]"
}

$comboBox_SelectionChanged = {
    param ($argumentList, $s, $e)
    Write-Host "Selection changed to [$($comboBox.SelectedItem.Content)]"
}

# One handler shared by all three radio buttons; $s is the button that raised the event.
$radioButton_IsCheckedChanged = {
    param ($argumentList, $s, $e)
    if ($s.IsChecked) {
        Write-Host "Selection changed to [$($s.Content)]"
    }
}

$horizontalSlider_ValueChanged = {
    param ($argumentList, $s, $e)
    Write-Host "Slider value changed to [$($horizontalSlider.Value)]"
}

$verticalSlider_ValueChanged = {
    param ($argumentList, $s, $e)
    Write-Host "Slider value changed to [$($verticalSlider.Value)]"
}

$numericUpDown_ValueChanged = {
    param ($argumentList, $s, $e)
    Write-Host "NumericUpDown value changed to [$($numericUpDown.Value)]"
}
`)
    ),

    // ------------------------------------------------------------------ InstallDialog
    ex('Install Dialog', 'InstallDialog', 'Progress', 'A borderless upgrade dialog that fakes a download/install with a progress bar, including an indeterminate "restoring" phase.', () =>
      project('formInstall', { Title: '', Width: 420, Height: 300, CanMinimize: false, CanMaximize: false, Topmost: true, ExtendClientAreaToDecorationsHint: true }, [
        ctl('TextBlock', 'icon', 32, 60, 44, 44, { Text: '\u{1F4AB}', FontSize: 32 }),
        ctl('TextBlock', 'title', 84, 64, 300, 40, { Text: 'Upgrade PowerShell', FontSize: 28 }),
        ctl('TextBlock', 'bodyText', 32, 124, 356, 20, { Text: 'powershell 7.5.4 - macOS Tahoe Version 26.3.1' }),
        ctl('TextBlock', 'status', 32, 156, 356, 20, { Text: 'Ready to upgrade' }),
        ctl('ProgressBar', 'pb', 32, 196, 356, 8, {}),
        ctl('Button', 'button', 268, 236, 120, 32, { Content: 'Upgrade', Classes: 'accent' }, { events: { Click: 'button_Click' } }),
      ], credit('InstallDialog') + String.raw`
$script:pressToClose = $false

$button_Click = {
    param ($argumentList, $s, $e)
    if ($script:pressToClose) {
        $formInstall.Close()
        return
    }
    $button.IsEnabled = $false
    $status.Text = 'Downloading...'
    1..20 | ForEach-Object {
        $pb.Value = $_
        Start-Sleep -Milliseconds 100
    }

    $status.Text = 'Installing...'
    21..40 | ForEach-Object {
        $pb.Value = $_
        Start-Sleep -Milliseconds 100
    }

    $status.Text = 'Error!'
    Start-Sleep -Milliseconds 2000

    $status.Text = 'Restoring...'
    $pb.IsIndeterminate = $true
    Start-Sleep -Milliseconds 2000

    $status.Text = 'Installing...'
    $pb.IsIndeterminate = $false
    41..100 | ForEach-Object {
        $pb.Value = $_
        Start-Sleep -Milliseconds 50
    }

    $status.Text = '` + '\u{1F389}' + String.raw`Done!'

    $button.Content = 'Close'
    $script:pressToClose = $true
    $button.IsEnabled = $true
}
`)
    ),

    // ------------------------------------------------------------------ SignInForm
    ex('Sign-In Form', 'SignInForm', 'EventCallback', 'A login form. The Login handler is an [EventCallback] that disables the inputs while it runs.', () =>
      project('formSignIn', { Title: 'Hello from PowerShell!', Width: 420, Height: 420 }, [
        ctl('TextBlock', 'icon', 32, 32, 44, 44, { Text: '\u{1F30F}', FontSize: 32 }),
        ctl('TextBlock', 'title', 84, 38, 200, 32, { Text: 'Sign In', FontSize: 24 }),
        ctl('TextBlock', 'nameHeader', 32, 100, 356, 20, { Text: 'Account Name' }),
        ctl('TextBox', 'name', 32, 124, 356, 32, { Watermark: 'Your account name' }),
        ctl('TextBlock', 'passwordHeader', 32, 180, 356, 20, { Text: 'Password' }),
        ctl('TextBox', 'password', 32, 204, 356, 32, { Watermark: 'Your fake password', PasswordChar: '*' }),
        ctl('HyperlinkButton', 'forgotPassword', 32, 244, 170, 32, { Content: 'Forgot your password?', NavigateUri: 'https://github.com/' }),
        ctl('TextBlock', 'status', 32, 340, 220, 20, { Text: '' }),
        ctl('Button', 'button', 268, 334, 120, 32, { Content: 'Login', Classes: 'accent' }, { events: { Click: 'button_Click' } }),
      ], credit('SignInForm') + String.raw`
# An [EventCallback] instead of a plain script block lets you disable controls while the handler runs.
$button_Click = [EventCallback]@{
    ScriptBlock = {
        param ($argumentList, $s, $e)
        $status.Text = '{0} - Logging in...' -f $name.Text
        Start-Sleep -Milliseconds 3000
        $status.Text = 'Success!'
    }
    DisabledControlsWhileProcessing = @($button, $name, $password, $forgotPassword)
}
`)
    ),

    // ------------------------------------------------------------------ CancelLongRunningEventCallback
    ex('Cancel Long-Running Callback', 'CancelLongRunningEventCallback', 'Runspace pool', 'Start runs on a background runspace (RunspacePoolAsyncUI) so Cancel stays responsive.', () =>
      project('formCancel', { Title: 'Cancel Long-Running EventCallback', Width: 420, Height: 160 }, [
        ctl('ProgressBar', 'progressBar', 32, 28, 356, 8, {}),
        ctl('Button', 'startButton', 16, 60, 388, 32, { Content: 'Start', Classes: 'accent' }, { events: { Click: 'startButton_Click' } }),
        ctl('Button', 'cancelButton', 16, 108, 388, 32, { Content: 'Cancel', Classes: 'accent', IsEnabled: false }, { events: { Click: 'cancelButton_Click' } }),
      ], credit('CancelLongRunningEventCallback') + String.raw`
# Use a synchronized hashtable to store objects that are accessed from multiple runspaces.
$syncHash = [Hashtable]::Synchronized(@{})
$syncHash.progressBar = $progressBar
$syncHash.cancelButton = $cancelButton
$syncHash.isCancel = $false

# Runs in the main runspace ([GliderUI.EventCallbackRunspaceMode]::MainRunspaceAsyncUI is the default mode).
$cancelButton_Click = {
    param ($argumentList, $s, $e)
    $syncHash.isCancel = $true
}

# RunspacePoolAsyncUI runs the callback on a background thread, allowing the cancel button's callback to run in parallel.
$startButton_Click = [EventCallback]@{
    RunspaceMode = 'RunspacePoolAsyncUI'
    # Since runspace pool callbacks can run in parallel, disable the button to avoid being clicked multiple times.
    DisabledControlsWhileProcessing = $startButton
    # Pass objects via ArgumentList as runspace pool callbacks run in separate runspaces like ThreadJobs.
    ArgumentList = $syncHash
    ScriptBlock = {
        param ($syncHash)
        $syncHash.isCancel = $false
        $syncHash.cancelButton.IsEnabled = $true

        1..100 | ForEach-Object {
            if ($syncHash.isCancel) {
                $syncHash.progressBar.Value = 0
                return
            }
            # Properties of GliderUI objects are thread-safe and can be updated from any thread.
            $syncHash.progressBar.Value = $_
            # Do some long-running work.
            Start-Sleep -Milliseconds 20
        }

        $syncHash.cancelButton.IsEnabled = $false
    }
}
`)
    ),

    // ------------------------------------------------------------------ MultipleProgressBars
    ex('Multiple Progress Bars', 'MultipleProgressBars', 'Runspace pool', 'Three progress bars that run in parallel on a runspace pool, each with its own Pause/Resume button.', () => {
      const rows = [1, 2, 3].flatMap((i) => {
        const y = 16 + (i - 1) * 48;
        return [
          ctl('ProgressBar', 'progressBar' + i, 16, y + 12, 200, 8, {}),
          ctl('Button', 'startButton' + i, 232, y, 64, 32, { Content: 'Start' }, { events: { Click: 'startButton' + i + '_Click' } }),
          ctl('Button', 'pauseButton' + i, 312, y, 72, 32, { Content: 'Pause', IsEnabled: false }, { events: { Click: 'pauseButton' + i + '_Click' } }),
        ];
      });
      return project('formProgressBars', { Title: 'Multiple ProgressBars', Width: 400, Height: 160 }, rows, credit('MultipleProgressBars') + String.raw`
# This script runs in the global scope of each runspace in the runspace pool.
# Functions defined here become available in each runspace.
$runspaceInitializationScript = {
    function SetPause($SyncHash, $IsPaused) {
        $SyncHash.isPaused = $IsPaused
        if ($IsPaused) {
            $SyncHash.pauseButton.Content = 'Resume'
        } else {
            $SyncHash.pauseButton.Content = 'Pause'
        }
    }
}

# RunspaceCount defines the number of event callbacks that can run in parallel at a time.
Set-GLIRunspacePoolOption -RunspaceCount 3 -InitializationScript $runspaceInitializationScript

# Dot source the initialization script to make the functions available in the main runspace too.
. $runspaceInitializationScript

function New-ProgressSet($ProgressBar, $PauseButton) {
    $syncHash = [Hashtable]::Synchronized(@{})
    $syncHash.progressBar = $ProgressBar
    $syncHash.pauseButton = $PauseButton
    $syncHash.isPaused = $false
    $syncHash
}

function New-StartCallback($SyncHash, $StartButton) {
    [EventCallback]@{
        RunspaceMode = 'RunspacePoolAsyncUI'
        DisabledControlsWhileProcessing = $StartButton
        ArgumentList = $SyncHash
        ScriptBlock = {
            # This runs in the runspace pool.
            param ($SyncHash)
            SetPause $SyncHash $false
            $SyncHash.pauseButton.IsEnabled = $true

            1..100 | ForEach-Object {
                while ($SyncHash.isPaused) {
                    Start-Sleep -Milliseconds 20
                }
                $SyncHash.progressBar.Value = $_
                Start-Sleep -Milliseconds 20
            }

            $SyncHash.pauseButton.IsEnabled = $false
        }
    }
}

function New-PauseCallback($SyncHash) {
    [EventCallback]@{
        # This runs in the main runspace.
        ArgumentList = $SyncHash
        ScriptBlock = {
            param ($SyncHash)
            SetPause $SyncHash (-not $SyncHash.isPaused)
        }
    }
}

$syncHash1 = New-ProgressSet $progressBar1 $pauseButton1
$syncHash2 = New-ProgressSet $progressBar2 $pauseButton2
$syncHash3 = New-ProgressSet $progressBar3 $pauseButton3
$syncHashList = @($syncHash1, $syncHash2, $syncHash3)

$startButton1_Click = New-StartCallback $syncHash1 $startButton1
$startButton2_Click = New-StartCallback $syncHash2 $startButton2
$startButton3_Click = New-StartCallback $syncHash3 $startButton3
$pauseButton1_Click = New-PauseCallback $syncHash1
$pauseButton2_Click = New-PauseCallback $syncHash2
$pauseButton3_Click = New-PauseCallback $syncHash3

# WaitForClosed() waits until all the event callbacks associated with the window finish,
# so clear the pause state to let paused callbacks complete.
$formProgressBars_Closed = {
    param ($argumentList, $s, $e)
    foreach ($syncHash in $script:syncHashList) {
        SetPause $syncHash $false
    }
}
`, { Closed: 'formProgressBars_Closed' });
    }),

    // ------------------------------------------------------------------ StorageProvider
    ex('Storage Provider (file pickers)', 'StorageProvider', 'Dialogs', 'Open-file, multi-file, save-file and folder pickers through the window\'s StorageProvider.', () => {
      const rows = [
        ['textBox0', 'button0', 'Pick Single File'],
        ['textBox1', 'button1', 'Pick Multiple Files'],
        ['textBox2', 'button2', 'Save File'],
        ['textBox3', 'button3', 'Pick Folder'],
      ].flatMap(([tb, b, label], i) => [
        ctl('TextBox', tb, 16, 16 + i * 48, 414, 32, { IsReadOnly: true }),
        ctl('Button', b, 434, 16 + i * 48, 150, 32, { Content: label }, { events: { Click: b + '_Click' } }),
      ]);
      return project('formStorage', { Title: 'Storage Provider', Width: 600, Height: 240 }, rows, credit('StorageProvider') + String.raw`
# Picker option types live in GliderUI.Avalonia.Platform.Storage.

# OpenFilePicker
$button0_Click = {
    param ($argumentList, $s, $e)
    $options = [GliderUI.Avalonia.Platform.Storage.FilePickerOpenOptions]::new()
    $options.Title = 'Pick Single File'

    $files = $formStorage.StorageProvider.OpenFilePickerAsync($options).WaitForCompleted()
    $textBox0.Text = $files.Path.AbsolutePath
}

$button1_Click = {
    param ($argumentList, $s, $e)
    $options = [GliderUI.Avalonia.Platform.Storage.FilePickerOpenOptions]::new()
    $options.Title = 'Pick Multiple Files'
    $options.AllowMultiple = $true

    $files = $formStorage.StorageProvider.OpenFilePickerAsync($options).WaitForCompleted()
    $textBox1.Text = $files.Path.AbsolutePath -join ';'
}

# SaveFilePicker
$button2_Click = {
    param ($argumentList, $s, $e)
    $options = [GliderUI.Avalonia.Platform.Storage.FilePickerSaveOptions]::new()
    $options.Title = 'Save File'
    $options.SuggestedFileName = 'DefaultFileName'
    $options.DefaultExtension = '.ps1'

    $file = $formStorage.StorageProvider.SaveFilePickerAsync($options).WaitForCompleted()
    $textBox2.Text = $file.Path.AbsolutePath
}

# FolderPicker
$button3_Click = {
    param ($argumentList, $s, $e)
    $options = [GliderUI.Avalonia.Platform.Storage.FolderPickerOpenOptions]::new()
    $options.Title = 'Pick Folder'

    $folder = $formStorage.StorageProvider.OpenFolderPickerAsync($options).WaitForCompleted()
    $textBox3.Text = $folder.Path.AbsolutePath
}
`);
    }),

    // ------------------------------------------------------------------ DataGrid
    ex('DataGrid (processes)', 'DataGrid', 'Data binding', 'Lists running processes in a sortable DataGrid bound to [DataSource] objects. Remove deletes the selected rows.', () =>
      project('formDataGrid', { Title: 'DataGrid', Width: 900, Height: 560 }, [
        ctl('DataGrid', 'dataGrid', 0, 0, 900, 516, {
          Columns: 'NPM(KB) | NPM | {0:F2}\nPM(MB) | PM | {0:F2}\nWS(MB) | WS | {0:F2}\nId | Id\nStartTime | StartTime\nProcessName | ProcessName',
          CanUserReorderColumns: true,
          CanUserResizeColumns: true,
          CanUserSortColumns: true,
        }),
        ctl('Button', 'button', 4, 524, 892, 32, { Content: 'Remove', Classes: 'accent' }, { events: { Click: 'button_Click' } }),
      ], credit('DataGrid') + String.raw`
# DataGrid does not support column sorting for DataSource types by default.
# You need to add DataSourcePropertyComparer for the sorting to work.
foreach ($col in $dataGrid.Columns) {
    $sortMemberPath = $col.SortMemberPath
    if ($sortMemberPath) {
        $col.CustomSortComparer = [DataSourcePropertyComparer]::new($sortMemberPath)
    }
}

# DataSource is the only type that supports data binding.
# Use ObservableCollection to reflect the item removal or addition to the UI (Two-way binding).
$sources = [GliderUI.System.Collections.ObjectModel.ObservableCollection[DataSource]]::new()
Get-Process | ForEach-Object {
    # DataSource supports dynamic property generation similar to PSCustomObject.
    $data = [DataSource]@{
        NPM = ($_.NPM / 1KB)
        PM = ($_.PM / 1MB)
        WS = ($_.WS / 1MB)
        Id = $_.Id
        SI = $_.SessionId.ToString()
        ProcessName = $_.ProcessName
        StartTime = if ($_.StartTime) { [GliderUI.System.DateTime]::new($_.StartTime.Ticks) } else { $null }
    }
    $sources.Add($data)
}
$dataGrid.ItemsSource = $sources

$button_Click = [EventCallback]@{
    # Disable double click to avoid confusion.
    DisabledControlsWhileProcessing = $button

    ScriptBlock = {
        $removedItems = [System.Collections.Generic.List[DataSource]]::new()
        foreach ($item in $dataGrid.SelectedItems) {
            $removedItems.Add($item)
        }

        foreach ($item in $removedItems) {
            $sources.Remove($item) | Out-Null
        }
    }
}
`)
    ),

    // ------------------------------------------------------------------ GUI Creator showcase: Fluent2 dashboard
    // A complete app built only from toolbox controls and GliderUI 0.6 features checked in real windows:
    // Pages for the navigation, [DataSource] rows shared by several DataGrids, ListBox.Items, modal
    // dialogs (Show-<form>), the StorageProvider pickers, brushes from hex colours ([SolidColorBrush]::Parse)
    // and Segoe Fluent Icons through the FontFamily fallback "Segoe UI, Segoe Fluent Icons".
    ex('Project Dashboard (Fluent2)', 'ProjectDashboard', 'Fluent2 design', 'A complete Windows 11 style project app: navigation pages (home, projects, my tasks, calendar, team, reports), project tabs, task editing with dialogs, file links, notifications, CSV export and data saved between runs.', () => {
      const ICONS = 'Segoe UI, Segoe Fluent Icons';
      const grey = '#616161';
      const all = 'Top, Bottom, Left, Right';
      const none = { BorderBrush: '', BorderThickness: '' };
      const MEMBERS = 'Julien\nMax\nSteven\nNikita\nJumar';
      const STATUSES = 'Backlog\nIn progress\nIn review\nDone';
      const card = (name, x, y, w, h, children, extra) =>
        ctl('Border', name, x, y, w, h, Object.assign({ Background: '#FFFFFF', BorderBrush: '#E0E0E0', BorderThickness: '1', CornerRadius: '8' }, extra || {}), { children: children || [] });
      const text = (name, x, y, w, h, value, extra) => ctl('TextBlock', name, x, y, w, h, Object.assign({ Text: value }, extra || {}));
      const caption = (name, x, y, w, value, extra) => text(name, x, y, w, 18, value, Object.assign({ FontSize: 12, Foreground: grey }, extra || {}));
      const heading = (name, x, y, w, value, extra) => text(name, x, y, w, 24, value, Object.assign({ FontSize: 16, FontWeight: 'SemiBold' }, extra || {}));
      const pageTitle = (name, value, sub) => [text(name, 32, 24, 700, 40, value, { FontSize: 28, FontWeight: 'SemiBold' }), caption(name + 'Sub', 32, 66, 700, sub)];
      const button = (name, x, y, w, content, click, extra) => ctl('Button', name, x, y, w, 32, Object.assign({ Content: content }, extra || {}), click ? { events: { Click: click } } : undefined);
      const iconButton = (name, x, y, w, content, click, extra) => button(name, x, y, w, content, click, Object.assign({ FontFamily: ICONS }, extra || {}));
      const grid = (name, x, y, w, h, columns, extra, events) =>
        ctl('DataGrid', name, x, y, w, h, Object.assign({ Columns: columns, IsReadOnly: true, SelectionMode: 'Single', CanUserResizeColumns: true }, extra || {}), events ? { events } : undefined);
      const list = (name, x, y, w, h, extra, events) => ctl('ListBox', name, x, y, w, h, extra || {}, events ? { events } : undefined);
      const avatar = (name, x, y, size, letter, color, extra) =>
        ctl('Border', name, x, y, size, size, Object.assign({}, none, { Background: color, CornerRadius: String(size / 2) }, extra || {}), {
          children: [text(name + 'Letter', 0, Math.round(size / 2 - 9), size, 18, letter, Object.assign({ TextAlignment: 'Center', Foreground: '#FFFFFF', FontWeight: 'SemiBold', FontSize: size > 26 ? 13 : 10 }, letter.charCodeAt(0) >= 0xe000 ? { FontFamily: ICONS, FontWeight: 'Normal', FontSize: 12 } : {}))],
        });
      const stat = (name, x, y, w, title, sub, subColor) =>
        card(name, x, y, w, 100, [
          caption(name + 'Caption', 16, 14, w - 32, title),
          text(name + 'Value', 16, 32, w - 32, 36, '0', { FontSize: 28, FontWeight: 'SemiBold' }),
          caption(name + 'Sub', 16, 70, w - 20, sub, { Foreground: subColor || grey }),
        ]);
      const range = (n) => Array.from({ length: n }, (_, i) => i);

      // ---------------------------------------------------------------- page 0: Home
      const homePage = [
        caption('labelHomeDate', 32, 24, 400, ''),
        text('labelGreeting', 32, 42, 700, 40, 'Good day', { FontSize: 28, FontWeight: 'SemiBold' }),
        stat('cardHomeProjects', 32, 104, 226, 'Projects', 'pinned in the sidebar'),
        stat('cardHomeOpen', 276, 104, 226, 'Open tasks', 'across all projects'),
        stat('cardHomeWeek', 520, 104, 226, 'Due this week', 'not done yet'),
        stat('cardHomeOverdue', 764, 104, 226, 'Overdue', 'past their due date', '#C50F1F'),
        card('cardDueSoon', 32, 224, 600, 482, [
          heading('labelDueSoon', 16, 12, 400, 'Due in the next 7 days'),
          grid('gridDueSoon', 8, 48, 582, 424, 'Project | Project\nTask | Task\nDue | Due\nStatus | Status', { Anchor: all }, { DoubleTapped: 'openTask_DoubleTapped' }),
        ], { Anchor: all }),
        card('cardHomeActivity', 648, 224, 342, 482, [
          heading('labelHomeActivity', 16, 12, 300, 'Recent activity'),
          list('listHomeActivity', 4, 48, 332, 424, { FontSize: 13, Anchor: all }),
        ], { Anchor: 'Top, Bottom, Right' }),
      ];

      // ---------------------------------------------------------------- page 1: Projects (tabs)
      const overviewTab = [
        card('cardAbout', 0, 16, 658, 170, [
          heading('labelAbout', 16, 12, 400, 'About this project'),
          text('labelDescription', 16, 44, 624, 60, '', { TextWrapping: 'Wrap', Foreground: '#424242' }),
          caption('labelProjectStatusCaption', 16, 126, 50, 'Status'),
          ctl('ComboBox', 'comboProjectStatus', 70, 118, 150, 32, { Items: 'On track\nAt risk\nOff track' }, { events: { SelectionChanged: 'comboProjectStatus_SelectionChanged' } }),
          caption('labelProjectDue', 240, 126, 400, ''),
        ]),
        card('cardStatusBreakdown', 0, 202, 658, 196, [
          heading('labelBreakdown', 16, 12, 400, 'Tasks by status'),
          ...['Backlog', 'In progress', 'In review', 'Done'].flatMap((s, i) => [
            text('labelStatus' + i, 16, 50 + i * 34, 110, 20, s),
            ctl('ProgressBar', 'progressStatus' + i, 130, 52 + i * 34, 440, 16, {}),
            text('labelStatusCount' + i, 580, 50 + i * 34, 60, 20, '0', { TextAlignment: 'Right', FontWeight: 'SemiBold' }),
          ]),
        ]),
        card('cardUpcoming', 0, 414, 658, 171, [
          heading('labelUpcoming', 16, 12, 400, 'Next up'),
          list('listUpcoming', 4, 44, 648, 120, { FontSize: 13, Anchor: all }),
        ], { Anchor: 'Top, Bottom, Left' }),
        card('cardProjectTeam', 674, 16, 300, 569, [
          heading('labelProjectTeam', 16, 12, 260, 'Team'),
          list('listProjectTeam', 4, 44, 290, 516, { FontSize: 13, Anchor: all }),
        ], { Anchor: 'Top, Bottom, Right' }),
      ];
      const tasksTab = [
        stat('cardOpen', 0, 16, 156, 'Open tasks', ''),
        stat('cardDone', 168, 16, 156, 'Completed', '', '#0E700E'),
        stat('cardOverdue', 336, 16, 156, 'Overdue', '', '#C50F1F'),
        stat('cardHours', 504, 16, 156, 'Hours logged', ''),
        ctl('TextBox', 'textFilter', 0, 132, 240, 32, { Watermark: 'Filter tasks' }, { events: { TextChanged: 'filter_Changed' } }),
        ctl('CheckBox', 'checkShowCompleted', 256, 132, 176, 32, { Content: 'Show completed', IsChecked: true }, { events: { IsCheckedChanged: 'filter_Changed' } }),
        ctl('ComboBox', 'comboAssignee', 520, 132, 138, 32, { Items: 'All assignees\n' + MEMBERS, SelectedIndex: 0 }, { events: { SelectionChanged: 'filter_Changed' } }),
        grid('gridTasks', 0, 176, 658, 409, 'Task | Task\nAssignee | Assignee\nStatus | Status\nDue | Due\nProgress | Progress | {0:P0}', { Anchor: all }, { SelectionChanged: 'gridTasks_SelectionChanged' }),
        card('cardSprint', 674, 16, 300, 100, [
          heading('labelSprint', 16, 12, 150, 'Progress'),
          caption('labelSprintLeft', 166, 16, 116, '', { TextAlignment: 'Right' }),
          ctl('ProgressBar', 'progressSprint', 16, 44, 266, 16, { Value: 0 }),
          caption('labelSprintCount', 16, 68, 200, ''),
          text('labelSprintPercent', 222, 66, 60, 20, '0%', { TextAlignment: 'Right', FontWeight: 'SemiBold' }),
        ], { Anchor: 'Top, Right' }),
        ctl('GroupBox', 'groupDetails', 674, 132, 300, 453, { Header: 'Task details', Anchor: 'Top, Right' }, {
          children: [
            ctl('TextBox', 'textTaskName', 0, 0, 274, 32, { Watermark: 'Task name' }),
            ctl('ComboBox', 'comboStatus', 0, 44, 130, 32, { Items: STATUSES }),
            ctl('CalendarDatePicker', 'dateDue', 142, 44, 132, 32, {}),
            ctl('ComboBox', 'comboTaskAssignee', 0, 88, 274, 32, { Items: MEMBERS, PlaceholderText: 'Assignee' }),
            caption('labelPriority', 0, 132, 100, 'Priority'),
            ctl('RadioButton', 'radioLow', 0, 150, 70, 32, { Content: 'Low', GroupName: 'priority' }),
            ctl('RadioButton', 'radioMedium', 76, 150, 96, 32, { Content: 'Medium', GroupName: 'priority' }),
            ctl('RadioButton', 'radioHigh', 176, 150, 80, 32, { Content: 'High', GroupName: 'priority' }),
            caption('labelEstimate', 0, 194, 100, 'Estimate'),
            caption('labelEstimateValue', 194, 194, 80, '0 h', { TextAlignment: 'Right', Foreground: '#0F6CBD' }),
            ctl('Slider', 'sliderEstimate', 0, 210, 274, 32, { Minimum: 0, Maximum: 40, Value: 0, SmallChange: 1, LargeChange: 4, TickFrequency: 1, IsSnapToTickEnabled: true }, { events: { ValueChanged: 'sliderEstimate_ValueChanged' } }),
            caption('labelNotify', 0, 258, 200, 'Notify watchers on save'),
            ctl('ToggleSwitch', 'toggleNotify', 0, 276, 140, 32, { IsChecked: true }),
            button('buttonDelete', 0, 355, 80, 'Delete', 'buttonDelete_Click'),
            button('buttonCancel', 98, 355, 80, 'Cancel', 'buttonCancel_Click'),
            button('buttonSave', 186, 355, 88, 'Save', 'buttonSave_Click', { Classes: 'accent' }),
          ],
        }),
      ];
      const timelineTab = [
        ctl('CheckBox', 'checkTimelineHideDone', 0, 12, 180, 32, { Content: 'Hide completed' }, { events: { IsCheckedChanged: 'timeline_Changed' } }),
        caption('labelTimelineHint', 200, 19, 500, 'Sorted by due date. Double-click a task to edit it.'),
        grid('gridTimeline', 0, 56, 974, 529, 'Due | Due\nDays left | DaysLeft\nTask | Task\nAssignee | Assignee\nStatus | Status\nProgress | Progress | {0:P0}', { Anchor: all }, { DoubleTapped: 'openTask_DoubleTapped' }),
      ];
      const filesTab = [
        list('listFiles', 0, 16, 658, 569, { Anchor: all }, { DoubleTapped: 'buttonOpenFile_Click' }),
        iconButton('buttonAddFiles', 674, 16, 160, '\uE710  Add files...', 'buttonAddFiles_Click', { Anchor: 'Top, Right' }),
        iconButton('buttonOpenFile', 674, 56, 160, '\uE8E5  Open', 'buttonOpenFile_Click', { Anchor: 'Top, Right' }),
        iconButton('buttonRemoveFile', 674, 96, 160, '\uE74D  Remove', 'buttonRemoveFile_Click', { Anchor: 'Top, Right' }),
        caption('labelFilesHint', 674, 140, 300, 'Files are linked by their path, not copied.', { Anchor: 'Top, Right' }),
      ];
      const activityTab = [list('listActivity', 0, 16, 974, 569, { Anchor: all })];
      const tabs = ctl('TabControl', 'tabsProject', 24, 96, 974, 626, { Tabs: 'Overview\nTasks\nTimeline\nFiles\nActivity', SelectedIndex: 1, Anchor: all }, {
        // No SelectionChanged handler here: the DataGrid and ComboBoxes inside have one, and with handlers
        // on a container and on a control inside it, GliderUI 0.6 crashes (the event bubbles up).
        slots: [overviewTab, tasksTab, timelineTab, filesTab, activityTab],
      });
      tabs.activeSlot = 1;
      const projectsPage = [
        caption('labelBreadcrumb', 32, 24, 300, 'Projects'),
        text('labelTitle', 32, 42, 250, 40, 'Project', { FontSize: 28, FontWeight: 'SemiBold' }),
        ctl('Border', 'badgeStatus', 290, 54, 80, 22, Object.assign({}, none, { Background: '#DFF6DD', CornerRadius: '11' }), {
          children: [text('labelBadge', 0, 2, 80, 18, 'On track', { FontSize: 12, Foreground: '#0E700E', TextAlignment: 'Center' })],
        }),
        ...range(4).map((i) => avatar('avatarSlot' + i, 500 + i * 20, 52, 26, '?', '#0F6CBD', { BorderBrush: '#FBFBFB', BorderThickness: '2', Anchor: 'Top, Right' })),
        iconButton('buttonBell', 610, 49, 40, '\uEA8F', 'buttonBell_Click', { Anchor: 'Top, Right', ToolTip: 'Notifications' }),
        ctl('Border', 'badgeBell', 638, 42, 18, 18, Object.assign({}, none, { Background: '#C42B1C', CornerRadius: '9', Anchor: 'Top, Right' }), {
          children: [text('labelBellCount', 0, 1, 18, 16, '0', { FontSize: 10, Foreground: '#FFFFFF', TextAlignment: 'Center', FontWeight: 'SemiBold' })],
        }),
        iconButton('buttonExport', 658, 49, 104, '\uE896  Export', 'buttonExport_Click', { Anchor: 'Top, Right', ToolTip: 'Save the tasks as a CSV file' }),
        iconButton('buttonShare', 770, 49, 92, '\uE72D  Share', 'buttonShare_Click', { Anchor: 'Top, Right', ToolTip: 'Copy a summary to the clipboard' }),
        iconButton('buttonNewTask', 870, 49, 120, '\uE710  New task', 'buttonNewTask_Click', { Classes: 'accent', Anchor: 'Top, Right' }),
        tabs,
      ];

      // ---------------------------------------------------------------- page 2: My tasks
      const myTasksPage = [
        ...pageTitle('labelMyTasks', 'My tasks', ''),
        ctl('CheckBox', 'checkMyHideDone', 32, 96, 200, 32, { Content: 'Hide completed', IsChecked: true }, { events: { IsCheckedChanged: 'myTasks_Changed' } }),
        grid('gridMyTasks', 32, 136, 958, 522, 'Project | Project\nTask | Task\nStatus | Status\nDue | Due\nDays left | DaysLeft\nPriority | Priority', { Anchor: all }, { DoubleTapped: 'openTask_DoubleTapped' }),
        button('buttonMyOpen', 742, 674, 120, 'Open in project', 'buttonMyOpen_Click', { Anchor: 'Bottom, Right' }),
        button('buttonMyDone', 870, 674, 120, 'Mark as done', 'buttonMyDone_Click', { Classes: 'accent', Anchor: 'Bottom, Right' }),
      ];

      // ---------------------------------------------------------------- page 3: Calendar
      const calendarPage = [
        ...pageTitle('labelCalendar', 'Calendar', ''),
        iconButton('buttonPrevWeek', 32, 96, 40, '\uE76B', 'buttonPrevWeek_Click', { ToolTip: 'Previous week' }),
        button('buttonToday', 80, 96, 72, 'Today', 'buttonToday_Click'),
        iconButton('buttonNextWeek', 160, 96, 40, '\uE76C', 'buttonNextWeek_Click', { ToolTip: 'Next week' }),
        ctl('CalendarDatePicker', 'dateCalendar', 216, 96, 170, 32, {}, { events: { SelectedDateChanged: 'dateCalendar_SelectedDateChanged' } }),
        ...range(7).map((i) =>
          card('cardDay' + i, 32 + i * 138, 144, 130, 562, [
            text('labelDay' + i, 12, 10, 106, 20, '', { FontWeight: 'SemiBold' }),
            list('listDay' + i, 2, 40, 124, 516, { FontSize: 12, Anchor: all }),
          ], { Anchor: 'Top, Bottom, Left' })
        ),
      ];

      // ---------------------------------------------------------------- page 4: Team
      const teamPage = [
        ...pageTitle('labelTeam', 'Team', 'Workload across all projects'),
        grid('gridTeam', 32, 104, 620, 602, 'Name | Name\nRole | Role\nOpen | Open\nDone | Done\nHours logged | Hours | {0:N0}', { Anchor: all }, { SelectionChanged: 'gridTeam_SelectionChanged' }),
        card('cardMember', 668, 104, 322, 602, [
          avatar('avatarMember', 16, 16, 48, '?', '#0F6CBD'),
          text('labelMemberName', 76, 18, 230, 26, '', { FontSize: 20, FontWeight: 'SemiBold' }),
          caption('labelMemberRole', 76, 46, 230, ''),
          caption('labelMemberStats', 16, 80, 290, ''),
          heading('labelMemberTasks', 16, 112, 290, 'Open tasks'),
          list('listMemberTasks', 4, 144, 314, 448, { FontSize: 13, Anchor: all }),
        ], { Anchor: 'Top, Bottom, Right' }),
      ];

      // ---------------------------------------------------------------- page 5: Reports
      const reportsPage = [
        ...pageTitle('labelReports', 'Reports', 'All projects'),
        iconButton('buttonExportReport', 846, 32, 144, '\uE896  Export CSV...', 'buttonExportReport_Click', { Anchor: 'Top, Right' }),
        grid('gridReport', 32, 104, 958, 260, 'Project | Project\nStatus | Status\nTasks | Tasks\nDone | Done\nProgress | Progress | {0:P0}\nOverdue | Overdue\nHours | Hours | {0:N0}', { Anchor: 'Top, Left, Right' }),
        card('cardWorkload', 32, 380, 560, 326, [
          heading('labelWorkload', 16, 12, 400, 'Open tasks per person'),
          ...range(5).flatMap((i) => [
            text('labelLoad' + i, 16, 52 + i * 40, 160, 20, ''),
            ctl('ProgressBar', 'progressLoad' + i, 180, 54 + i * 40, 300, 16, {}),
            text('labelLoadCount' + i, 490, 52 + i * 40, 50, 20, '0', { TextAlignment: 'Right', FontWeight: 'SemiBold' }),
          ]),
        ], { Anchor: 'Top, Bottom, Left' }),
        card('cardHoursReport', 608, 380, 382, 326, [
          heading('labelHoursTitle', 16, 12, 300, 'Hours'),
          text('labelReportHours', 16, 48, 340, 44, '0 h', { FontSize: 36, FontWeight: 'SemiBold' }),
          caption('labelReportHoursSub', 16, 96, 340, ''),
          ctl('ProgressBar', 'progressHours', 16, 128, 346, 16, {}),
          caption('labelReportDone', 16, 160, 340, ''),
        ], { Anchor: 'Top, Bottom, Right' }),
      ];

      const pages = ctl('Pages', 'pagesMain', 0, 0, 1022, 738, { Pages: 'Home\nProjects\nMy tasks\nCalendar\nTeam\nReports', StartPage: 1, Anchor: all }, {
        slots: [homePage, projectsPage, myTasksPage, calendarPage, teamPage, reportsPage],
      });
      pages.activeSlot = 1;
      const pinned = ['#0F6CBD', '#C239B3', '#107C10', '#F7630C'];

      const main = project('formDashboard', { Title: 'Project Management', Width: 1280, Height: 780, MinWidth: 1180, MinHeight: 720, RequestedThemeVariant: 'Light', ExtendClientAreaToDecorationsHint: true }, [
        // title bar: with ExtendClientAreaToDecorationsHint Avalonia draws the Title (top left) and the caption buttons
        ctl('TextBox', 'textSearch', 440, 4, 400, 32, { Watermark: 'Search tasks', Anchor: 'Top' }, { events: { TextChanged: 'textSearch_TextChanged' } }),
        caption('labelStatus', 850, 11, 236, '', { Anchor: 'Top, Right' }),
        // navigation pane
        list('listNav', 8, 48, 240, 248, { Items: '\uE80F   Home\n\uE8B7   Projects\n\uE73A   My tasks\n\uE787   Calendar\n\uE716   Team\n\uE9D2   Reports', SelectedIndex: 1, FontFamily: ICONS }, { SelectionChanged: 'listNav_SelectionChanged' }),
        caption('labelPinned', 20, 312, 200, 'Pinned projects'),
        ...pinned.map((color, i) => ctl('Border', 'dotPinned' + (i + 1), 16, 350 + i * 40, 8, 8, Object.assign({}, none, { Background: color, CornerRadius: '4' }))),
        list('listProjects', 28, 334, 220, 168, { Items: 'Website Redesign\nMobile App 2.0\nBrand Guidelines\nQ1 Campaign', SelectedIndex: 0 }, { SelectionChanged: 'listProjects_SelectionChanged' }),
        avatar('avatarUser', 16, 728, 32, 'J', '#0F6CBD', { Anchor: 'Bottom, Left' }),
        text('labelUser', 58, 724, 140, 20, 'Julien', { FontWeight: 'SemiBold', Anchor: 'Bottom, Left' }),
        caption('labelUserRole', 58, 742, 140, 'Software Developer', { Anchor: 'Bottom, Left' }),
        iconButton('buttonSettings', 204, 728, 36, '\uE713', 'buttonSettings_Click', { Anchor: 'Bottom, Left', ToolTip: 'Settings' }),
        // content
        ctl('Border', 'panelContent', 256, 40, 1024, 740, { Background: '#FBFBFB', BorderBrush: '#E5E5E5', BorderThickness: '1', CornerRadius: '8,0,0,0', Anchor: all }, { children: [pages] }),
      ], String.raw`
# Project Dashboard: a complete app built from the toolbox. The look comes from the design
# (cards, type sizes, spacing, Segoe Fluent Icons); see the README for the rules.
# - Navigation: listNav switches the pages of pagesMain (Set-Page); listProjects switches the project.
# - Data: every task is a plain PowerShell object. Its Row ([DataSource]) is what the DataGrids show;
#   one Row can be in several grids at once. Reading a control or DataSource property is a call to
#   the GliderUI server, so filters and totals use the PowerShell objects, and only the visible
#   page is refreshed (the others when they are opened).
# - Dialogs: Show-formTask, Show-formSettings, Show-formNotifications and Show-formConfirm are the
#   other forms of this project (Project panel).
# - Data is saved to %LOCALAPPDATA%\GUI Creator\ProjectDashboard.json (Settings can turn it off).

$en = [cultureinfo]'en-US'
$today = (Get-Date).Date
$statuses = @('Backlog', 'In progress', 'In review', 'Done')
$projectStatuses = @('On track', 'At risk', 'Off track')
$members = @('Julien', 'Max', 'Steven', 'Nikita', 'Jumar')
$me = 'Julien'
$memberInfo = @{
    Julien = @{ Role = 'Software Developer'; Color = '#0F6CBD' }
    Max    = @{ Role = 'Designer'; Color = '#107C10' }
    Steven = @{ Role = 'Frontend Developer'; Color = '#CA5010' }
    Nikita = @{ Role = 'Content Writer'; Color = '#C239B3' }
    Jumar  = @{ Role = 'Data Engineer'; Color = '#5C2E91' }
}
$badgeColors = @{
    'On track'  = @('#DFF6DD', '#0E700E')
    'At risk'   = @('#FFF4CE', '#8A5300')
    'Off track' = @('#FDE7E9', '#C50F1F')
}
$dataFile = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'GUI Creator\ProjectDashboard.json'
$settings = [pscustomobject]@{ Name = 'Julien'; Role = 'Software Developer'; SaveData = $true }
$projects = [System.Collections.Generic.List[object]]::new()
$activity = [System.Collections.Generic.List[object]]::new()
$tasksById = @{}
$current = $null
$selectedMember = $me
$taskListKey = ''
$page = 1          # visible page of pagesMain
$stale = @{}       # views to refresh when their page is shown
$sortable = @{}    # grids whose columns already sort

#region Data
function Update-TaskText ($Task) {
    $due = [datetime]::new($Task.DueTicks)
    $Task.Due = $due.ToString('MMM d', $en)
    $days = ($due - $today).Days
    $Task.DaysLeft = if ($Task.Status -eq 'Done') { 'Done' } elseif ($days -lt -1) { "$(-$days) days late" } elseif ($days -eq -1) { '1 day late' } elseif ($days -eq 0) { 'Today' } elseif ($days -eq 1) { 'Tomorrow' } else { "$days days" }
}

function New-TaskItem ([string]$Project, [string]$Name, [string]$Assignee, [string]$Status, [long]$DueTicks, [double]$Progress, [string]$Priority, [int]$Estimate) {
    $t = [pscustomobject]@{
        Id = [guid]::NewGuid().ToString('n'); Project = $Project; Task = $Name; Assignee = $Assignee; Status = $Status
        DueTicks = $DueTicks; Progress = $Progress; Priority = $Priority; Estimate = $Estimate; Due = ''; DaysLeft = ''; Row = $null
    }
    Update-TaskText $t
    # The row the DataGrids show. Id leads from a selected row back to this task.
    $t.Row = [DataSource]@{
        Id = $t.Id; Project = $Project; Task = $Name; Assignee = $Assignee; Status = $Status
        Due = $t.Due; DueTicks = $DueTicks; DaysLeft = $t.DaysLeft; Progress = $Progress; Priority = $Priority
    }
    $tasksById[$t.Id] = $t
    $t
}

# Copies a changed task to its row (each assignment updates every grid that shows the row).
function Sync-Row ($Task) {
    Update-TaskText $Task
    $r = $Task.Row
    $r.Task = $Task.Task; $r.Assignee = $Task.Assignee; $r.Status = $Task.Status; $r.Due = $Task.Due
    $r.DueTicks = $Task.DueTicks; $r.DaysLeft = $Task.DaysLeft; $r.Progress = $Task.Progress; $r.Priority = $Task.Priority
}

function Get-SelectedTask ($Grid) {
    $row = $Grid.SelectedItem
    if ($null -eq $row) { return $null }
    $tasksById[[string]$row.Id]
}

function New-Project ([string]$Name, [string]$Status, [string]$Description, [long]$DueTicks) {
    [pscustomobject]@{
        Name = $Name; Status = $Status; Description = $Description; DueTicks = $DueTicks
        Tasks = [System.Collections.Generic.List[object]]::new()
        Files = [System.Collections.Generic.List[string]]::new()
    }
}

function Initialize-SampleData {
    $projects.Clear()
    $activity.Clear()
    $tasksById.Clear()
    $sample = [ordered]@{
        'Website Redesign' = @{ Status = 'On track'; Due = 30; Description = 'A new marketing site: a refreshed brand, faster pages and a CMS that the marketing team can edit themselves.'; Tasks = @(
            'Finalize hero illustrations|Max|In review|-2|0.9|High|12'
            'Responsive navigation menu|Steven|In progress|1|0.55|High|16'
            'Write copy for the pricing page|Nikita|In progress|3|0.3|Medium|6'
            'Set up analytics events|Jumar|Backlog|10|0|Low|8'
            'Accessibility audit|Julien|In review|-1|0.8|High|10'
            'Migrate blog to new CMS|Steven|Done|-6|1|Medium|20'
            'Optimize image loading|Jumar|In progress|4|0.35|Medium|8'
            'Customer testimonials carousel|Max|Backlog|12|0.05|Low|6'
            'Newsletter signup form|Nikita|Done|-8|1|Low|4'
            'Cross-browser QA pass|Julien|Backlog|14|0|Medium|12'
        ) }
        'Mobile App 2.0' = @{ Status = 'At risk'; Due = 45; Description = 'The native iOS and Android app with offline mode and push notifications.'; Tasks = @(
            'Offline sync engine|Jumar|In progress|2|0.4|High|24'
            'Push notification service|Steven|Backlog|9|0|Medium|12'
            'Onboarding screens|Max|In review|0|0.85|Medium|10'
            'App store listing copy|Nikita|Backlog|20|0|Low|4'
            'Crash reporting|Julien|In progress|-3|0.6|High|6'
            'Beta test with 50 users|Julien|Backlog|25|0|Medium|8'
        ) }
        'Brand Guidelines' = @{ Status = 'On track'; Due = 12; Description = 'One reference for logo use, colours, typography and tone of voice.'; Tasks = @(
            'Logo usage rules|Max|Done|-10|1|Medium|6'
            'Colour palette and contrast|Max|In review|1|0.9|High|5'
            'Typography scale|Julien|In progress|4|0.5|Medium|4'
            'Tone of voice guide|Nikita|In progress|6|0.4|Medium|8'
        ) }
        'Q1 Campaign' = @{ Status = 'Off track'; Due = 60; Description = 'The launch campaign for the new site: email, social media and paid search.'; Tasks = @(
            'Campaign brief|Nikita|Done|-14|1|High|4'
            'Audience segments|Jumar|In review|-4|0.8|High|6'
            'Landing page|Steven|Backlog|5|0|High|16'
            'Email sequence|Nikita|Backlog|8|0|Medium|10'
            'Paid search setup|Jumar|Backlog|11|0|Low|6'
        ) }
    }
    foreach ($name in $sample.Keys) {
        $d = $sample[$name]
        $p = New-Project $name $d.Status $d.Description $today.AddDays($d.Due).Ticks
        foreach ($line in $d.Tasks) {
            $f = $line.Split('|')
            $p.Tasks.Add((New-TaskItem $name $f[0] $f[1] $f[2] $today.AddDays([int]$f[3]).Ticks ([double]$f[4]) $f[5] ([int]$f[6])))
        }
        $projects.Add($p)
    }
    $sampleActivity = @(
        'Website Redesign|Max moved "Finalize hero illustrations" to In review|2'
        'Mobile App 2.0|Julien set the status to At risk|5'
        'Brand Guidelines|Max completed "Logo usage rules"|26'
        'Q1 Campaign|Nikita set the status to Off track|30'
        'Website Redesign|Steven completed "Migrate blog to new CMS"|50'
    )
    foreach ($line in $sampleActivity) {
        $f = $line.Split('|')
        $activity.Add([pscustomobject]@{ Ticks = (Get-Date).AddHours(-[int]$f[2]).Ticks; Project = $f[0]; Text = $f[1] })
    }
}

function Save-Data {
    $state = [ordered]@{
        Settings = [ordered]@{ Name = $settings.Name; Role = $settings.Role; SaveData = $settings.SaveData }
        Projects = $null
        Activity = $null
    }
    if ($settings.SaveData) {
        $state.Projects = @(foreach ($p in $projects) {
                [ordered]@{
                    Name = $p.Name; Status = $p.Status; Description = $p.Description; DueTicks = $p.DueTicks; Files = @($p.Files)
                    Tasks = @($p.Tasks | Select-Object Task, Assignee, Status, DueTicks, Progress, Priority, Estimate)
                }
            })
        $state.Activity = @($activity | Select-Object -First 100)
    }
    try {
        $null = New-Item -ItemType Directory -Force -Path (Split-Path $dataFile)
        $state | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath $dataFile -Encoding utf8
    } catch {
        Show-Status "Could not save: $($_.Exception.Message)"
    }
}

function Import-Data {
    if (-not (Test-Path -LiteralPath $dataFile)) { return $false }
    try { $state = Get-Content -LiteralPath $dataFile -Raw | ConvertFrom-Json } catch { return $false }
    if ($state.Settings) {
        if ($state.Settings.Name) { $settings.Name = [string]$state.Settings.Name }
        $settings.Role = [string]$state.Settings.Role
        $settings.SaveData = [bool]$state.Settings.SaveData
    }
    if (-not $state.Projects) { return $false }
    $projects.Clear()
    $activity.Clear()
    $tasksById.Clear()
    foreach ($sp in $state.Projects) {
        $p = New-Project $sp.Name $sp.Status $sp.Description ([long]$sp.DueTicks)
        foreach ($f in @($sp.Files)) { if ($f) { $p.Files.Add([string]$f) } }
        foreach ($st in @($sp.Tasks)) {
            if (-not $st) { continue }
            $p.Tasks.Add((New-TaskItem $sp.Name $st.Task $st.Assignee $st.Status ([long]$st.DueTicks) ([double]$st.Progress) $st.Priority ([int]$st.Estimate)))
        }
        $projects.Add($p)
    }
    foreach ($a in @($state.Activity)) {
        if ($a) { $activity.Add([pscustomobject]@{ Ticks = [long]$a.Ticks; Project = [string]$a.Project; Text = [string]$a.Text }) }
    }
    $projects.Count -gt 0
}

function Get-AllTasks { foreach ($p in $projects) { $p.Tasks } }

function Get-NotificationTasks {
    Get-AllTasks | Where-Object { $_.Status -ne 'Done' -and $_.DueTicks -le $today.AddDays(2).Ticks } | Sort-Object DueTicks
}

function Get-WeekStart ([datetime]$Date) { $Date.Date.AddDays(-(([int]$Date.DayOfWeek + 6) % 7)) }
$weekStart = Get-WeekStart $today

function Get-Hours ($Tasks) { [double](($Tasks | ForEach-Object { $_.Estimate * $_.Progress } | Measure-Object -Sum).Sum) }
function Get-Estimate ($Tasks) { [double](($Tasks | Measure-Object Estimate -Sum).Sum) }

# Storage pickers return file URIs (AbsolutePath is "C:/folder/file%20name.csv").
function ConvertFrom-StorageUri ($Uri) { [uri]::UnescapeDataString($Uri.AbsolutePath) -replace '/', '\' }
#endregion

#region Helpers
function New-Brush ([string]$Color) { [SolidColorBrush]::Parse($Color) }

function Show-Status ([string]$Text) { $labelStatus.Text = $Text }

function Set-ListItems ($List, $Items) {
    $List.Items.Clear()
    foreach ($i in $Items) { $List.Items.Add([string]$i) | Out-Null }
}

# Shows these tasks' rows in a grid.
function Set-Rows ($Rows, $Tasks) {
    $Rows.Clear()
    foreach ($t in $Tasks) { $Rows.Add($t.Row) }
}

# DataSource rows sort with DataSourcePropertyComparer; a Due column sorts by the date, not the text.
function Enable-Sorting ($Grid) {
    if ($sortable[$Grid.Name]) { return }
    $sortable[$Grid.Name] = $true
    foreach ($col in $Grid.Columns) {
        $path = $col.SortMemberPath
        if ($path -eq 'Due') { $path = 'DueTicks' }
        if ($path) { $col.CustomSortComparer = [DataSourcePropertyComparer]::new($path) }
    }
}

function Format-Activity ($Entry) {
    $when = [datetime]::new($Entry.Ticks)
    $time = if ($when.Date -eq $today) { $when.ToString('HH:mm') } else { $when.ToString('MMM d', $en) }
    "$time    $($Entry.Text)"
}

function Add-Activity ([string]$Text, [string]$Project = $current.Name) {
    $activity.Insert(0, [pscustomobject]@{ Ticks = (Get-Date).Ticks; Project = $Project; Text = "$($settings.Name) $Text" })
    Save-Data
}

function Show-Page ([int]$Index) {
    if ($script:page -ne $Index) {
        $script:page = $Index
        Set-Page $pagesMain -Index $Index
    }
    if ($listNav.SelectedIndex -ne $Index) { $listNav.SelectedIndex = $Index }
    Update-Visible
}

# Data changed: every view is stale; refresh the visible one now.
function Update-Views {
    foreach ($view in 'Project', 'Overview', 'Timeline', 'Files', 'Activity', 'Home', 'MyTasks', 'Calendar', 'Team', 'Reports') { $stale[$view] = $true }
    Update-TaskList -Force
    Update-Bell
    Update-Visible
}

function Update-Visible {
    $views = switch ($page) {
        0 { 'Home' }
        # All tabs of the project: a SelectionChanged handler on tabsProject would crash GliderUI 0.6,
        # because the DataGrid and ComboBoxes inside it have one too (the event bubbles up).
        1 { 'Project', 'Overview', 'Timeline', 'Files', 'Activity' }
        2 { 'MyTasks' }
        3 { 'Calendar' }
        4 { 'Team' }
        5 { 'Reports' }
    }
    foreach ($view in $views) {
        if ($view -and $stale[$view]) {
            $stale[$view] = $false
            & "Update-$view"
        }
    }
}
#endregion

#region Views
function Update-User {
    $labelUser.Text = $settings.Name
    $labelUserRole.Text = $settings.Role
    $avatarUserLetter.Text = $settings.Name.Substring(0, 1).ToUpper()
}

function Update-TaskList ([switch]$Force) {
    $filter = "$($textFilter.Text)".Trim()
    $who = $comboAssignee.SelectedItem.Content
    $showDone = $checkShowCompleted.IsChecked -eq $true
    # Changing a control from code raises its event later too; skip the rebuild if nothing changed.
    $key = "$($current.Name)|$filter|$who|$showDone"
    if (-not $Force -and $key -eq $script:taskListKey) { return }
    $script:taskListKey = $key
    Set-Rows $taskRows @($current.Tasks | Where-Object {
            ($showDone -or $_.Status -ne 'Done') -and
            (-not $who -or $who -eq 'All assignees' -or $_.Assignee -eq $who) -and
            (-not $filter -or $_.Task -like "*$filter*")
        })
}

# Header, avatars and the cards of the Tasks tab.
function Update-Project {
    $p = $current
    $tasks = @($p.Tasks)
    $open = @($tasks | Where-Object Status -NE 'Done')
    $done = $tasks.Count - $open.Count
    $overdue = @($open | Where-Object DueTicks -LT $today.Ticks)
    $labelBreadcrumb.Text = 'Projects  /  ' + $p.Name
    $labelTitle.Text = $p.Name
    $labelBadge.Text = $p.Status
    $badgeStatus.Background = New-Brush $badgeColors[$p.Status][0]
    $labelBadge.Foreground = New-Brush $badgeColors[$p.Status][1]

    $cardOpenValue.Text = "$($open.Count)"
    $cardOpenSub.Text = "$(@($open | Where-Object DueTicks -LT $today.AddDays(7).Ticks).Count) due this week"
    $cardDoneValue.Text = "$done"
    $cardDoneSub.Text = "of $($tasks.Count) tasks"
    $cardOverdueValue.Text = "$($overdue.Count)"
    $cardOverdueSub.Text = "$(@($overdue | Where-Object Priority -EQ 'High').Count) high priority"
    $cardHoursValue.Text = '{0:N0}h' -f (Get-Hours $tasks)
    $cardHoursSub.Text = 'of {0:N0}h estimated' -f (Get-Estimate $tasks)
    $percent = if ($tasks.Count) { $done / $tasks.Count } else { 0 }
    $progressSprint.Value = $percent * 100
    $labelSprintCount.Text = "$done of $($tasks.Count) tasks completed"
    $labelSprintPercent.Text = '{0:P0}' -f $percent
    $daysLeft = ([datetime]::new($p.DueTicks) - $today).Days
    $labelSprintLeft.Text = if ($daysLeft -ge 0) { "$daysLeft days left" } else { "$(-$daysLeft) days over" }

    # Avatars of the project team (right-aligned, up to four)
    $shown = @($tasks.Assignee | Sort-Object -Unique | Select-Object -First 4)
    for ($i = 0; $i -lt 4; $i++) {
        $slot = Get-Variable "avatarSlot$i" -ValueOnly
        $k = $i - (4 - $shown.Count)
        $slot.IsVisible = $k -ge 0
        if ($k -ge 0) {
            $slot.Background = New-Brush $memberInfo[$shown[$k]].Color
            (Get-Variable "avatarSlot$($i)Letter" -ValueOnly).Text = $shown[$k].Substring(0, 1)
        }
    }
}

function Update-Overview {
    $tasks = @($current.Tasks)
    $open = @($tasks | Where-Object Status -NE 'Done')
    $labelDescription.Text = $current.Description
    $comboProjectStatus.SelectedIndex = [array]::IndexOf($projectStatuses, $current.Status)
    $labelProjectDue.Text = 'Due ' + [datetime]::new($current.DueTicks).ToString('MMMM d, yyyy', $en)
    for ($i = 0; $i -lt 4; $i++) {
        $n = @($tasks | Where-Object Status -EQ $statuses[$i]).Count
        (Get-Variable "progressStatus$i" -ValueOnly).Value = if ($tasks.Count) { 100 * $n / $tasks.Count } else { 0 }
        (Get-Variable "labelStatusCount$i" -ValueOnly).Text = "$n"
    }
    Set-ListItems $listUpcoming @($open | Sort-Object DueTicks | Select-Object -First 3 | ForEach-Object { "$($_.Due)    $($_.Task)  ($($_.Assignee))" })
    Set-ListItems $listProjectTeam @(foreach ($m in @($tasks.Assignee | Sort-Object -Unique)) { "$m  -  $($memberInfo[$m].Role)  -  $(@($open | Where-Object Assignee -EQ $m).Count) open" })
}

function Update-Timeline {
    Enable-Sorting $gridTimeline
    $hideDone = $checkTimelineHideDone.IsChecked -eq $true
    Set-Rows $timelineRows @($current.Tasks | Where-Object { -not $hideDone -or $_.Status -ne 'Done' } | Sort-Object DueTicks)
}

function Update-Files {
    Set-ListItems $listFiles @(foreach ($f in $current.Files) { "$(Split-Path $f -Leaf)    ($(Split-Path $f -Parent))" })
}

function Update-Activity {
    Set-ListItems $listActivity @($activity | Where-Object Project -EQ $current.Name | Select-Object -First 25 | ForEach-Object { Format-Activity $_ })
}

function Update-Home {
    Enable-Sorting $gridDueSoon
    $hour = (Get-Date).Hour
    $part = if ($hour -lt 12) { 'morning' } elseif ($hour -lt 18) { 'afternoon' } else { 'evening' }
    $labelGreeting.Text = "Good $part, $($settings.Name)"
    $labelHomeDate.Text = $today.ToString('dddd, MMMM d', $en)
    $open = @(Get-AllTasks | Where-Object Status -NE 'Done')
    $soon = @($open | Where-Object { $_.DueTicks -ge $today.Ticks -and $_.DueTicks -lt $today.AddDays(7).Ticks } | Sort-Object DueTicks)
    $cardHomeProjectsValue.Text = "$($projects.Count)"
    $cardHomeOpenValue.Text = "$($open.Count)"
    $cardHomeWeekValue.Text = "$($soon.Count)"
    $cardHomeOverdueValue.Text = "$(@($open | Where-Object DueTicks -LT $today.Ticks).Count)"
    Set-Rows $dueSoonRows $soon
    Set-ListItems $listHomeActivity @($activity | Select-Object -First 15 | ForEach-Object { "$(Format-Activity $_)  ($($_.Project))" })
}

function Update-MyTasks {
    Enable-Sorting $gridMyTasks
    $hideDone = $checkMyHideDone.IsChecked -eq $true
    $labelMyTasksSub.Text = "Tasks assigned to $me in all projects"
    Set-Rows $myRows @(Get-AllTasks | Where-Object { $_.Assignee -eq $me -and (-not $hideDone -or $_.Status -ne 'Done') } | Sort-Object DueTicks)
}

function Update-Calendar {
    $labelCalendarSub.Text = 'Week of ' + $weekStart.ToString('MMMM d, yyyy', $en)
    $tasks = @(Get-AllTasks)
    for ($i = 0; $i -lt 7; $i++) {
        $day = $weekStart.AddDays($i)
        $isToday = $day -eq $today
        (Get-Variable "labelDay$i" -ValueOnly).Text = $day.ToString('ddd d', $en) + $(if ($isToday) { '  (today)' } else { '' })
        (Get-Variable "cardDay$i" -ValueOnly).BorderBrush = New-Brush $(if ($isToday) { '#0F6CBD' } else { '#E0E0E0' })
        Set-ListItems (Get-Variable "listDay$i" -ValueOnly) @($tasks | Where-Object DueTicks -EQ $day.Ticks | ForEach-Object {
                $(if ($_.Status -eq 'Done') { '[done] ' } else { '' }) + $_.Task
            })
    }
}

function Update-Team {
    Enable-Sorting $gridTeam
    $tasks = @(Get-AllTasks)
    $teamRows.Clear()
    foreach ($m in $members) {
        $mine = @($tasks | Where-Object Assignee -EQ $m)
        $open = @($mine | Where-Object Status -NE 'Done').Count
        $teamRows.Add([DataSource]@{ Name = $m; Role = $memberInfo[$m].Role; Open = $open; Done = $mine.Count - $open; Hours = Get-Hours $mine })
    }
    $gridTeam.SelectedIndex = [array]::IndexOf($members, $selectedMember)
    Update-Member
}

function Update-Member {
    $m = $selectedMember
    $mine = @(Get-AllTasks | Where-Object Assignee -EQ $m)
    $open = @($mine | Where-Object Status -NE 'Done' | Sort-Object DueTicks)
    $labelMemberName.Text = $m
    $labelMemberRole.Text = $memberInfo[$m].Role
    $avatarMember.Background = New-Brush $memberInfo[$m].Color
    $avatarMemberLetter.Text = $m.Substring(0, 1)
    $labelMemberStats.Text = "$($open.Count) open, $($mine.Count - $open.Count) done, in $(@($mine.Project | Sort-Object -Unique).Count) projects"
    Set-ListItems $listMemberTasks @($open | ForEach-Object { "$($_.Due)    $($_.Task)  ($($_.Project))" })
}

function Update-Reports {
    Enable-Sorting $gridReport
    $reportRows.Clear()
    foreach ($p in $projects) {
        $tasks = @($p.Tasks)
        $done = @($tasks | Where-Object Status -EQ 'Done').Count
        $reportRows.Add([DataSource]@{
                Project  = $p.Name
                Status   = $p.Status
                Tasks    = $tasks.Count
                Done     = $done
                Progress = $(if ($tasks.Count) { $done / $tasks.Count } else { 0 })
                Overdue  = @($tasks | Where-Object { $_.Status -ne 'Done' -and $_.DueTicks -lt $today.Ticks }).Count
                Hours    = Get-Hours $tasks
            })
    }
    $tasks = @(Get-AllTasks)
    $counts = @(foreach ($m in $members) { @($tasks | Where-Object { $_.Assignee -eq $m -and $_.Status -ne 'Done' }).Count })
    $max = [math]::Max(1, ($counts | Measure-Object -Maximum).Maximum)
    for ($i = 0; $i -lt $members.Count; $i++) {
        (Get-Variable "labelLoad$i" -ValueOnly).Text = $members[$i]
        (Get-Variable "progressLoad$i" -ValueOnly).Value = 100 * $counts[$i] / $max
        (Get-Variable "labelLoadCount$i" -ValueOnly).Text = "$($counts[$i])"
    }
    $hours = Get-Hours $tasks
    $estimate = Get-Estimate $tasks
    $labelReportHours.Text = '{0:N0} h' -f $hours
    $labelReportHoursSub.Text = 'logged of {0:N0} h estimated in all projects' -f $estimate
    $progressHours.Value = if ($estimate) { 100 * $hours / $estimate } else { 0 }
    $labelReportDone.Text = "$(@($tasks | Where-Object Status -EQ 'Done').Count) of $($tasks.Count) tasks done"
}

function Update-Bell {
    $n = @(Get-NotificationTasks).Count
    $badgeBell.IsVisible = $n -gt 0
    $labelBellCount.Text = "$n"
}

function Select-Project ([int]$Index) {
    if ($Index -lt 0 -or $Index -ge $projects.Count) { return }
    $script:current = $projects[$Index]
    foreach ($view in 'Project', 'Overview', 'Timeline', 'Files', 'Activity') { $stale[$view] = $true }
    if ($textFilter.Text) { $textFilter.Text = '' }
    Update-TaskList -Force
    Update-Visible
    if ($taskRows.Count) { $gridTasks.SelectedIndex = 0 }
    Show-TaskDetails
}

function Show-TaskDetails {
    $t = Get-SelectedTask $gridTasks
    $groupDetails.IsEnabled = $null -ne $t
    if ($null -eq $t) { return }
    $textTaskName.Text = $t.Task
    $comboStatus.SelectedIndex = [array]::IndexOf($statuses, $t.Status)
    $comboTaskAssignee.SelectedIndex = [array]::IndexOf($members, $t.Assignee)
    $dateDue.SelectedDate = [GliderUI.System.DateTime]::new($t.DueTicks)
    $radioLow.IsChecked = $t.Priority -eq 'Low'
    $radioMedium.IsChecked = $t.Priority -eq 'Medium'
    $radioHigh.IsChecked = $t.Priority -eq 'High'
    $sliderEstimate.Value = $t.Estimate
    # Set here as well: events raised while the script starts arrive before the handlers are wired.
    $labelEstimateValue.Text = "$($t.Estimate) h"
}

# Opens a task (from Home, My tasks or the timeline) in its project's Tasks tab.
function Open-Task ($Task) {
    if ($null -eq $Task) { return }
    $index = -1
    for ($i = 0; $i -lt $projects.Count; $i++) { if ($projects[$i].Name -eq $Task.Project) { $index = $i } }
    if ($index -lt 0) { return }
    if ($projects[$index] -ne $current) { Select-Project $index }
    if ($listProjects.SelectedIndex -ne $index) { $listProjects.SelectedIndex = $index }
    if ($checkShowCompleted.IsChecked -ne $true) { $checkShowCompleted.IsChecked = $true }
    if ($comboAssignee.SelectedIndex -ne 0) { $comboAssignee.SelectedIndex = 0 }
    Update-TaskList
    if ($tabsProject.SelectedIndex -ne 1) { $tabsProject.SelectedIndex = 1 }
    Show-Page 1
    $gridTasks.SelectedIndex = $taskRows.IndexOf($Task.Row)
    Show-TaskDetails
}

function Export-TaskCsv ($Tasks, [string]$Path) {
    $Tasks | Select-Object Project, Task, Assignee, Status, @{ n = 'Due'; e = { [datetime]::new($_.DueTicks).ToString('yyyy-MM-dd') } }, Priority, Estimate, Progress |
        Export-Csv -LiteralPath $Path -NoTypeInformation -Encoding utf8
}

function Save-CsvAs ([string]$Title, [string]$FileName) {
    $options = [GliderUI.Avalonia.Platform.Storage.FilePickerSaveOptions]::new()
    $options.Title = $Title
    $options.SuggestedFileName = $FileName
    $options.DefaultExtension = '.csv'
    $file = $formDashboard.StorageProvider.SaveFilePickerAsync($options).WaitForCompleted()
    if ($file) { ConvertFrom-StorageUri $file.Path }
}
#endregion

#region Event handlers
$listNav_SelectionChanged = {
    param ($argumentList, $s, $e)
    $i = $listNav.SelectedIndex
    if ($i -ge 0 -and $i -ne $page) { Show-Page $i }
}

$listProjects_SelectionChanged = {
    param ($argumentList, $s, $e)
    $i = $listProjects.SelectedIndex
    if ($i -lt 0) { return }
    if ($projects[$i] -ne $current) { Select-Project $i }
    Show-Page 1
}

$textSearch_TextChanged = {
    param ($argumentList, $s, $e)
    $q = "$($textSearch.Text)".Trim()
    if ($q) {
        if ($tabsProject.SelectedIndex -ne 1) { $tabsProject.SelectedIndex = 1 }
        Show-Page 1
    }
    if ("$($textFilter.Text)" -ne $q) { $textFilter.Text = $q }
    Update-TaskList
    $others = if ($q) { @(Get-AllTasks | Where-Object { $_.Project -ne $current.Name -and $_.Task -like "*$q*" }).Count } else { 0 }
    Show-Status $(if ($others) { "$others more matches in other projects" } else { '' })
}

$filter_Changed = {
    param ($argumentList, $s, $e)
    Update-TaskList
}

$gridTasks_SelectionChanged = {
    param ($argumentList, $s, $e)
    Show-TaskDetails
}

$sliderEstimate_ValueChanged = {
    param ($argumentList, $s, $e)
    $labelEstimateValue.Text = "$([int]$sliderEstimate.Value) h"
}

$buttonCancel_Click = {
    param ($argumentList, $s, $e)
    Show-TaskDetails
}

$buttonSave_Click = {
    param ($argumentList, $s, $e)
    $t = Get-SelectedTask $gridTasks
    if ($null -eq $t) { return }
    $name = "$($textTaskName.Text)".Trim()
    if (-not $name) { Show-Status 'Enter a task name.'; return }
    $t.Task = $name
    if ($comboStatus.SelectedIndex -ge 0) { $t.Status = $statuses[$comboStatus.SelectedIndex] }
    if ($comboTaskAssignee.SelectedIndex -ge 0) { $t.Assignee = $members[$comboTaskAssignee.SelectedIndex] }
    if ($t.Status -eq 'Done') { $t.Progress = 1 } elseif ($t.Progress -ge 1) { $t.Progress = 0.9 }
    $d = $dateDue.SelectedDate
    if ($d) { $t.DueTicks = [datetime]::new($d.Ticks).Date.Ticks }
    $t.Priority = if ($radioHigh.IsChecked) { 'High' } elseif ($radioMedium.IsChecked) { 'Medium' } else { 'Low' }
    $t.Estimate = [int]$sliderEstimate.Value
    Sync-Row $t
    $note = if ($toggleNotify.IsChecked) { ' and notified the watchers' } else { '' }
    Add-Activity "updated '$name'$note"
    Update-Views
    $gridTasks.SelectedIndex = $taskRows.IndexOf($t.Row)
    Show-Status "Saved '$name'"
}

$buttonDelete_Click = {
    param ($argumentList, $s, $e)
    $t = Get-SelectedTask $gridTasks
    if ($null -eq $t) { return }
    $result = Show-formConfirm -Owner $formDashboard -Values @{ labelConfirm = "Delete '$($t.Task)' from $($current.Name)? This cannot be undone." }
    if ($result.DialogResult -ne 'Delete') { return }
    $null = $current.Tasks.Remove($t)
    $tasksById.Remove($t.Id)
    Add-Activity "deleted '$($t.Task)'"
    Update-Views
    if ($taskRows.Count) { $gridTasks.SelectedIndex = 0 }
    Show-TaskDetails
    Show-Status "Deleted '$($t.Task)'"
}

$buttonNewTask_Click = {
    param ($argumentList, $s, $e)
    $result = Show-formTask -Owner $formDashboard -Values @{
        comboNewAssignee   = [array]::IndexOf($members, $me)
        comboNewStatus     = 0
        dateNewDue         = [GliderUI.System.DateTime]::new($today.AddDays(7).Ticks)
        radioNewMedium     = $true
        numericNewEstimate = 4
    }
    if ($result.DialogResult -ne 'OK') { return }
    $name = "$($result.textNewName)".Trim()
    $due = if ($result.dateNewDue) { [datetime]::new($result.dateNewDue.Ticks).Date } else { $today.AddDays(7) }
    $status = $statuses[[math]::Max(0, $result.comboNewStatus)]
    $assignee = $members[[math]::Max(0, $result.comboNewAssignee)]
    $priority = if ($result.radioNewHigh) { 'High' } elseif ($result.radioNewLow) { 'Low' } else { 'Medium' }
    $progress = if ($status -eq 'Done') { 1 } else { 0 }
    $t = New-TaskItem $current.Name $name $assignee $status $due.Ticks $progress $priority ([int]$result.numericNewEstimate)
    $current.Tasks.Add($t)
    Add-Activity "added '$name'"
    if ($checkShowCompleted.IsChecked -ne $true) { $checkShowCompleted.IsChecked = $true }
    if ($comboAssignee.SelectedIndex -ne 0) { $comboAssignee.SelectedIndex = 0 }
    if ($textFilter.Text) { $textFilter.Text = '' }
    if ($tabsProject.SelectedIndex -ne 1) { $tabsProject.SelectedIndex = 1 }
    Show-Page 1
    Update-Views
    $gridTasks.SelectedIndex = $taskRows.IndexOf($t.Row)
    Show-TaskDetails
    Show-Status "Added '$name'"
}

$comboProjectStatus_SelectionChanged = {
    param ($argumentList, $s, $e)
    $i = $comboProjectStatus.SelectedIndex
    if ($i -lt 0 -or $projectStatuses[$i] -eq $current.Status) { return }
    $current.Status = $projectStatuses[$i]
    Add-Activity "set the status to $($current.Status)"
    Update-Views
}

$timeline_Changed = {
    param ($argumentList, $s, $e)
    Update-Timeline
}

$myTasks_Changed = {
    param ($argumentList, $s, $e)
    Update-MyTasks
}

# Double-click in Home, My tasks or the timeline: $s is the DataGrid that was clicked.
$openTask_DoubleTapped = {
    param ($argumentList, $s, $e)
    Open-Task (Get-SelectedTask $s)
}

$buttonMyOpen_Click = {
    param ($argumentList, $s, $e)
    Open-Task (Get-SelectedTask $gridMyTasks)
}

$buttonMyDone_Click = {
    param ($argumentList, $s, $e)
    $t = Get-SelectedTask $gridMyTasks
    if ($null -eq $t -or $t.Status -eq 'Done') { return }
    $t.Status = 'Done'
    $t.Progress = 1
    Sync-Row $t
    Add-Activity "completed '$($t.Task)'" $t.Project
    Update-Views
    Show-Status "Completed '$($t.Task)'"
}

$buttonPrevWeek_Click = {
    param ($argumentList, $s, $e)
    $script:weekStart = $weekStart.AddDays(-7)
    Update-Calendar
}

$buttonNextWeek_Click = {
    param ($argumentList, $s, $e)
    $script:weekStart = $weekStart.AddDays(7)
    Update-Calendar
}

$buttonToday_Click = {
    param ($argumentList, $s, $e)
    $script:weekStart = Get-WeekStart $today
    Update-Calendar
}

$dateCalendar_SelectedDateChanged = {
    param ($argumentList, $s, $e)
    $d = $dateCalendar.SelectedDate
    if (-not $d) { return }
    $start = Get-WeekStart ([datetime]::new($d.Ticks))
    if ($start -ne $weekStart) {
        $script:weekStart = $start
        Update-Calendar
    }
}

$gridTeam_SelectionChanged = {
    param ($argumentList, $s, $e)
    $row = $gridTeam.SelectedItem
    if ($null -eq $row) { return }
    $name = [string]$row.Name
    if ($name -ne $selectedMember) {
        $script:selectedMember = $name
        Update-Member
    }
}

$buttonAddFiles_Click = {
    param ($argumentList, $s, $e)
    $options = [GliderUI.Avalonia.Platform.Storage.FilePickerOpenOptions]::new()
    $options.Title = "Add files to $($current.Name)"
    $options.AllowMultiple = $true
    $files = $formDashboard.StorageProvider.OpenFilePickerAsync($options).WaitForCompleted()
    $added = 0
    foreach ($f in @($files)) {
        $path = ConvertFrom-StorageUri $f.Path
        if ($path -and -not $current.Files.Contains($path)) {
            $current.Files.Add($path)
            $added++
        }
    }
    if ($added) {
        Add-Activity "linked $added file(s)"
        Update-Views
    }
}

$buttonOpenFile_Click = {
    param ($argumentList, $s, $e)
    $i = $listFiles.SelectedIndex
    if ($i -lt 0) { return }
    $path = $current.Files[$i]
    if (Test-Path -LiteralPath $path) { Invoke-Item -LiteralPath $path } else { Show-Status "File not found: $path" }
}

$buttonRemoveFile_Click = {
    param ($argumentList, $s, $e)
    $i = $listFiles.SelectedIndex
    if ($i -lt 0) { return }
    $name = Split-Path $current.Files[$i] -Leaf
    $current.Files.RemoveAt($i)
    Add-Activity "removed the link to $name"
    Update-Views
}

$buttonExport_Click = {
    param ($argumentList, $s, $e)
    $path = Save-CsvAs 'Export tasks' "$($current.Name) tasks.csv"
    if (-not $path) { return }
    Export-TaskCsv @($current.Tasks) $path
    Show-Status "Exported $($current.Tasks.Count) tasks to $(Split-Path $path -Leaf)"
    Add-Activity "exported the tasks to $(Split-Path $path -Leaf)"
    Update-Views
}

$buttonExportReport_Click = {
    param ($argumentList, $s, $e)
    $path = Save-CsvAs 'Export all tasks' 'All projects.csv'
    if (-not $path) { return }
    Export-TaskCsv @(Get-AllTasks) $path
    Show-Status "Exported all tasks to $(Split-Path $path -Leaf)"
}

$buttonShare_Click = {
    param ($argumentList, $s, $e)
    $tasks = @($current.Tasks)
    $open = @($tasks | Where-Object Status -NE 'Done' | Sort-Object DueTicks)
    $lines = @("$($current.Name): $($current.Status)", "$($tasks.Count - $open.Count) of $($tasks.Count) tasks done", '', 'Open tasks:') +
        @($open | ForEach-Object { "- $($_.Task) ($($_.Assignee), due $($_.Due))" })
    $lines -join [Environment]::NewLine | Set-Clipboard
    Show-Status 'Copied a summary to the clipboard'
    Add-Activity 'shared a project summary'
    Update-Views
}

$buttonBell_Click = {
    param ($argumentList, $s, $e)
    $null = Show-formNotifications -Owner $formDashboard
}

$buttonSettings_Click = {
    param ($argumentList, $s, $e)
    $result = Show-formSettings -Owner $formDashboard -Values @{
        textSettingsName   = $settings.Name
        textSettingsRole   = $settings.Role
        toggleSettingsSave = $settings.SaveData
        labelSettingsFile  = "Saved in $dataFile"
    }
    if ($result.DialogResult -ne 'OK') { return }
    $name = "$($result.textSettingsName)".Trim()
    if ($name) { $settings.Name = $name }
    $settings.Role = "$($result.textSettingsRole)".Trim()
    $settings.SaveData = $result.toggleSettingsSave -eq $true
    if ($result.checkSettingsReset -eq $true) {
        Initialize-SampleData
        $script:current = $null
        Select-Project ([math]::Max(0, $listProjects.SelectedIndex))
    }
    Save-Data
    Update-User
    Update-Views
    Show-Status 'Settings saved'
}
#endregion

#region Start
$taskRows = [GliderUI.System.Collections.ObjectModel.ObservableCollection[DataSource]]::new()
$timelineRows = [GliderUI.System.Collections.ObjectModel.ObservableCollection[DataSource]]::new()
$myRows = [GliderUI.System.Collections.ObjectModel.ObservableCollection[DataSource]]::new()
$dueSoonRows = [GliderUI.System.Collections.ObjectModel.ObservableCollection[DataSource]]::new()
$teamRows = [GliderUI.System.Collections.ObjectModel.ObservableCollection[DataSource]]::new()
$reportRows = [GliderUI.System.Collections.ObjectModel.ObservableCollection[DataSource]]::new()
$gridTasks.ItemsSource = $taskRows
$gridTimeline.ItemsSource = $timelineRows
$gridMyTasks.ItemsSource = $myRows
$gridDueSoon.ItemsSource = $dueSoonRows
$gridTeam.ItemsSource = $teamRows
$gridReport.ItemsSource = $reportRows
Enable-Sorting $gridTasks

if (-not (Import-Data)) { Initialize-SampleData }
foreach ($view in 'Project', 'Overview', 'Timeline', 'Files', 'Activity', 'Home', 'MyTasks', 'Calendar', 'Team', 'Reports') { $stale[$view] = $true }
Update-User
Select-Project 0
Update-Bell
#endregion
`);

      // ---------------------------------------------------------------- dialogs
      const dialog = (name, title, w, h, children, script) =>
        project(name, { Title: title, Width: w, Height: h, CanResize: false, CanMinimize: false, CanMaximize: false, ShowInTaskbar: false, RequestedThemeVariant: 'Light' }, children, script);
      /** A click handler that closes the dialog with this DialogResult. */
      const closeWith = (handler, result) => ['', '$' + handler + ' = {', '    param ($argumentList, $s, $e)', `    Close-Dialog '${result}'`, '}', ''].join('\n');

      const taskDialog = dialog('formTask', 'New task', 440, 380, [
        caption('labelNewName', 24, 20, 200, 'Task name'),
        ctl('TextBox', 'textNewName', 24, 40, 392, 32, { Watermark: 'What needs to be done?' }),
        caption('labelNewAssignee', 24, 84, 180, 'Assignee'),
        ctl('ComboBox', 'comboNewAssignee', 24, 104, 190, 32, { Items: MEMBERS }),
        caption('labelNewStatus', 226, 84, 180, 'Status'),
        ctl('ComboBox', 'comboNewStatus', 226, 104, 190, 32, { Items: STATUSES }),
        caption('labelNewDue', 24, 148, 180, 'Due date'),
        ctl('CalendarDatePicker', 'dateNewDue', 24, 168, 190, 32, {}),
        caption('labelNewEstimate', 226, 148, 180, 'Estimate (hours)'),
        ctl('NumericUpDown', 'numericNewEstimate', 226, 168, 190, 32, { Value: 4, Minimum: 0, Maximum: 200 }),
        caption('labelNewPriority', 24, 212, 180, 'Priority'),
        ctl('RadioButton', 'radioNewLow', 24, 232, 80, 32, { Content: 'Low', GroupName: 'newPriority' }),
        ctl('RadioButton', 'radioNewMedium', 110, 232, 100, 32, { Content: 'Medium', GroupName: 'newPriority' }),
        ctl('RadioButton', 'radioNewHigh', 220, 232, 80, 32, { Content: 'High', GroupName: 'newPriority' }),
        caption('labelNewError', 24, 282, 392, '', { Foreground: '#C50F1F' }),
        button('buttonNewOK', 216, 320, 112, 'Add task', 'buttonNewOK_Click', { Classes: 'accent', IsDefault: true }),
        button('buttonNewCancel', 336, 320, 80, 'Cancel', 'buttonNewCancel_Click', { IsCancel: true }),
      ], String.raw`# New task dialog: the dashboard opens it with Show-formTask and reads the values after it closes.

$buttonNewOK_Click = {
    param ($argumentList, $s, $e)
    if (-not "$($textNewName.Text)".Trim()) {
        $labelNewError.Text = 'Enter a task name.'
        return
    }
    Close-Dialog 'OK'
}
` + closeWith('buttonNewCancel_Click', 'Cancel'));

      const settingsDialog = dialog('formSettings', 'Settings', 440, 360, [
        caption('labelSettingsName', 24, 20, 200, 'Display name'),
        ctl('TextBox', 'textSettingsName', 24, 40, 392, 32, {}),
        caption('labelSettingsRole', 24, 84, 200, 'Role'),
        ctl('TextBox', 'textSettingsRole', 24, 104, 392, 32, {}),
        caption('labelSettingsSave', 24, 148, 300, 'Save data between runs'),
        ctl('ToggleSwitch', 'toggleSettingsSave', 24, 166, 160, 32, {}),
        text('labelSettingsFile', 24, 204, 392, 34, '', { FontSize: 11, Foreground: grey, TextWrapping: 'Wrap' }),
        ctl('CheckBox', 'checkSettingsReset', 24, 244, 392, 32, { Content: 'Reset to the sample data' }),
        button('buttonSettingsOK', 232, 300, 96, 'Save', 'buttonSettingsOK_Click', { Classes: 'accent', IsDefault: true }),
        button('buttonSettingsCancel', 336, 300, 80, 'Cancel', 'buttonSettingsCancel_Click', { IsCancel: true }),
      ], '# Settings dialog: opened with Show-formSettings from the dashboard.\n' + closeWith('buttonSettingsOK_Click', 'OK') + closeWith('buttonSettingsCancel_Click', 'Cancel'));

      const notificationsDialog = dialog('formNotifications', 'Notifications', 560, 400, [
        heading('labelNotifyTitle', 24, 16, 512, ''),
        grid('gridNotifications', 24, 52, 512, 272, 'Project | Project\nTask | Task\nDue | Due\nWhen | DaysLeft'),
        button('buttonNotifyClose', 456, 340, 80, 'Close', 'buttonNotifyClose_Click', { Classes: 'accent', IsDefault: true, IsCancel: true }),
      ], String.raw`# Notifications dialog: lists open tasks that are overdue or due within two days.
# It runs inside Show-formNotifications, so it can use the dashboard's functions and data.
$notifyRows = [GliderUI.System.Collections.ObjectModel.ObservableCollection[DataSource]]::new()
foreach ($t in @(Get-NotificationTasks)) { $notifyRows.Add($t.Row) }
$gridNotifications.ItemsSource = $notifyRows
$labelNotifyTitle.Text = if ($notifyRows.Count) { "$($notifyRows.Count) tasks are overdue or due within 2 days" } else { 'Nothing is due in the next 2 days' }
` + closeWith('buttonNotifyClose_Click', 'Close'));

      const confirmDialog = dialog('formConfirm', 'Delete task', 420, 180, [
        text('labelConfirm', 24, 24, 372, 48, '', { TextWrapping: 'Wrap' }),
        button('buttonConfirmDelete', 208, 116, 100, 'Delete', 'buttonConfirmDelete_Click'),
        button('buttonConfirmCancel', 316, 116, 80, 'Cancel', 'buttonConfirmCancel_Click', { Classes: 'accent', IsDefault: true, IsCancel: true }),
      ], '# Confirmation dialog: Show-formConfirm -Values @{ labelConfirm = "..." } returns DialogResult Delete or Cancel.\n' +
        closeWith('buttonConfirmDelete_Click', 'Delete') + closeWith('buttonConfirmCancel_Click', 'Cancel'));

      const p = multi(main, taskDialog, settingsDialog, notificationsDialog, confirmDialog);
      p.layout = 2; // laid out with the Fluent2 container sizes
      return p;
    }),

    // ------------------------------------------------------------------ GUI Creator showcase: pages + dialog
    {
      name: 'Setup Wizard (pages + dialog)',
      file: 'GUI Creator',
      tag: 'Multi-form',
      description: 'A three-page wizard (Pages container, Set-Page / Get-Page) whose Advanced... button opens a second form as a modal dialog. See the Project panel.',
      build: () => {
        nid = 1;
        const wizard = project('formWizard', { Title: 'Setup Wizard', Width: 520, Height: 360, CanResize: false, CanMaximize: false }, [
          ctl('Pages', 'pagesWizard', 0, 0, 520, 296, { Pages: 'Welcome\nOptions\nSummary' }, {
            slots: [
              [
                ctl('TextBlock', 'labelWelcomeTitle', 24, 24, 472, 32, { Text: 'Welcome to the Setup Wizard', FontSize: 22, FontWeight: 'SemiBold' }),
                ctl('TextBlock', 'labelWelcomeText', 24, 72, 472, 120, {
                  Text: 'This example shows a multi-page window and a dialog form.\n\nUse Next and Back to move between pages. On the Options page, Advanced... opens a second form (formAdvanced) as a modal dialog and reads its values back.',
                  TextWrapping: 'Wrap',
                }),
              ],
              [
                ctl('TextBlock', 'labelFolder', 24, 24, 300, 20, { Text: 'Install folder' }),
                ctl('TextBox', 'textboxFolder', 24, 48, 472, 32, { Text: 'C:\\Tools\\MyApp' }),
                ctl('CheckBox', 'checkboxShortcut', 24, 96, 320, 32, { Content: 'Create a desktop shortcut', IsChecked: true }),
                ctl('CheckBox', 'checkboxUpdates', 24, 136, 320, 32, { Content: 'Check for updates automatically' }),
                ctl('Button', 'buttonAdvanced', 24, 192, 140, 32, { Content: 'Advanced...' }, { events: { Click: 'buttonAdvanced_Click' } }),
                ctl('TextBlock', 'labelAdvanced', 176, 198, 320, 20, { Text: '4 parallel downloads, Stable channel' }),
              ],
              [
                ctl('TextBlock', 'labelSummaryTitle', 24, 24, 472, 28, { Text: 'Ready to install', FontSize: 18, FontWeight: 'SemiBold' }),
                ctl('TextBlock', 'labelSummary', 24, 64, 472, 200, { Text: '', TextWrapping: 'Wrap' }),
              ],
            ],
          }),
          ctl('Button', 'buttonBack', 232, 312, 88, 32, { Content: 'Back', IsEnabled: false }, { events: { Click: 'buttonBack_Click' } }),
          ctl('Button', 'buttonNext', 328, 312, 88, 32, { Content: 'Next', Classes: 'accent' }, { events: { Click: 'buttonNext_Click' } }),
          ctl('Button', 'buttonCancel', 424, 312, 80, 32, { Content: 'Cancel' }, { events: { Click: 'buttonCancel_Click' } }),
        ], String.raw`# Settings returned by the Advanced dialog (formAdvanced in the Project panel)
$script:advanced = @{ Threads = 4; Channel = 0 }
$channels = @('Stable', 'Preview')

function Update-Wizard {
    $page = Get-Page $pagesWizard
    $buttonBack.IsEnabled = $page -gt 0
    $buttonNext.Content = if ($page -eq 2) { 'Install' } else { 'Next' }
    $labelAdvanced.Text = '{0} parallel downloads, {1} channel' -f $script:advanced.Threads, $channels[$script:advanced.Channel]
    if ($page -eq 2) {
        $labelSummary.Text = @(
            "Install folder:  $($textboxFolder.Text)"
            "Desktop shortcut:  $(if ($checkboxShortcut.IsChecked) { 'yes' } else { 'no' })"
            "Automatic updates:  $(if ($checkboxUpdates.IsChecked) { 'yes' } else { 'no' })"
            "Downloads:  $($labelAdvanced.Text)"
        ) -join [Environment]::NewLine
    }
}

$buttonNext_Click = {
    param ($argumentList, $s, $e)
    if ((Get-Page $pagesWizard) -eq 2) {
        $labelSummaryTitle.Text = 'Done! (nothing was really installed)'
        $buttonNext.IsEnabled = $false
        $buttonBack.IsEnabled = $false
        $buttonCancel.Content = 'Close'
        return
    }
    Set-Page $pagesWizard -Next
    Update-Wizard
}

$buttonBack_Click = {
    param ($argumentList, $s, $e)
    Set-Page $pagesWizard -Previous
    Update-Wizard
}

$buttonCancel_Click = {
    param ($argumentList, $s, $e)
    $formWizard.Close()
}

$buttonAdvanced_Click = {
    param ($argumentList, $s, $e)
    # Show the second form as a modal dialog, pre-filled with the current settings.
    $result = Show-formAdvanced -Owner $formWizard -Values @{
        numericThreads  = $script:advanced.Threads
        comboboxChannel = $script:advanced.Channel
    }
    if ($result.DialogResult -eq 'OK') {
        $script:advanced.Threads = [int]$result.numericThreads
        $script:advanced.Channel = $result.comboboxChannel
        Update-Wizard
    }
}
`);
        const advanced = project('formAdvanced', { Title: 'Advanced Options', Width: 360, Height: 230, CanResize: false, CanMinimize: false, CanMaximize: false, ShowInTaskbar: false }, [
          ctl('TextBlock', 'labelThreads', 16, 16, 200, 20, { Text: 'Parallel downloads' }),
          ctl('NumericUpDown', 'numericThreads', 16, 40, 140, 32, { Value: 4, Minimum: 1, Maximum: 16 }),
          ctl('TextBlock', 'labelChannel', 16, 88, 200, 20, { Text: 'Update channel' }),
          ctl('ComboBox', 'comboboxChannel', 16, 112, 200, 32, { Items: 'Stable\nPreview', SelectedIndex: 0 }),
          ctl('Button', 'buttonOK', 152, 182, 96, 32, { Content: 'OK', Classes: 'accent', IsDefault: true }, { events: { Click: 'buttonOK_Click' } }),
          ctl('Button', 'buttonCancel', 256, 182, 88, 32, { Content: 'Cancel', IsCancel: true }, { events: { Click: 'buttonCancel_Click' } }),
        ], String.raw`# This form is a dialog: formWizard opens it with Show-formAdvanced and reads
# numericThreads / comboboxChannel from the result after it closes.

$buttonOK_Click = {
    param ($argumentList, $s, $e)
    Close-Dialog 'OK'
}

$buttonCancel_Click = {
    param ($argumentList, $s, $e)
    Close-Dialog 'Cancel'
}
`);
        return multi(wizard, advanced);
      },
    },

    // ------------------------------------------------------------------ Exchange Online access control (real-world tool)
    {
      name: 'Exchange Online Access Control',
      file: 'ExchangeOnlineAccessRights',
      tag: 'Real-world',
      description: 'Check, give and remove Full Access, Send As, Send On Behalf and calendar permissions on Exchange Online mailboxes. Rebuilt from a WinForms tool.',
      build: () => {
        nid = 1;
        const RIGHTS = 'Reviewer\nEditor\nOwner\nAvailabilityOnly\nLimitedDetails\nAuthor\nContributor\nNonEditingAuthor\nPublishingEditor\nPublishingAuthor\nNone';
        const main = project('formExchangeAccess', { Title: 'Exchange Online Access Control', Width: 780, Height: 600, MinWidth: 700, MinHeight: 520 }, [
          ctl('TextBlock', 'labelTitle', 20, 16, 420, 32, { Text: 'Exchange Online Access Control', FontSize: 22, FontWeight: 'SemiBold' }),
          ctl('TextBlock', 'labelConnection', 20, 54, 560, 20, { Text: 'Not connected to Exchange Online', Anchor: 'Top, Left, Right' }),
          ctl('Button', 'buttonConnect', 640, 20, 120, 32, { Content: 'Connect', Classes: 'accent', Anchor: 'Top, Right' }, { events: { Click: 'buttonConnect_Click' } }),
          ctl('GroupBox', 'groupWho', 20, 84, 360, 200, { Header: 'Mailbox and person' }, {
            children: [
              ctl('TextBlock', 'labelMailbox', 0, 0, 330, 20, { Text: 'Mailbox whose permissions you change' }),
              ctl('TextBox', 'textboxMailbox', 0, 24, 330, 32, { Watermark: 'shared.mailbox@contoso.com' }),
              ctl('TextBlock', 'labelUser', 0, 72, 330, 20, { Text: 'Person to give or remove access for' }),
              ctl('TextBox', 'textboxUser', 0, 96, 330, 32, { Watermark: 'jane.doe@contoso.com' }),
            ],
          }),
          ctl('GroupBox', 'groupPermissions', 400, 84, 360, 200, { Header: 'Permissions', Anchor: 'Top, Left, Right' }, {
            children: [
              ctl('CheckBox', 'checkboxFullAccess', 0, 0, 150, 32, { Content: 'Full Access' }),
              ctl('CheckBox', 'checkboxAutoMap', 160, 0, 180, 32, { Content: 'Auto-map in Outlook', IsChecked: true }),
              ctl('CheckBox', 'checkboxSendAs', 0, 36, 150, 32, { Content: 'Send As' }),
              ctl('CheckBox', 'checkboxSendOnBehalf', 0, 72, 200, 32, { Content: 'Send On Behalf' }),
              ctl('CheckBox', 'checkboxCalendar', 0, 108, 140, 32, { Content: 'Calendar:' }),
              ctl('ComboBox', 'comboboxCalendarRights', 144, 108, 196, 32, { Items: RIGHTS, SelectedIndex: 0, Anchor: 'Top, Left, Right' }),
            ],
          }),
          ctl('Button', 'buttonCheck', 20, 296, 130, 32, { Content: 'Check Access', IsDefault: true }, { events: { Click: 'buttonCheck_Click' } }),
          ctl('Button', 'buttonGive', 158, 296, 130, 32, { Content: 'Give Access', Classes: 'accent' }, { events: { Click: 'buttonGive_Click' } }),
          ctl('Button', 'buttonRemove', 296, 296, 130, 32, { Content: 'Remove Access' }, { events: { Click: 'buttonRemove_Click' } }),
          ctl('HyperlinkButton', 'linkPermissionHelp', 520, 296, 240, 32, {
            Content: 'About calendar permission levels',
            NavigateUri: 'https://learn.microsoft.com/powershell/module/exchange/add-mailboxfolderpermission#-accessrights',
            Anchor: 'Top, Right',
          }),
          ctl('TextBlock', 'labelResults', 20, 344, 200, 20, { Text: 'Results', FontWeight: 'SemiBold' }),
          ctl('Button', 'buttonSaveReport', 568, 338, 96, 28, { Content: 'Save...', Anchor: 'Top, Right' }, { events: { Click: 'buttonSaveReport_Click' } }),
          ctl('Button', 'buttonClear', 672, 338, 88, 28, { Content: 'Clear', Anchor: 'Top, Right' }, { events: { Click: 'buttonClear_Click' } }),
          ctl('TextBox', 'textboxResults', 20, 372, 740, 164, {
            IsReadOnly: true, AcceptsReturn: true, FontFamily: 'Cascadia Mono, Consolas, monospace', FontSize: 12,
            Watermark: 'Check, give or remove access to see the permissions and the commands that were used.',
            Anchor: 'Top, Bottom, Left, Right',
          }),
          ctl('TextBlock', 'labelStatus', 20, 554, 600, 20, { Text: 'Ready', Anchor: 'Bottom, Left, Right' }),
          ctl('Button', 'buttonExit', 680, 548, 80, 32, { Content: 'Exit', Anchor: 'Bottom, Right' }, { events: { Click: 'buttonExit_Click' } }),
        ], String.raw`# Exchange Online Access Control
# Rebuilt for GliderUI from https://github.com/Mynster9361/PowerShell/tree/main/GUI/Set%20calendar%20and%20mailbox%20permissions
# Requires the ExchangeOnlineManagement module (v3); the Connect button offers to install it.

$nl = [Environment]::NewLine
$script:calendarRights = @('Reviewer', 'Editor', 'Owner', 'AvailabilityOnly', 'LimitedDetails', 'Author', 'Contributor',
    'NonEditingAuthor', 'PublishingEditor', 'PublishingAuthor', 'None')
$script:busyControls = @($buttonConnect, $buttonCheck, $buttonGive, $buttonRemove)

#region Helpers
function Set-Status([string]$Text, [ValidateSet('Info', 'Ok', 'Error')][string]$Kind = 'Info') {
    $labelStatus.Text = $Text
    $color = switch ($Kind) { 'Ok' { [Colors]::SeaGreen } 'Error' { [Colors]::IndianRed } default { [Colors]::Gray } }
    $labelStatus.Foreground = [SolidColorBrush]::new($color, 1)
}

function Get-CleanText([string]$Text) { ($Text -replace '\s+', ' ').Trim() }

# Does this PowerShell have a console window? (WAM sign-in needs one as parent window.)
function Test-ConsoleWindow {
    if (-not $IsWindows) { return $true }
    if (-not ('GuiCreator.ConsoleWindow' -as [type])) {
        Add-Type -Namespace GuiCreator -Name ConsoleWindow -MemberDefinition '[DllImport("kernel32.dll")] public static extern System.IntPtr GetConsoleWindow();'
    }
    [GuiCreator.ConsoleWindow]::GetConsoleWindow() -ne [IntPtr]::Zero
}

function Test-ExoConnection {
    if (-not (Get-Command Get-ConnectionInformation -ErrorAction SilentlyContinue)) { return $false }
    [bool](Get-ConnectionInformation -ErrorAction SilentlyContinue | Where-Object State -EQ 'Connected')
}

function Update-ConnectionStatus {
    $info = if (Test-ExoConnection) { Get-ConnectionInformation | Where-Object State -EQ 'Connected' | Select-Object -First 1 }
    if ($info) {
        $labelConnection.Text = 'Connected as {0} (tenant {1})' -f $info.UserPrincipalName, $info.TenantID
        $buttonConnect.Content = 'Reconnect'
    } else {
        $labelConnection.Text = 'Not connected to Exchange Online'
        $buttonConnect.Content = 'Connect'
    }
}

# Reads and validates the two text boxes.
function Get-Input([switch]$NeedUser) {
    $mailbox = Get-CleanText $textboxMailbox.Text
    $user = Get-CleanText $textboxUser.Text
    if (-not $mailbox) { throw 'Enter the mailbox first.' }
    if ($NeedUser -and -not $user) { throw 'Enter the person who should get or lose access.' }
    if (-not (Test-ExoConnection)) { throw 'Not connected to Exchange Online. Click Connect first.' }
    [pscustomobject]@{ Mailbox = $mailbox; User = $user }
}

# "mailbox:\Calendar" - the folder name depends on the mailbox language, so look it up.
function Get-CalendarIdentity([string]$Mailbox) {
    $folder = Get-EXOMailboxFolderStatistics -Identity $Mailbox -FolderScope Calendar -ErrorAction Stop |
        Where-Object FolderType -EQ 'Calendar' | Select-Object -First 1
    if (-not $folder) { throw "No calendar folder found for $Mailbox." }
    '{0}:\{1}' -f $Mailbox, $folder.Name
}

function Format-Section([string]$Title, $Rows) {
    $body = if ($Rows) { ($Rows | Format-Table -AutoSize | Out-String -Width 200).Trim() } else { '(none)' }
    $Title + $nl + $body + $nl
}

function Get-AccessReport([string]$Mailbox) {
    $calendar = Get-CalendarIdentity $Mailbox
    $sendOnBehalf = (Get-EXOMailbox -Identity $Mailbox -Properties GrantSendOnBehalfTo -ErrorAction Stop).GrantSendOnBehalfTo |
        ForEach-Object { [pscustomobject]@{ User = $_ } }
    @(
        Format-Section 'Full Access:' (Get-EXOMailboxPermission -Identity $Mailbox -ErrorAction Stop |
                Where-Object User -NE 'NT AUTHORITY\SELF' | Select-Object User, AccessRights)
        Format-Section 'Send As:' (Get-EXORecipientPermission -Identity $Mailbox -ErrorAction Stop |
                Where-Object Trustee -NE 'NT AUTHORITY\SELF' | Select-Object Trustee, AccessRights)
        Format-Section 'Send On Behalf:' $sendOnBehalf
        Format-Section "Calendar ($calendar):" (Get-EXOMailboxFolderPermission -Identity $calendar -ErrorAction Stop | Select-Object User, AccessRights)
    ) -join $nl
}

# Runs an Exchange cmdlet with splatted parameters (user input is never run as code)
# and records a readable version of the command for the report.
function Invoke-Logged([string]$Command, [hashtable]$Parameters) {
    $shown = foreach ($p in $Parameters.GetEnumerator() | Sort-Object Key) {
        $v = $p.Value
        if ($v -is [bool]) { ('-{0}:' -f $p.Key) + '$' + "$v".ToLower() }
        elseif ($v -is [hashtable]) { '-{0} @{{{1}}}' -f $p.Key, (($v.GetEnumerator() | ForEach-Object { "$($_.Key)='$($_.Value)'" }) -join '; ') }
        else { "-{0} '{1}'" -f $p.Key, ("$v" -replace "'", "''") }
    }
    $script:commandsRun.Add(($Command + ' ' + ($shown -join ' ')))
    & $Command @Parameters -ErrorAction Stop
}

function Show-Report([string]$Heading, [string[]]$Parts) {
    $textboxResults.Text = (@("=== $Heading  ($(Get-Date -Format 'yyyy-MM-dd HH:mm')) ===", '') + $Parts) -join $nl
}
#endregion

#region Actions
function Invoke-AccessChange([ValidateSet('Give', 'Remove')][string]$Mode) {
    $script:commandsRun = [System.Collections.Generic.List[string]]::new()
    try {
        $in = Get-Input -NeedUser
        $m = $in.Mailbox
        $u = $in.User
        $wanted = @(
            if ($checkboxFullAccess.IsChecked) { 'Full Access' }
            if ($checkboxSendAs.IsChecked) { 'Send As' }
            if ($checkboxSendOnBehalf.IsChecked) { 'Send On Behalf' }
            if ($checkboxCalendar.IsChecked) { 'Calendar' }
        )
        if (-not $wanted) { throw 'Tick at least one permission (Full Access, Send As, Send On Behalf or Calendar).' }
        $rights = $script:calendarRights[[Math]::Max(0, [int]$comboboxCalendarRights.SelectedIndex)]

        $what = $wanted -join ', '
        if ($Mode -eq 'Remove') {
            $question = "Remove $what for $u on $($m)?"
        } else {
            $question = "Give $u $what on $($m)?"
            if ($checkboxCalendar.IsChecked) { $question += "$($nl)Calendar permission: $rights" }
        }
        $answer = Show-formConfirm -Owner $formExchangeAccess -Values @{ labelMessage = $question }
        if ($answer.DialogResult -ne 'OK') { return Set-Status 'Cancelled.' }

        Set-Status "$Mode access: working..."
        $before = Get-AccessReport $m
        $calendar = if ($checkboxCalendar.IsChecked) { Get-CalendarIdentity $m }

        if ($Mode -eq 'Give') {
            if ($checkboxFullAccess.IsChecked) {
                Invoke-Logged 'Add-MailboxPermission' @{ Identity = $m; User = $u; AccessRights = 'FullAccess'; InheritanceType = 'All'; AutoMapping = [bool]$checkboxAutoMap.IsChecked; Confirm = $false } | Out-Null
            }
            if ($checkboxSendAs.IsChecked) {
                Invoke-Logged 'Add-RecipientPermission' @{ Identity = $m; Trustee = $u; AccessRights = 'SendAs'; Confirm = $false } | Out-Null
            }
            if ($checkboxSendOnBehalf.IsChecked) {
                Invoke-Logged 'Set-Mailbox' @{ Identity = $m; GrantSendOnBehalfTo = @{ Add = $u }; Confirm = $false } | Out-Null
            }
            if ($checkboxCalendar.IsChecked) {
                $existing = Get-EXOMailboxFolderPermission -Identity $calendar -User $u -ErrorAction SilentlyContinue
                $cmd = if ($existing) { 'Set-MailboxFolderPermission' } else { 'Add-MailboxFolderPermission' }
                Invoke-Logged $cmd @{ Identity = $calendar; User = $u; AccessRights = $rights; Confirm = $false } | Out-Null
            }
        } else {
            if ($checkboxFullAccess.IsChecked) {
                Invoke-Logged 'Remove-MailboxPermission' @{ Identity = $m; User = $u; AccessRights = 'FullAccess'; InheritanceType = 'All'; Confirm = $false } | Out-Null
            }
            if ($checkboxSendAs.IsChecked) {
                Invoke-Logged 'Remove-RecipientPermission' @{ Identity = $m; Trustee = $u; AccessRights = 'SendAs'; Confirm = $false } | Out-Null
            }
            if ($checkboxSendOnBehalf.IsChecked) {
                Invoke-Logged 'Set-Mailbox' @{ Identity = $m; GrantSendOnBehalfTo = @{ Remove = $u }; Confirm = $false } | Out-Null
            }
            if ($checkboxCalendar.IsChecked) {
                Invoke-Logged 'Remove-MailboxFolderPermission' @{ Identity = $calendar; User = $u; Confirm = $false } | Out-Null
            }
        }

        Show-Report "$Mode access: $u on $m" (@(
                'PERMISSIONS NOW', '---------------', (Get-AccessReport $m),
                'BEFORE THE CHANGE', '-----------------', $before,
                'COMMANDS USED', '-------------', 'Connect-ExchangeOnline') + $script:commandsRun)
        Set-Status "$Mode access: done ($what)." 'Ok'
    } catch {
        Set-Status $_.Exception.Message 'Error'
        if ($script:commandsRun.Count) {
            Show-Report "$Mode access FAILED" (@('Error: ' + $_.Exception.Message, '', 'Commands that ran before the error:') + $script:commandsRun)
        }
    }
}
#endregion

#region Event handlers
$buttonConnect_Click = [EventCallback]@{
    DisabledControlsWhileProcessing = $script:busyControls
    ScriptBlock = {
        param ($argumentList, $s, $e)
        try {
            if (-not (Get-Command Connect-ExchangeOnline -ErrorAction SilentlyContinue)) {
                if (-not (Get-Module -ListAvailable ExchangeOnlineManagement)) {
                    $answer = Show-formConfirm -Owner $formExchangeAccess -Values @{
                        labelMessage = "The ExchangeOnlineManagement module is not installed.$($nl)$($nl)Install it for your user account now?$($nl)(Install-Module ExchangeOnlineManagement -Scope CurrentUser)"
                    }
                    if ($answer.DialogResult -ne 'OK') { return Set-Status 'ExchangeOnlineManagement is required to continue.' 'Error' }
                    Set-Status 'Installing ExchangeOnlineManagement...'
                    Install-Module ExchangeOnlineManagement -Scope CurrentUser -Force -ErrorAction Stop
                }
                Import-Module ExchangeOnlineManagement -ErrorAction Stop
            }
            Set-Status 'Connecting... sign in with the window that opens.'
            # On Windows, sign-in uses WAM (the Windows account broker), which needs a console window
            # as its parent. Started without one (e.g. from a hidden shortcut), sign in through the
            # browser instead (-DisableWAM), and retry that way if WAM still asks for a window handle.
            $connectArgs = @{ ShowBanner = $false; ErrorAction = 'Stop' }
            $canDisableWam = (Get-Command Connect-ExchangeOnline).Parameters.ContainsKey('DisableWAM')
            if ($canDisableWam -and -not (Test-ConsoleWindow)) { $connectArgs.DisableWAM = $true }
            try {
                Connect-ExchangeOnline @connectArgs
            } catch {
                if (-not $canDisableWam -or $connectArgs.DisableWAM -or $_.Exception.Message -notmatch 'window handle') { throw }
                Set-Status 'Connecting... sign in with your browser.'
                Connect-ExchangeOnline @connectArgs -DisableWAM
            }
            Update-ConnectionStatus
            Set-Status 'Connected.' 'Ok'
        } catch {
            Update-ConnectionStatus
            Set-Status ('Connect failed: ' + $_.Exception.Message) 'Error'
        }
    }
}

$buttonCheck_Click = [EventCallback]@{
    DisabledControlsWhileProcessing = $script:busyControls
    ScriptBlock = {
        param ($argumentList, $s, $e)
        try {
            $in = Get-Input
            Set-Status "Reading permissions of $($in.Mailbox)..."
            Show-Report "Access on $($in.Mailbox)" @(Get-AccessReport $in.Mailbox)
            Set-Status 'Permissions loaded.' 'Ok'
        } catch {
            Set-Status $_.Exception.Message 'Error'
        }
    }
}

$buttonGive_Click = [EventCallback]@{
    DisabledControlsWhileProcessing = $script:busyControls
    ScriptBlock = { param ($argumentList, $s, $e) Invoke-AccessChange -Mode Give }
}

$buttonRemove_Click = [EventCallback]@{
    DisabledControlsWhileProcessing = $script:busyControls
    ScriptBlock = { param ($argumentList, $s, $e) Invoke-AccessChange -Mode Remove }
}

$buttonSaveReport_Click = {
    param ($argumentList, $s, $e)
    if (-not $textboxResults.Text) { return Set-Status 'Nothing to save yet.' 'Error' }
    $options = [GliderUI.Avalonia.Platform.Storage.FilePickerSaveOptions]::new()
    $options.Title = 'Save report'
    $options.SuggestedFileName = 'AccessRights {0}' -f (Get-Date -Format 'yyyy-MM-dd HHmm')
    $options.DefaultExtension = '.txt'
    $file = $formExchangeAccess.StorageProvider.SaveFilePickerAsync($options).WaitForCompleted()
    if ($file) {
        Set-Content -LiteralPath $file.Path.LocalPath -Value $textboxResults.Text -Encoding utf8
        Set-Status "Report saved to $($file.Path.LocalPath)" 'Ok'
    }
}

$buttonClear_Click = {
    param ($argumentList, $s, $e)
    $textboxResults.Text = ''
    Set-Status 'Ready'
}

$buttonExit_Click = {
    param ($argumentList, $s, $e)
    $formExchangeAccess.Close()
}

# Disconnect when the window closes (also when it is closed with X).
$formExchangeAccess_Closed = {
    param ($argumentList, $s, $e)
    if (Test-ExoConnection) { Disconnect-ExchangeOnline -Confirm:$false -ErrorAction SilentlyContinue }
}

$formExchangeAccess_Opened = {
    param ($argumentList, $s, $e)
    Update-ConnectionStatus
}
#endregion
`, { Closed: 'formExchangeAccess_Closed', Opened: 'formExchangeAccess_Opened' });

        const confirm = project('formConfirm', { Title: 'Please confirm', Width: 440, Height: 210, CanResize: false, CanMinimize: false, CanMaximize: false, ShowInTaskbar: false }, [
          ctl('TextBlock', 'labelMessage', 20, 20, 400, 110, { Text: 'Are you sure?', TextWrapping: 'Wrap' }),
          ctl('Button', 'buttonOK', 228, 158, 104, 32, { Content: 'Continue', Classes: 'accent', IsDefault: true }, { events: { Click: 'buttonOK_Click' } }),
          ctl('Button', 'buttonCancel', 340, 158, 80, 32, { Content: 'Cancel', IsCancel: true }, { events: { Click: 'buttonCancel_Click' } }),
        ], String.raw`# Confirmation dialog used by formExchangeAccess:
#     $answer = Show-formConfirm -Owner $formExchangeAccess -Values @{ labelMessage = 'Remove ...?' }
#     if ($answer.DialogResult -eq 'OK') { ... }

$buttonOK_Click = {
    param ($argumentList, $s, $e)
    Close-Dialog 'OK'
}

$buttonCancel_Click = {
    param ($argumentList, $s, $e)
    Close-Dialog 'Cancel'
}
`);
        return multi(main, confirm);
      },
    },

    // ------------------------------------------------------------------ Router DNS & WireGuard dashboard (real-world tool)
    // Rebuilt from https://github.com/2civics/Router-DNS-Dashboard (Router_DNSDashboard.ps1, WPF;
    // MIT License, Copyright (c) 2026 Danny Wareham). The WPF radial gauge and stacked bar became
    // ProgressBars; ssh.exe runs as a child process polled by a DispatcherTimer (GliderUI 0.6).
    {
      name: 'Router DNS & WireGuard Dashboard',
      file: 'RouterDnsDashboard',
      tag: 'Real-world',
      description: 'Reads a router over SSH and shows its DNS cache hit ratio, upstream resolvers, WireGuard peers and DNS firewall rules. Demo routers emulate OpenWrt, GL.iNet, Asus Merlin, FreshTomato, DD-WRT, UniFi, pfSense and OPNsense. Based on Router DNS Dashboard by Danny Wareham (github.com/2civics/Router-DNS-Dashboard), used with permission.',
      build: () => {
        nid = 1;
        const C = { green: '#059669', amber: '#D97706', cyan: '#0284C7', violet: '#8B5CF6', grey: '#808080' };
        const MONO = 'Cascadia Mono, Consolas, monospace';
        const ICONS = 'Segoe UI, Segoe Fluent Icons';
        const all = 'Top, Bottom, Left, Right';
        const noBorder = { BorderBrush: '', BorderThickness: '' };
        // translucent greys and tints read well in the light and the dark theme
        const card = (name, x, y, w, h, children, extra) =>
          ctl('Border', name, x, y, w, h, Object.assign({ Background: '#0D808080', BorderBrush: '#40808080', BorderThickness: '1', CornerRadius: '8' }, extra || {}), { children: children || [] });
        const text = (name, x, y, w, h, value, extra) => ctl('TextBlock', name, x, y, w, h, Object.assign({ Text: value }, extra || {}));
        const caption = (name, x, y, w, value, extra) => text(name, x, y, w, 18, value, Object.assign({ FontSize: 12, Opacity: 0.75 }, extra || {}));
        const heading = (name, x, y, w, value, extra) => caption(name, x, y, w, value, Object.assign({ FontWeight: 'SemiBold' }, extra || {}));
        /** A rounded, tinted Border with one centered TextBlock. */
        const pill = (name, label, x, y, w, h, value, color, extra) =>
          ctl('Border', name, x, y, w, h, Object.assign({}, noBorder, { Background: '#26808080', CornerRadius: String(h / 2) }, extra || {}), {
            children: [text(label, 0, Math.round(h / 2 - 9), w, 18, value, { FontSize: 11, FontWeight: 'SemiBold', TextAlignment: 'Center', Foreground: color })],
          });
        const button = (name, x, w, content, tip, extra) =>
          ctl('Button', name, x, 16, w, 32, Object.assign({ Content: content, FontFamily: ICONS, ToolTip: tip, Anchor: 'Top, Right' }, extra || {}), { events: { Click: name + '_Click' } });
        const grid = (name, x, y, w, h, columns, extra) =>
          ctl('DataGrid', name, x, y, w, h, Object.assign({ Columns: columns, IsReadOnly: true, CanUserResizeColumns: true, GridLinesVisibility: 'Horizontal', FontSize: 12 }, extra || {}));
        const monoBox = (name, x, y, w, h, extra) =>
          ctl('TextBox', name, x, y, w, h, Object.assign({ IsReadOnly: true, AcceptsReturn: true, TextWrapping: 'Wrap', FontFamily: MONO, FontSize: 12 }, extra || {}));
        /** A KPI card: accent stripe, title, big value and a line of detail. */
        const kpi = (name, x, color, title, meta, extra) =>
          card(name, x, 84, 205, 100, [
            ctl('Border', name + 'Stripe', 0, 14, 4, 70, Object.assign({}, noBorder, { Background: color, CornerRadius: '2' })),
            heading(name + 'Title', 16, 12, 180, title),
            text(name + 'Value', 16, 32, 180, 38, '--', { FontSize: 28, FontWeight: 'SemiBold', Foreground: color }),
            caption(name + 'Meta', 16, 72, 184, meta, { TextTrimming: 'CharacterEllipsis' }),
          ], extra);
        const RULE_COLUMNS = 'Table | Table\nChain | Chain\nPkts | Packets | {0:N0}\nBytes | Bytes\nTarget | Target';

        const upstreamsTab = [
          heading('labelUpstreamsTitle', 0, 12, 700, 'UPSTREAM DNS SERVERS', { Opacity: 1 }),
          caption('labelUpstreamsSub', 0, 32, 700, 'Detected forwarders and probes'),
          grid('gridUpstreams', 0, 56, 700, 371, 'Upstream server | Server\nSent | Sent | {0:N0}\nShare | Share\nRetried | Retried | {0:N0}\nFailed | Failed | {0:N0}\nDetected role | Role', { Anchor: all }),
          heading('labelListenersTitle', 716, 12, 372, 'ACTIVE DNS LISTENERS (PORT 53 / PROXY)', { Anchor: 'Top, Right' }),
          monoBox('textListeners', 716, 36, 372, 150, { Anchor: 'Top, Right' }),
          heading('labelConfTitle', 716, 198, 372, 'DNS RESOLVER DIRECTIVES', { Anchor: 'Top, Right' }),
          monoBox('textConf', 716, 222, 372, 205, { Anchor: 'Top, Bottom, Right' }),
        ];
        const wireGuardTab = [
          card('bannerWg', 0, 12, 1088, 68, [
            heading('labelWgBannerTitle', 14, 8, 600, 'HOW WIREGUARD LOOKUPS REACH ROUTER DNS', { Foreground: C.violet, Opacity: 1 }),
            text('labelWgSummary', 14, 28, 890, 34, 'Refresh to scan the WireGuard interfaces, port 53 bindings and firewall/NAT counters.', { FontSize: 12, TextWrapping: 'Wrap', Anchor: 'Top, Left, Right' }),
            ctl('Border', 'chipWg', 918, 18, 154, 30, { Background: '#268B5CF6', BorderBrush: '#668B5CF6', BorderThickness: '1', CornerRadius: '6', Anchor: 'Top, Right' }, {
              children: [text('labelWgFlows', 0, 5, 152, 18, 'Live WG port-53 flows: 0', { FontSize: 12, FontWeight: 'SemiBold', TextAlignment: 'Center', Foreground: C.violet })],
            }),
          ], { Background: '#1A8B5CF6', BorderBrush: '#668B5CF6', Anchor: 'Top, Left, Right' }),
          heading('labelWgPeersTitle', 0, 92, 596, 'WIREGUARD PEERS (WG SHOW)'),
          grid('gridWgPeers', 0, 112, 596, 150, 'Interface | Interface\nStatus | Status\nAllowed IPs | AllowedIPs\nHandshake | Handshake\nReceived / sent | Transfer'),
          heading('labelFlowsTitle', 608, 92, 480, 'LIVE CONNTRACK / PF PORT-53 FLOWS', { Anchor: 'Top, Right' }),
          grid('gridFlows', 608, 112, 480, 150, 'Zone | Zone\nProto | Proto\nClient IP | ClientIP\nDNS handling | Handled', { Anchor: 'Top, Right' }),
          heading('labelWgRulesTitle', 0, 274, 800, 'WIREGUARD FIREWALL & DNS RULES'),
          grid('gridWgRules', 0, 294, 1088, 133, RULE_COLUMNS + '\nIn | InIf\nOut | OutIf\nRule details | Details', { Anchor: all }),
        ];
        const firewallTab = [
          heading('labelFwTitle', 0, 19, 600, 'ALL DNS-RELATED FIREWALL & NAT RULES', { Opacity: 1 }),
          ctl('TextBox', 'textFwFilter', 768, 12, 320, 32, { Watermark: 'Filter: table, chain, port, target, IP, interface', Anchor: 'Top, Right' }, { events: { TextChanged: 'textFwFilter_TextChanged' } }),
          grid('gridFirewall', 0, 56, 1088, 371, RULE_COLUMNS + '\nProto | Proto\nIn | InIf\nOut | OutIf\nSource | Source\nDestination | Dest\nDetails | Details', { Anchor: all }),
        ];
        const rawTab = [monoBox('textRaw', 0, 12, 1088, 415, { Watermark: 'The raw output of the last snapshot appears here.', Anchor: all })];
        const tabs = ctl('TabControl', 'tabsMain', 16, 288, 1088, 468, { Tabs: 'Upstreams & cache engine\nWireGuard DNS path\nDNS firewall audit (53 / 853 / 443)\nRaw router snapshot', Anchor: all }, {
          // No SelectionChanged handler on the TabControl: with one on a container and on a control
          // inside it, GliderUI 0.6 crashes (the event bubbles up).
          slots: [upstreamsTab, wireGuardTab, firewallTab, rawTab],
        });

        const main = project('formRouterDns', { Title: 'Router DNS & WireGuard Dashboard', Width: 1120, Height: 800, MinWidth: 1120, MinHeight: 700 }, [
          // header
          pill('badgeConn', 'labelConn', 16, 19, 96, 24, '\u25CF SETUP', C.amber),
          text('labelTitle', 124, 14, 372, 32, 'ROUTER DNS & WIREGUARD', { FontSize: 20, FontWeight: 'SemiBold', TextTrimming: 'CharacterEllipsis', Anchor: 'Top, Left, Right' }),
          caption('labelSubtitle', 16, 52, 1088, 'No router yet: click Profiles to add one', { TextTrimming: 'CharacterEllipsis', Anchor: 'Top, Left, Right' }),
          ctl('ComboBox', 'comboProfile', 504, 16, 180, 32, { PlaceholderText: 'Router profile', ToolTip: 'The router to show', Anchor: 'Top, Right' }, { events: { SelectionChanged: 'comboProfile_SelectionChanged' } }),
          button('buttonProfiles', 692, 84, 'Profiles', 'Add, edit or delete router SSH profiles'),
          ctl('ComboBox', 'comboAuto', 784, 16, 112, 32, { Items: 'Auto: off\nAuto: 15 s\nAuto: 30 s\nAuto: 60 s', SelectedIndex: 0, ToolTip: 'Refresh automatically', Anchor: 'Top, Right' }, { events: { SelectionChanged: 'comboAuto_SelectionChanged' } }),
          button('buttonTheme', 904, 40, '\uE706', 'Switch between the dark and the light theme'),
          button('buttonCopy', 952, 40, '\uE8C8', 'Copy a summary report to the clipboard'),
          button('buttonRefresh', 1000, 104, '\uE72C  Refresh', 'Read the router again (click again to cancel)', { Classes: 'accent' }),
          // gauge
          card('cardGauge', 16, 84, 220, 188, [
            heading('labelGaugeTitle', 0, 14, 218, 'CACHE HIT RATIO', { TextAlignment: 'Center' }),
            text('labelHitRatio', 0, 36, 218, 52, '--.-%', { FontSize: 40, FontWeight: 'SemiBold', TextAlignment: 'Center' }),
            caption('labelHitRatioSub', 0, 90, 218, 'of total queries', { TextAlignment: 'Center' }),
            ctl('ProgressBar', 'progressHit', 9, 116, 200, 8, { Foreground: C.green }),
            pill('badgeHealth', 'labelHealth', 9, 138, 200, 26, 'WAITING FOR DATA', C.grey),
          ]),
          // KPI cards
          kpi('cardCached', 248, C.green, 'CACHED HITS (LOCAL)', 'Served instantly from RAM'),
          kpi('cardForwarded', 465, C.amber, 'FORWARDED UPSTREAM', 'Sent to an upstream resolver'),
          kpi('cardTotal', 682, C.cyan, 'TOTAL DNS QUERIES', 'Cache limit: --'),
          kpi('cardWireGuard', 899, C.violet, 'WIREGUARD DNS HITS', 'Peers: --', { Anchor: 'Top, Left, Right' }),
          // cached vs. forwarded
          card('cardRatio', 248, 196, 856, 76, [
            heading('labelRatioTitle', 16, 10, 380, 'CACHED VS. FORWARDED TRAFFIC'),
            caption('labelRatioSummary', 400, 10, 438, 'Local/hit: --%   |   Upstream/miss: --%', { TextAlignment: 'Right', Opacity: 1, Anchor: 'Top, Left, Right' }),
            ctl('ProgressBar', 'progressRatio', 16, 32, 822, 12, { Value: 50, Foreground: C.green, Background: C.amber, ToolTip: 'Green: answered from the cache. Amber: sent upstream.', Anchor: 'Top, Left, Right' }),
            caption('labelInsertions', 16, 50, 140, 'Insertions: --', { Opacity: 1 }),
            caption('labelEvictions', 160, 50, 130, 'Evictions: --', { Opacity: 1 }),
            caption('labelRedirected', 294, 50, 160, 'DNS redirected: --', { Opacity: 1, Foreground: C.cyan, ToolTip: 'Port 53 queries intercepted and redirected to the router (bypass attempts)' }),
            caption('labelBlocked', 458, 50, 170, 'DoT/DoH blocked: --', { Opacity: 1, Foreground: '#DC2626', ToolTip: 'Blocked DoT (853), DoH (443) and rogue DNS packets' }),
            caption('labelMemory', 632, 50, 206, 'Pool memory: --', { Opacity: 1, TextTrimming: 'CharacterEllipsis', Anchor: 'Top, Left, Right' }),
          ], { Anchor: 'Top, Left, Right' }),
          tabs,
          // status bar
          card('statusBar', 16, 764, 1088, 28, [
            caption('labelStatus', 12, 4, 760, 'Ready.', { Opacity: 1, TextTrimming: 'CharacterEllipsis', Anchor: 'Top, Left, Right' }),
            caption('labelStatusRight', 780, 4, 294, '', { TextAlignment: 'Right', Anchor: 'Top, Right' }),
          ], { CornerRadius: '6', Anchor: 'Bottom, Left, Right' }),
        ], /*ROUTER_MAIN_SCRIPT:start*/ String.raw`# Router DNS & WireGuard Dashboard
# Rebuilt for GliderUI from Router_DNSDashboard.ps1 1.0.3 (WPF) by Danny Wareham (waresoft / 2civics)
# https://github.com/2civics/Router-DNS-Dashboard - MIT License, Copyright (c) 2026 Danny Wareham
# Ported to GUI Creator with the author's permission.
#
# Connects to a router over SSH (OpenSSH client; a key, ssh-agent or ~/.ssh/config login), runs
# one read-only probe script there and shows how well its DNS cache works, where lookups go,
# WireGuard peers and every DNS-related firewall/NAT rule. It detects GL.iNet, OpenWrt,
# Asuswrt-Merlin, DD-WRT, FreshTomato, UniFi OS, EdgeOS, pfSense and OPNsense with dnsmasq,
# Unbound or AdGuard Home and nftables, iptables or pf.
#
# Profiles are saved in %APPDATA%\RouterDnsDashboard\profiles.json, the original's file.
# Until you save your own, demo routers show sample data for each supported platform: host
# names demo-openwrt, demo-glinet, demo-merlin, demo-tomato, demo-ddwrt, demo-unifi, demo-pfsense
# and demo-opnsense (no SSH; see the Demo routers region).
#
# GliderUI notes: ssh.exe runs as a child process and a DispatcherTimer polls it, so the window
# stays responsive and Refresh can cancel it. Reading a control property is a round trip to the
# GliderUI server, so the data lives in PowerShell objects and the controls are only written to.

$nl = [Environment]::NewLine
$appData = if ($env:APPDATA) { $env:APPDATA } else { [Environment]::GetFolderPath('ApplicationData') }
$script:profileFile = Join-Path $appData 'RouterDnsDashboard' 'profiles.json'
$script:colors = @{ Green = '#059669'; Amber = '#D97706'; Cyan = '#0284C7'; Violet = '#8B5CF6'; Coral = '#DC2626'; Grey = '#808080' }
$script:profiles = [System.Collections.Generic.List[object]]::new()
$script:activeProfile = $null
$script:activeIndex = -1
$script:job = $null           # the snapshot being read (ssh process or demo)
$script:data = $null          # the last snapshot, parsed
$script:dnsRules = @()        # DNS firewall rules shown on the audit tab
$script:fwFilter = ''
$script:report = ''
$script:autoSeconds = 0
$script:themeVariant = $null  # null: follow Windows
$script:demoTick = 0
$script:dialogResult = $null

#region The probe script that runs on the router (POSIX sh: BusyBox ash, dash, bash, FreeBSD sh)
$script:probeScript = @'
echo "===PLATFORM==="
echo "OS_KERNEL=$(uname -s 2>/dev/null)"
echo "OS_ARCH=$(uname -m 2>/dev/null)"
echo "HOSTNAME=$(uname -n 2>/dev/null)"
echo "EPOCH_NOW=$(date +%s 2>/dev/null)"
[ -r /etc/openwrt_release ] && cat /etc/openwrt_release 2>/dev/null
[ -r /etc/glversion ] && echo "GL_VERSION=$(cat /etc/glversion 2>/dev/null)"
[ -r /proc/gl_hw_info ] && echo "GL_HW=$(cat /proc/gl_hw_info 2>/dev/null)"
[ -r /etc/version ] && echo "PFSENSE_VER=$(cat /etc/version 2>/dev/null)"
if command -v opnsense-version >/dev/null 2>&1; then
    echo "OPNSENSE_VER=$(opnsense-version 2>/dev/null)"
fi
if [ -r /etc/os-release ]; then
    grep -E "^(PRETTY_NAME|ID|VERSION_ID)=" /etc/os-release 2>/dev/null
fi
if [ -d /etc/unifi-os ] || [ -d /usr/lib/unifi ]; then
    echo "UNIFI_OS=1"
fi
if command -v ubnt-device-info >/dev/null 2>&1; then
    echo "UBNT_MODEL=$(ubnt-device-info model 2>/dev/null)"
fi
if command -v nvram >/dev/null 2>&1; then
    echo "NVRAM_PROD=$(nvram get productid 2>/dev/null)"
    echo "NVRAM_MODEL=$(nvram get model 2>/dev/null)"
    echo "NVRAM_FIRM=$(nvram get firmver 2>/dev/null)"
    echo "NVRAM_BUILD=$(nvram get buildno 2>/dev/null)"
    echo "NVRAM_EXT=$(nvram get extendno 2>/dev/null)"
    echo "NVRAM_DDWRT=$(nvram get DD_BOARD 2>/dev/null)"
fi

echo "===SYSINFO==="
[ -r /proc/uptime ] && echo "PROC_UPTIME=$(cat /proc/uptime 2>/dev/null)"
[ -r /proc/loadavg ] && echo "PROC_LOAD=$(cat /proc/loadavg 2>/dev/null)"
if command -v sysctl >/dev/null 2>&1; then
    echo "BSD_BOOT=$(sysctl -n kern.boottime 2>/dev/null)"
    echo "BSD_LOAD=$(sysctl -n vm.loadavg 2>/dev/null)"
fi
echo "UPTIME_CMD=$(uptime 2>/dev/null)"

echo "===DNS_PROCS==="
DM_PIDS=$(pgrep -x dnsmasq 2>/dev/null || pidof dnsmasq 2>/dev/null)
UB_PIDS=$(pgrep -x unbound 2>/dev/null || pidof unbound 2>/dev/null)
AGH_PIDS=$(pgrep -f AdGuardHome 2>/dev/null || pidof AdGuardHome 2>/dev/null)
echo "DM_PIDS=$DM_PIDS"
echo "UB_PIDS=$UB_PIDS"
echo "AGH_PIDS=$AGH_PIDS"

echo "===LISTENERS==="
if command -v sockstat >/dev/null 2>&1; then
    sockstat -l -4 -6 2>/dev/null | grep -E ":(53|5353|5453|3053|853|953)([^0-9]|$)"
else
    (ss -tulnp 2>/dev/null || netstat -tulnp 2>/dev/null || netstat -tuln 2>/dev/null) | grep -E ":(53|5353|5453|3053|853)([^0-9]|$)"
fi

echo "===DNSMASQ_STATS==="
if [ -n "$DM_PIDS" ]; then
    for p in $DM_PIDS; do
        kill -USR1 "$p" 2>/dev/null || kill -10 "$p" 2>/dev/null
    done
    sleep 1
    DM_LOG=""
    if command -v logread >/dev/null 2>&1; then
        DM_LOG=$(logread 2>/dev/null | grep "dnsmasq" | tail -n 250)
    fi
    if [ -z "$DM_LOG" ] && command -v journalctl >/dev/null 2>&1; then
        DM_LOG=$(journalctl -t dnsmasq -n 250 --no-pager 2>/dev/null)
        if [ -z "$DM_LOG" ]; then
            DM_LOG=$(journalctl -u dnsmasq -n 250 --no-pager 2>/dev/null)
        fi
    fi
    if [ -z "$DM_LOG" ]; then
        for lf in /tmp/syslog.log /var/log/syslog /var/log/messages /tmp/var/log/messages /var/log/dnsmasq.log; do
            if [ -r "$lf" ]; then
                FOUND_LOG=$(grep "dnsmasq" "$lf" 2>/dev/null | tail -n 250)
                if [ -n "$FOUND_LOG" ]; then
                    DM_LOG="$FOUND_LOG"
                    break
                fi
            fi
        done
    fi
    [ -n "$DM_LOG" ] && printf '%s\n' "$DM_LOG"
fi

echo "===DNSMASQ_CONF==="
grep -hE "^(server=|cache-size=|interface=|listen-address=|no-resolv|bogus-priv|local-service|dns-forward-max)" \
    /tmp/etc/dnsmasq.conf* /etc/dnsmasq.conf /etc/dnsmasq.d/*.conf /run/dnsmasq.conf.d/*.conf /jffs/configs/dnsmasq.conf* /usr/local/etc/dnsmasq.conf 2>/dev/null | head -n 80

echo "===UNBOUND_STATS==="
UB_CONF=""
for ucf in /var/unbound/unbound.conf /usr/local/etc/unbound/unbound.conf /etc/unbound/unbound.conf /var/etc/unbound.conf; do
    if [ -r "$ucf" ]; then
        UB_CONF="$ucf"
        break
    fi
done
if [ -n "$UB_PIDS" ] && command -v unbound-control >/dev/null 2>&1; then
    if [ -n "$UB_CONF" ]; then
        unbound-control -c "$UB_CONF" stats_noreset 2>&1
    else
        unbound-control stats_noreset 2>&1
    fi
fi

echo "===UNBOUND_FORWARDS==="
if [ -n "$UB_PIDS" ] && command -v unbound-control >/dev/null 2>&1; then
    if [ -n "$UB_CONF" ]; then
        unbound-control -c "$UB_CONF" list_forwards 2>/dev/null
    else
        unbound-control list_forwards 2>/dev/null
    fi
fi

echo "===UNBOUND_CONF==="
if [ -n "$UB_CONF" ]; then
    grep -hE "^[[:space:]]*(interface:|port:|msg-cache-size:|rrset-cache-size:|forward-addr:|prefetch:|do-ip4:|do-ip6:|access-control:)" \
        "$UB_CONF" /var/unbound/*.conf /etc/unbound/unbound.conf.d/*.conf 2>/dev/null | head -n 60
fi

echo "===AGH_CONF==="
AGH_CFG=""
for acf in /etc/AdGuardHome/config.yaml /etc/adguardhome.yaml /etc/AdGuardHome.yaml /opt/AdGuardHome/AdGuardHome.yaml /opt/AdGuardHome/config.yaml /usr/local/etc/AdGuardHome.yaml /var/db/adguardhome/AdGuardHome.yaml; do
    if [ -r "$acf" ]; then
        AGH_CFG="$acf"
        break
    fi
done
if [ -n "$AGH_CFG" ]; then
    grep -E "^(bind_host:|bind_port:|  (bind_host|bind_port|address|port|cache_size|cache_ttl_min|cache_ttl_max):|    - [\"']?(https?://|tls://|quic://|sdns://|[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+|\[))" "$AGH_CFG" 2>/dev/null | head -n 50
fi

echo "===AGH_STATS==="
if [ -n "$AGH_PIDS" ] && [ -n "$AGH_CFG" ]; then
    AGH_HTTP_PORT=$(awk '
        /^bind_port:/ { gsub(/[^0-9]/, "", $2); if ($2 != "") { print $2; exit } }
        /^http:/ { in_http=1; next }
        in_http && /^[^ ]/ { in_http=0 }
        in_http && /^[[:space:]]+(address|port|bind_port):/ {
            val=$2
            sub(/.*:/, "", val)
            gsub(/[^0-9]/, "", val)
            if (val != "") { print val; exit }
        }
    ' "$AGH_CFG" 2>/dev/null)
    [ -z "$AGH_HTTP_PORT" ] && AGH_HTTP_PORT=3000
    if command -v curl >/dev/null 2>&1; then
        curl -s -m 2 "http://127.0.0.1:$AGH_HTTP_PORT/control/stats" 2>/dev/null
    elif command -v wget >/dev/null 2>&1; then
        wget -qO- -T 2 "http://127.0.0.1:$AGH_HTTP_PORT/control/stats" 2>/dev/null
    fi
    echo ""
fi

echo "===NET_ADDR==="
if command -v ip >/dev/null 2>&1; then
    ip -o -4 addr show 2>/dev/null
fi

echo "===IFCONFIG==="
ifconfig -a 2>/dev/null || ifconfig 2>/dev/null

echo "===WG_SHOW==="
if command -v wg >/dev/null 2>&1; then
    wg show 2>/dev/null
fi

NFT_OUT=""
HAS_NFT=0
if command -v nft >/dev/null 2>&1; then
    NFT_OUT=$(nft -a list ruleset 2>/dev/null)
    if printf '%s\n' "$NFT_OUT" | grep -q "table "; then
        HAS_NFT=1
        echo "===FW_NFT==="
        printf '%s\n' "$NFT_OUT"
    fi
fi
COLLECT_IPT=0
if [ "$HAS_NFT" -eq 0 ]; then
    COLLECT_IPT=1
elif command -v iptables >/dev/null 2>&1; then
    if iptables -V 2>/dev/null | grep -qv "nf_tables"; then
        COLLECT_IPT=1
    fi
fi
if [ "$COLLECT_IPT" -eq 1 ]; then
    if command -v iptables >/dev/null 2>&1; then
        echo "===FW_IPT_NAT==="
        iptables -t nat -L -n -v --line-numbers 2>/dev/null
        echo "===FW_IPT_FILTER==="
        iptables -L -n -v --line-numbers 2>/dev/null
    fi
    if command -v ip6tables >/dev/null 2>&1; then
        echo "===FW_IP6T_NAT==="
        ip6tables -t nat -L -n -v --line-numbers 2>/dev/null
        echo "===FW_IP6T_FILTER==="
        ip6tables -L -n -v --line-numbers 2>/dev/null
    fi
fi

if command -v pfctl >/dev/null 2>&1; then
    echo "===FW_PF_FILTER==="
    pfctl -vvsr 2>/dev/null
    echo "===FW_PF_NAT==="
    pfctl -vvsn 2>/dev/null
    echo "===PF_STATES==="
    pfctl -ss 2>/dev/null | grep -E ":53([^0-9]|$)" | head -n 80
fi

echo "===CONNTRACK_DNS==="
if [ -r /proc/net/nf_conntrack ]; then
    grep "dport=53 " /proc/net/nf_conntrack 2>/dev/null | head -n 80
elif [ -r /proc/net/ip_conntrack ]; then
    grep "dport=53 " /proc/net/ip_conntrack 2>/dev/null | head -n 80
elif command -v conntrack >/dev/null 2>&1; then
    (conntrack -L -p udp --dport 53 2>/dev/null; conntrack -L -p tcp --dport 53 2>/dev/null) | head -n 80
fi
echo "===END==="
'@
#endregion

#region Router profiles
function New-RouterProfile([string]$Name = 'My router', [string]$RouterHost = '') {
    [pscustomobject]@{ Name = $Name; RouterHost = $RouterHost; RouterUser = 'root'; RouterPort = 22; SshKeyPath = ''; UseSudo = $false; TimeoutSeconds = 18 }
}

function Copy-RouterProfile($Router) {
    $copy = New-RouterProfile
    foreach ($p in $copy.PSObject.Properties.Name) { $copy.$p = $Router.$p }
    $copy
}

# Reads profiles.json (the format of the original tool). Returns the name of the active profile.
function Import-RouterProfile {
    $script:profiles.Clear()
    if (-not (Test-Path -LiteralPath $script:profileFile)) { return '' }
    try {
        $saved = Get-Content -LiteralPath $script:profileFile -Raw -ErrorAction Stop | ConvertFrom-Json -ErrorAction Stop
    } catch {
        Write-Warning "Could not read $($script:profileFile): $($_.Exception.Message)"
        return ''
    }
    foreach ($p in @($saved.Profiles)) {
        if (-not $p -or -not $p.RouterHost) { continue }
        $r = New-RouterProfile $(if ($p.Name) { $p.Name } else { $p.RouterHost }) $p.RouterHost
        if ($p.RouterUser) { $r.RouterUser = [string]$p.RouterUser }
        if ([int]$p.RouterPort -gt 0) { $r.RouterPort = [int]$p.RouterPort }
        if ($p.SshKeyPath) { $r.SshKeyPath = [string]$p.SshKeyPath }
        $r.UseSudo = [bool]$p.UseSudo
        if ([int]$p.TimeoutSeconds -ge 5) { $r.TimeoutSeconds = [int]$p.TimeoutSeconds }
        $script:profiles.Add($r)
    }
    [string]$saved.ActiveProfile
}

function Save-RouterProfile {
    try {
        $folder = Split-Path $script:profileFile
        if (-not (Test-Path -LiteralPath $folder)) { New-Item -ItemType Directory -Path $folder -Force | Out-Null }
        $store = [ordered]@{ ActiveProfile = $script:activeProfile.Name; Profiles = @($script:profiles) }
        ConvertTo-Json $store -Depth 4 | Set-Content -LiteralPath $script:profileFile -Encoding utf8
    } catch {
        Set-Status "Could not save the profiles: $($_.Exception.Message)" 'Error'
    }
}

# Returns what is wrong with a profile, or '' when it can be used.
function Test-RouterProfile($Router) {
    if (-not $Router.RouterHost) { return 'Enter the router IP address or host name.' }
    # ssh reads an argument that starts with - as an option, so only allow plain names and addresses
    if ($Router.RouterHost -notmatch '^[A-Za-z0-9\[][A-Za-z0-9._:%\[\]-]*$') { return 'The host name contains characters that are not allowed.' }
    if ($Router.RouterUser -notmatch '^[A-Za-z0-9_][A-Za-z0-9._-]*$') { return 'The user name contains characters that are not allowed.' }
    if (-not (Get-DemoModel $Router.RouterHost) -and $Router.SshKeyPath -and -not (Test-Path -LiteralPath $Router.SshKeyPath -PathType Leaf)) {
        return "The key file was not found: $($Router.SshKeyPath)"
    }
    ''
}
#endregion

#region Demo routers: sample probe output for each supported platform
# A profile whose host is demo-<model> (or just demo, for OpenWrt) answers with sample output of the
# probe script instead of SSH, so every platform can be tried without a router. Each refresh adds
# traffic, so the counters grow. The samples follow the output format of each platform's tools
# (dnsmasq, unbound-control, AdGuard Home, nft, iptables, pfctl, wg, ifconfig, conntrack); they are
# made up, not captured from real devices.
$script:demoModels = [ordered]@{
    openwrt = 'OpenWrt'; glinet = 'GL.iNet'; merlin = 'Asus Merlin'; tomato = 'FreshTomato'
    ddwrt = 'DD-WRT'; unifi = 'UniFi'; pfsense = 'pfSense'; opnsense = 'OPNsense'
}

# The demo model of a host name ('demo' is OpenWrt), or '' for a real router.
function Get-DemoModel([string]$RouterHost) {
    if ($RouterHost -eq 'demo') { return 'openwrt' }
    if ($RouterHost -match '^demo-([a-z]+)$' -and $script:demoModels.Contains($matches[1])) { return $matches[1] }
    ''
}

# One profile per demo router: the profile list until you save your own.
function New-DemoProfile {
    foreach ($key in $script:demoModels.Keys) { New-RouterProfile ('Demo: ' + $script:demoModels[$key]) ('demo-' + $key) }
}

# Traffic of each demo router: cache hits, misses (forwarded), their growth per refresh, uptime (s).
# GL.iNet runs AdGuard Home: there "hits" are blocked queries.
$script:demoTraffic = @{
    openwrt = 18342, 9127, 61, 23, 284311
    glinet = 5480, 41230, 19, 133, 1034611
    merlin = 41200, 9800, 95, 21, 1209731
    tomato = 6900, 9900, 18, 26, 5184311
    ddwrt = 2100, 7400, 6, 22, 1050060
    unifi = 90200, 24100, 210, 55, 2592731
    pfsense = 120500, 30100, 260, 62, 1213444
    opnsense = 0, 0, 0, 0, 432011
}

function Get-DemoSnapshot([string]$Model) {
    if (-not $script:demoSamples.ContainsKey($Model)) { $Model = 'openwrt' }
    $script:demoTick++
    $t = $script:demoTick
    $hit0, $miss0, $hitStep, $missStep, $up0 = $script:demoTraffic[$Model]
    $hit = $hit0 + $t * $hitStep + $(if ($hitStep) { Get-Random -Maximum 25 } else { 0 })
    $miss = $miss0 + $t * $missStep + $(if ($missStep) { Get-Random -Maximum 12 } else { 0 })
    $now = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
    $up = $up0 + $t * 15
    $span = [TimeSpan]::FromSeconds($up)
    $invariant = [System.Globalization.CultureInfo]::InvariantCulture
    $wgDns = 2214 + $t * 9
    $dot = 412 + $t * 2
    $doh = 96 + $t
    $redirLan = 1530 + $t * 4
    $redirWg = 87 + $t
    $values = [ordered]@{
        '@@EPOCH@@' = $now
        '@@UPTIME@@' = $up
        '@@BOOT@@' = $now - $up
        '@@BOOTDATE@@' = [DateTimeOffset]::FromUnixTimeSeconds($now - $up).ToString('ddd MMM d HH:mm:ss yyyy', $invariant)
        '@@UPTIMECMD@@' = '{0} days, {1,2}:{2:00}' -f $span.Days, $span.Hours, $span.Minutes
        '@@HIT@@' = $hit
        '@@MISS@@' = $miss
        '@@TOTAL@@' = $hit + $miss
        '@@SENT1@@' = [int]($miss * 0.71)
        '@@SENT2@@' = [int]($miss * 0.21)
        '@@SENT3@@' = $miss - [int]($miss * 0.71) - [int]($miss * 0.21)
        '@@INSERTED@@' = [int]($miss * 0.67)
        '@@EVICTED@@' = [int]($miss * 0.35)
        '@@EXPIRED@@' = [int]($hit * 0.004)
        '@@MSG@@' = [int]($miss * 0.21)
        '@@RRSET@@' = [int]($miss * 0.48)
        '@@WGDNS@@' = $wgDns
        '@@WGDNSB@@' = $wgDns * 71
        '@@DOT@@' = $dot
        '@@DOTB@@' = $dot * 60
        '@@DOH@@' = $doh
        '@@DOHB@@' = $doh * 60
        '@@REDIRLAN@@' = $redirLan
        '@@REDIRLANB@@' = $redirLan * 65
        '@@REDIRWG@@' = $redirWg
        '@@REDIRWGB@@' = $redirWg * 65
        '@@EVAL@@' = 98000 + $t * 310
        '@@HANDSHAKE@@' = 5 + ($t * 7) % 50
    }
    $text = $script:demoSamples[$Model]
    foreach ($k in $values.Keys) { $text = $text.Replace($k, [string]$values[$k]) }
    $text
}

$script:demoSamples = @{
    # OpenWrt 23.05: dnsmasq with a DoH proxy, nftables (fw4), WireGuard wg0
    openwrt = @'
===PLATFORM===
OS_KERNEL=Linux
OS_ARCH=aarch64
HOSTNAME=demo-router
EPOCH_NOW=@@EPOCH@@
DISTRIB_ID='OpenWrt'
DISTRIB_RELEASE='23.05.3'
DISTRIB_DESCRIPTION='OpenWrt 23.05.3 r23809-234f1a2efa'
===SYSINFO===
PROC_UPTIME=@@UPTIME@@.42 1032611.80
PROC_LOAD=0.08 0.05 0.01 1/142 23051
===DNS_PROCS===
DM_PIDS=1876
UB_PIDS=
AGH_PIDS=
===LISTENERS===
udp        0      0 127.0.0.1:53            0.0.0.0:*                           1876/dnsmasq
udp        0      0 192.168.1.1:53          0.0.0.0:*                           1876/dnsmasq
udp        0      0 10.0.0.1:53             0.0.0.0:*                           1876/dnsmasq
tcp        0      0 192.168.1.1:53          0.0.0.0:*               LISTEN      1876/dnsmasq
udp        0      0 127.0.0.1:5453          0.0.0.0:*                           2101/dnsproxy
===DNSMASQ_STATS===
Mon Dec 14 10:12:00 2026 daemon.info dnsmasq[1876]: time 1765707120
Mon Dec 14 10:12:00 2026 daemon.info dnsmasq[1876]: cache size 1000, 0/@@INSERTED@@ cache insertions re-used unexpired cache entries.
Mon Dec 14 10:12:00 2026 daemon.info dnsmasq[1876]: queries forwarded @@MISS@@, queries answered locally @@HIT@@
Mon Dec 14 10:12:00 2026 daemon.info dnsmasq[1876]: queries for authoritative zones 0
Mon Dec 14 10:12:00 2026 daemon.info dnsmasq[1876]: pool memory in use 15424, max 17920, allocated 24000
Mon Dec 14 10:12:00 2026 daemon.info dnsmasq[1876]: server 127.0.0.1#5453: queries sent @@SENT1@@, retried 12, failed 0
Mon Dec 14 10:12:00 2026 daemon.info dnsmasq[1876]: server 1.1.1.1#53: queries sent @@SENT2@@, retried 3, failed 1
Mon Dec 14 10:12:00 2026 daemon.info dnsmasq[1876]: server 9.9.9.9#53: queries sent @@SENT3@@, retried 1, failed 0
===DNSMASQ_CONF===
cache-size=1000
server=127.0.0.1#5453
server=1.1.1.1
server=9.9.9.9
no-resolv
bogus-priv
local-service
dns-forward-max=150
===NET_ADDR===
1: lo    inet 127.0.0.1/8 scope host lo
4: br-lan    inet 192.168.1.1/24 brd 192.168.1.255 scope global br-lan
9: wg0    inet 10.0.0.1/24 brd 10.0.0.255 scope global wg0
===WG_SHOW===
interface: wg0
  public key: oKw3S1mR6vZbq0E2n5yTqU8yKXJp4dLr7cH9sWfVg2A=
  private key: (hidden)
  listening port: 51820

peer: hU8f3Zq1LmN4pR7sT0vW2xY5zA8bC1dE4fG7hJ0kL3M=
  endpoint: 203.0.113.24:41822
  allowed ips: 10.0.0.2/32
  latest handshake: @@HANDSHAKE@@ seconds ago
  transfer: 18.42 MiB received, 211.07 MiB sent

peer: Pq9rS2tU5vW8xY1zA4bC7dE0fG3hJ6kL9mN2pQ5rS8t=
  endpoint: 198.51.100.7:51111
  allowed ips: 10.0.0.3/32
  latest handshake: 2 hours, 13 minutes ago
  transfer: 3.10 MiB received, 40.55 MiB sent

peer: Lm2nP5qR8sT1uV4wX7yZ0aB3cD6eF9gH2iJ5kL8mN1o=
  allowed ips: 10.0.0.4/32
===FW_NFT===
table inet fw4 { # handle 1
    chain input { # handle 1
        type filter hook input priority filter; policy drop;
        iifname "lo" accept comment "!fw4: Accept traffic from loopback" # handle 13
        iifname "wg0" udp dport 53 counter packets @@WGDNS@@ bytes @@WGDNSB@@ accept comment "!fw4: Allow-WG-DNS" # handle 120
        iifname "wg0" tcp dport 53 counter packets 37 bytes 2220 accept comment "!fw4: Allow-WG-DNS-TCP" # handle 121
        iifname "wg0" udp dport 51820 counter packets 88231 bytes 9912034 accept comment "!fw4: Allow-WireGuard" # handle 122
    }
    chain forward { # handle 2
        type filter hook forward priority filter; policy drop;
        iifname "br-lan" tcp dport 853 counter packets @@DOT@@ bytes @@DOTB@@ reject comment "!fw4: Block-DoT" # handle 130
        iifname { "br-lan", "wg0" } ip daddr { 1.1.1.1, 8.8.8.8, 9.9.9.9 } tcp dport 443 counter packets @@DOH@@ bytes @@DOHB@@ drop comment "!fw4: Block-DoH" # handle 131
        iifname "wg0" oifname "eth1" counter packets 1834402 bytes 2013311003 accept comment "!fw4: wg0-to-wan" # handle 132
    }
    chain dstnat { # handle 3
        type nat hook prerouting priority dstnat; policy accept;
        iifname "br-lan" udp dport 53 counter packets @@REDIRLAN@@ bytes @@REDIRLANB@@ redirect to :53 comment "!fw4: Intercept-DNS" # handle 140
        iifname "wg0" udp dport 53 counter packets @@REDIRWG@@ bytes @@REDIRWGB@@ redirect to :53 comment "!fw4: Intercept-WG-DNS" # handle 141
    }
}
===CONNTRACK_DNS===
ipv4     2 udp      17 25 src=192.168.1.23 dst=1.1.1.1 sport=51234 dport=53 src=192.168.1.1 dst=192.168.1.23 sport=53 dport=51234 mark=0 zone=0 use=2
ipv4     2 udp      17 29 src=192.168.1.40 dst=192.168.1.1 sport=60001 dport=53 src=192.168.1.1 dst=192.168.1.40 sport=53 dport=60001 mark=0 zone=0 use=2
ipv4     2 udp      17 18 src=10.0.0.2 dst=10.0.0.1 sport=40211 dport=53 src=10.0.0.1 dst=10.0.0.2 sport=53 dport=40211 mark=0 zone=0 use=2
ipv4     2 udp      17 12 src=10.0.0.2 dst=8.8.8.8 sport=40377 dport=53 src=10.0.0.1 dst=10.0.0.2 sport=53 dport=40377 mark=0 zone=0 use=2
===END===
'@

    # GL.iNet Flint 2 (firmware 4.6): AdGuard Home owns port 53 (stats show blocked queries),
    # iptables (fw3), WireGuard server wgserver
    glinet = @'
===PLATFORM===
OS_KERNEL=Linux
OS_ARCH=aarch64
HOSTNAME=GL-MT6000
EPOCH_NOW=@@EPOCH@@
DISTRIB_ID='OpenWrt'
DISTRIB_RELEASE='21.02-SNAPSHOT'
DISTRIB_DESCRIPTION='OpenWrt 21.02-SNAPSHOT r15812+1075-46b6ee7ffc'
GL_VERSION=4.6.4
===SYSINFO===
PROC_UPTIME=@@UPTIME@@.17 2069881.52
PROC_LOAD=0.31 0.24 0.19 2/171 18822
===DNS_PROCS===
DM_PIDS=4120
UB_PIDS=
AGH_PIDS=3307
===LISTENERS===
tcp        0      0 :::53                   :::*                    LISTEN      3307/AdGuardHome
udp        0      0 :::53                   :::*                                3307/AdGuardHome
===AGH_CONF===
  bind_host: 0.0.0.0
  bind_port: 3000
  port: 53
  cache_size: 4194304
    - https://dns.quad9.net/dns-query
    - tls://1.1.1.1
    - "[/lan/]127.0.0.1:2153"
===AGH_STATS===
{"num_dns_queries":@@TOTAL@@,"num_blocked_filtering":@@HIT@@,"num_replaced_safebrowsing":0,"num_replaced_safesearch":0,"num_replaced_parental":0,"avg_processing_time":0.0214}
===NET_ADDR===
1: lo    inet 127.0.0.1/8 scope host lo
6: br-lan    inet 192.168.8.1/24 brd 192.168.8.255 scope global br-lan
14: wgserver    inet 10.0.0.1/24 brd 10.0.0.255 scope global wgserver
===WG_SHOW===
interface: wgserver
  public key: Rk2Lq8vX1nB4mC7zD0aE3fG6hJ9kL2mN5pQ8rS1tU4w=
  private key: (hidden)
  listening port: 51820

peer: Vb5nM8qW1eR4tY7uI0oP3aS6dF9gH2jK5lZ8xC1vB4n=
  endpoint: 203.0.113.80:38211
  allowed ips: 10.0.0.2/32
  latest handshake: 1 minute, @@HANDSHAKE@@ seconds ago
  transfer: 96.31 MiB received, 1.21 GiB sent

peer: Qa7sD0fG3hJ6kL9zX2cV5bN8mQ1wE4rT7yU0iO3pA6s=
  endpoint: 198.51.100.41:51820
  allowed ips: 10.0.0.3/32
  latest handshake: 4 days, 2 hours ago
  transfer: 512.40 KiB received, 3.88 MiB sent
===FW_IPT_NAT===
Chain PREROUTING (policy ACCEPT 1890 packets, 133K bytes)
num   pkts bytes target     prot opt in     out     source               destination
1     214K   14M prerouting_rule  all  --  *      *       0.0.0.0/0            0.0.0.0/0            /* !fw3: Custom prerouting rule chain */
2     @@REDIRLAN@@ @@REDIRLANB@@ REDIRECT   udp  --  br-lan *       0.0.0.0/0            0.0.0.0/0            udp dpt:53 /* !fw3: dns_hijack */ redir ports 53
3     @@REDIRWG@@ @@REDIRWGB@@ DNAT       udp  --  wgserver *     0.0.0.0/0            0.0.0.0/0            udp dpt:53 /* !fw3: wgserver_dns */ to:10.0.0.1:53
===FW_IPT_FILTER===
Chain zone_wgserver_input (1 references)
num   pkts bytes target     prot opt in     out     source               destination
1     @@WGDNS@@ @@WGDNSB@@ ACCEPT     udp  --  *      *       0.0.0.0/0            0.0.0.0/0            udp dpt:53 /* !fw3: Allow-DNS-wgserver */
Chain forwarding_lan_rule (1 references)
num   pkts bytes target     prot opt in     out     source               destination
1     @@DOT@@ @@DOTB@@ REJECT     tcp  --  *      *       0.0.0.0/0            0.0.0.0/0            tcp dpt:853 /* !fw3: Block-DoT */ reject-with tcp-reset
===CONNTRACK_DNS===
ipv4     2 udp      17 27 src=192.168.8.142 dst=8.8.8.8 sport=50112 dport=53 src=192.168.8.1 dst=192.168.8.142 sport=53 dport=50112 mark=0 zone=0 use=2
ipv4     2 udp      17 21 src=10.0.0.2 dst=10.0.0.1 sport=33021 dport=53 src=10.0.0.1 dst=10.0.0.2 sport=53 dport=33021 mark=0 zone=0 use=2
===END===
'@

    # Asuswrt-Merlin 388 on an RT-AX86U Pro: dnsmasq on 53 forwards to Unbound (recursive, port
    # 53535), iptables with DNSFilter, WireGuard server wgs1 (ifconfig only)
    merlin = @'
===PLATFORM===
OS_KERNEL=Linux
OS_ARCH=aarch64
HOSTNAME=RT-AX86U_Pro-A1B0
EPOCH_NOW=@@EPOCH@@
NVRAM_PROD=RT-AX86U_PRO
NVRAM_MODEL=
NVRAM_FIRM=3.0.0.4
NVRAM_BUILD=388.8
NVRAM_EXT=4_merlin
NVRAM_DDWRT=
===SYSINFO===
PROC_UPTIME=@@UPTIME@@.88 4718820.10
PROC_LOAD=0.52 0.61 0.58 3/301 7720
===DNS_PROCS===
DM_PIDS=1702
UB_PIDS=2214
AGH_PIDS=
===LISTENERS===
udp        0      0 192.168.50.1:53         0.0.0.0:*                           1702/dnsmasq
tcp        0      0 192.168.50.1:53         0.0.0.0:*               LISTEN      1702/dnsmasq
===UNBOUND_STATS===
thread0.num.queries=@@TOTAL@@
total.num.queries=@@TOTAL@@
total.num.queries_ip_ratelimited=0
total.num.cachehits=@@HIT@@
total.num.cachemiss=@@MISS@@
total.num.expired=@@EXPIRED@@
total.requestlist.avg=0.41
total.recursion.time.avg=0.048211
msg.cache.count=@@MSG@@
rrset.cache.count=@@RRSET@@
infra.cache.count=211
key.cache.count=0
mem.cache.rrset=2214512
mem.cache.message=1094823
===UNBOUND_CONF===
  interface: 127.0.0.1@53535
  port: 53535
  do-ip6: no
  prefetch: yes
  qname-minimisation: yes
  msg-cache-size: 8m
  rrset-cache-size: 16m
===IFCONFIG===
br0       Link encap:Ethernet  HWaddr 04:42:1A:B2:C3:D4
          inet addr:192.168.50.1  Bcast:192.168.50.255  Mask:255.255.255.0
wgs1      Link encap:UNSPEC  HWaddr 00-00-00-00-00-00-00-00-00-00-00-00-00-00-00-00
          inet addr:10.6.0.1  P-t-P:10.6.0.1  Mask:255.255.255.0
===WG_SHOW===
interface: wgs1
  public key: Ms4dF7gH0jK3lZ6xC9vB2nM5qW8eR1tY4uI7oP0aS3d=
  private key: (hidden)
  listening port: 51820

peer: Xc8vB1nM4qW7eR0tY3uI6oP9aS2dF5gH8jK1lZ4xC7v=
  endpoint: 203.0.113.141:60417
  allowed ips: 10.6.0.2/32
  latest handshake: @@HANDSHAKE@@ seconds ago
  transfer: 41.77 MiB received, 602.31 MiB sent

peer: Jk1lZ4xC7vB0nM3qW6eR9tY2uI5oP8aS1dF4gH7jK0l=
  allowed ips: 10.6.0.3/32
===FW_IPT_NAT===
Chain PREROUTING (policy ACCEPT 1234 packets, 99K bytes)
num   pkts bytes target     prot opt in     out     source               destination
1     @@REDIRLAN@@ @@REDIRLANB@@ DNSFILTER  udp  --  br0    *       0.0.0.0/0            0.0.0.0/0            udp dpt:53
2     @@REDIRWG@@ @@REDIRWGB@@ DNAT       udp  --  wgs1   *       0.0.0.0/0            0.0.0.0/0            udp dpt:53 to:192.168.50.1:53
Chain DNSFILTER (1 references)
num   pkts bytes target     prot opt in     out     source               destination
1     @@REDIRLAN@@ @@REDIRLANB@@ DNAT       all  --  *      *       0.0.0.0/0            0.0.0.0/0            to:192.168.50.1:53
===FW_IPT_FILTER===
Chain INPUT (policy DROP 0 packets, 0 bytes)
num   pkts bytes target     prot opt in     out     source               destination
1     @@WGDNS@@ @@WGDNSB@@ ACCEPT     udp  --  wgs1   *       0.0.0.0/0            0.0.0.0/0            udp dpt:53
Chain FORWARD (policy DROP 0 packets, 0 bytes)
num   pkts bytes target     prot opt in     out     source               destination
1     @@DOT@@ @@DOTB@@ DROP       tcp  --  br0    *       0.0.0.0/0            0.0.0.0/0            tcp dpt:853
===CONNTRACK_DNS===
ipv4     2 udp      17 25 src=10.6.0.2 dst=1.1.1.1 sport=51234 dport=53 src=192.168.50.1 dst=10.6.0.2 sport=53 dport=51234 mark=0 use=2
ipv4     2 udp      17 22 src=192.168.50.31 dst=192.168.50.1 sport=40080 dport=53 src=192.168.50.1 dst=192.168.50.31 sport=53 dport=40080 mark=0 use=2
===END===
'@

    # FreshTomato 2024.3 on an RT-AC68U: an older dnsmasq ("retried or failed"), a cache that
    # evicts, iptables with "Intercept DNS port", WireGuard wg0
    tomato = @'
===PLATFORM===
OS_KERNEL=Linux
OS_ARCH=armv7l
HOSTNAME=FreshTomato
EPOCH_NOW=@@EPOCH@@
NVRAM_PROD=RT-AC68U
NVRAM_MODEL=
NVRAM_FIRM=
NVRAM_BUILD=
NVRAM_EXT=
NVRAM_DDWRT=
===SYSINFO===
PROC_UPTIME=@@UPTIME@@.03 9901207.40
PROC_LOAD=0.12 0.09 0.08 1/88 4410
===DNS_PROCS===
DM_PIDS=812
UB_PIDS=
AGH_PIDS=
===LISTENERS===
udp        0      0 0.0.0.0:53              0.0.0.0:*                           812/dnsmasq
tcp        0      0 0.0.0.0:53              0.0.0.0:*               LISTEN      812/dnsmasq
===DNSMASQ_STATS===
Dec 14 10:12:00 FreshTomato daemon.info dnsmasq[812]: time 1765707120
Dec 14 10:12:00 FreshTomato daemon.info dnsmasq[812]: cache size 4096, @@EVICTED@@/@@INSERTED@@ cache insertions re-used unexpired cache entries.
Dec 14 10:12:00 FreshTomato daemon.info dnsmasq[812]: queries forwarded @@MISS@@, queries answered locally @@HIT@@
Dec 14 10:12:00 FreshTomato daemon.info dnsmasq[812]: server 1.1.1.1#53: queries sent @@SENT1@@, retried or failed 14
Dec 14 10:12:00 FreshTomato daemon.info dnsmasq[812]: server 9.9.9.9#53: queries sent @@SENT2@@, retried or failed 3
Dec 14 10:12:00 FreshTomato daemon.info dnsmasq[812]: server 8.8.8.8#53: queries sent @@SENT3@@, retried or failed 0
===DNSMASQ_CONF===
interface=br0
cache-size=4096
server=1.1.1.1
server=9.9.9.9
server=8.8.8.8
min-port=4096
===NET_ADDR===
1: lo    inet 127.0.0.1/8 scope host lo
5: br0    inet 192.168.1.1/24 brd 192.168.1.255 scope global br0
12: wg0    inet 10.8.0.1/24 scope global wg0
===WG_SHOW===
interface: wg0
  public key: Fg6hJ9kL2zX5cV8bN1mQ4wE7rT0yU3iO6pA9sD2fG5h=
  private key: (hidden)
  listening port: 51820

peer: Hj3kL6zX9cV2bN5mQ8wE1rT4yU7iO0pA3sD6fG9hJ2k=
  endpoint: 198.51.100.200:49110
  allowed ips: 10.8.0.2/32
  latest handshake: 17 minutes, 3 seconds ago
  transfer: 2.04 MiB received, 19.66 MiB sent
===FW_IPT_NAT===
Chain PREROUTING (policy ACCEPT 0 packets, 0 bytes)
num   pkts bytes target     prot opt in     out     source               destination
1     @@REDIRLAN@@ @@REDIRLANB@@ DNAT       udp  --  br0    *       0.0.0.0/0           !192.168.1.1          udp dpt:53 to:192.168.1.1
2     @@REDIRWG@@ @@REDIRWGB@@ DNAT       tcp  --  br0    *       0.0.0.0/0           !192.168.1.1          tcp dpt:53 to:192.168.1.1
===FW_IPT_FILTER===
Chain INPUT (policy DROP 0 packets, 0 bytes)
num   pkts bytes target     prot opt in     out     source               destination
1     @@WGDNS@@ @@WGDNSB@@ ACCEPT     udp  --  wg0    *       0.0.0.0/0            0.0.0.0/0            udp dpt:53
===CONNTRACK_DNS===
ipv4     2 udp      17 29 src=192.168.1.77 dst=8.8.4.4 sport=37190 dport=53 src=192.168.1.1 dst=192.168.1.77 sport=53 dport=37190 use=1
===END===
'@

    # DD-WRT on a Netgear R7000: only "uptime" for the uptime and load, a small dnsmasq cache with
    # ISP resolvers, "Forced DNS Redirection", WireGuard on oet1 (named by wg show)
    ddwrt = @'
===PLATFORM===
OS_KERNEL=Linux
OS_ARCH=armv7l
HOSTNAME=DD-WRT
EPOCH_NOW=@@EPOCH@@
NVRAM_PROD=
NVRAM_MODEL=
NVRAM_FIRM=
NVRAM_BUILD=
NVRAM_EXT=
NVRAM_DDWRT=Netgear R7000
===SYSINFO===
UPTIME_CMD= 14:02:11 up @@UPTIMECMD@@,  load average: 0.41, 0.33, 0.30
===DNS_PROCS===
DM_PIDS=1288
UB_PIDS=
AGH_PIDS=
===LISTENERS===
udp        0      0 0.0.0.0:53              0.0.0.0:*                           1288/dnsmasq
tcp        0      0 0.0.0.0:53              0.0.0.0:*               LISTEN      1288/dnsmasq
===DNSMASQ_STATS===
Dec 14 10:12:00 DD-WRT daemon.info dnsmasq[1288]: time 1765707120
Dec 14 10:12:00 DD-WRT daemon.info dnsmasq[1288]: cache size 150, @@EVICTED@@/@@INSERTED@@ cache insertions re-used unexpired cache entries.
Dec 14 10:12:00 DD-WRT daemon.info dnsmasq[1288]: queries forwarded @@MISS@@, queries answered locally @@HIT@@
Dec 14 10:12:00 DD-WRT daemon.info dnsmasq[1288]: pool memory in use 2208, max 2880, allocated 4800
Dec 14 10:12:00 DD-WRT daemon.info dnsmasq[1288]: server 192.0.2.53#53: queries sent @@SENT1@@, retried 41, failed 6
Dec 14 10:12:00 DD-WRT daemon.info dnsmasq[1288]: server 198.51.100.53#53: queries sent @@SENT2@@, retried 9, failed 2
Dec 14 10:12:00 DD-WRT daemon.info dnsmasq[1288]: server 8.8.8.8#53: queries sent @@SENT3@@, retried 0, failed 0
===DNSMASQ_CONF===
interface=br0
resolv-file=/tmp/resolv.dnsmasq
cache-size=150
dhcp-authoritative
===NET_ADDR===
1: lo    inet 127.0.0.1/8 scope host lo
7: br0    inet 192.168.1.1/24 brd 192.168.1.255 scope global br0
19: oet1    inet 10.4.0.1/24 scope global oet1
===WG_SHOW===
interface: oet1
  public key: Tu9iO2pA5sD8fG1hJ4kL7zX0cV3bN6mQ9wE2rT5yU8i=
  private key: (hidden)
  listening port: 51820

peer: Op4aS7dF0gH3jK6lZ9xC2vB5nM8qW1eR4tY7uI0oP3a=
  endpoint: 203.0.113.9:51820
  allowed ips: 10.4.0.2/32
  latest handshake: 3 minutes, 41 seconds ago
  transfer: 7.25 MiB received, 88.10 MiB sent

peer: Er8tY1uI4oP7aS0dF3gH6jK9lZ2xC5vB8nM1qW4eR7t=
  allowed ips: 10.4.0.3/32
===FW_IPT_NAT===
Chain PREROUTING (policy ACCEPT 0 packets, 0 bytes)
num   pkts bytes target     prot opt in     out     source               destination
1     @@REDIRLAN@@ @@REDIRLANB@@ DNAT       udp  --  br0    *       0.0.0.0/0           !192.168.1.1          udp dpt:53 to:192.168.1.1:53
2     @@REDIRWG@@ @@REDIRWGB@@ DNAT       udp  --  oet1   *       0.0.0.0/0           !10.4.0.1             udp dpt:53 to:10.4.0.1:53
===FW_IPT_FILTER===
Chain INPUT (policy ACCEPT 0 packets, 0 bytes)
num   pkts bytes target     prot opt in     out     source               destination
1     @@WGDNS@@ @@WGDNSB@@ ACCEPT     udp  --  oet1   *       0.0.0.0/0            0.0.0.0/0            udp dpt:53
===CONNTRACK_DNS===
udp      17 22 src=192.168.1.120 dst=1.1.1.1 sport=41922 dport=53 src=192.168.1.1 dst=192.168.1.120 sport=53 dport=41922 use=1
udp      17 13 src=10.4.0.2 dst=10.4.0.1 sport=50311 dport=53 src=10.4.0.1 dst=10.4.0.2 sport=53 dport=50311 use=1
===END===
'@

    # UniFi Dream Machine Pro (UniFi OS 4): dnsmasq on every network, iptables with UBIOS chains and
    # an IPv6 rule (ip6tables without the opt column), WireGuard server wgsrv1
    unifi = @'
===PLATFORM===
OS_KERNEL=Linux
OS_ARCH=aarch64
HOSTNAME=UDM-Pro
EPOCH_NOW=@@EPOCH@@
PRETTY_NAME="Debian GNU/Linux 11 (bullseye)"
ID=debian
VERSION_ID="11"
UNIFI_OS=1
UBNT_MODEL=UDM-Pro
===SYSINFO===
PROC_UPTIME=@@UPTIME@@.61 9488112.08
PROC_LOAD=1.21 1.08 1.02 4/644 31907
===DNS_PROCS===
DM_PIDS=3021
UB_PIDS=
AGH_PIDS=
===LISTENERS===
udp        0      0 192.168.1.1:53          0.0.0.0:*                           3021/dnsmasq
udp        0      0 192.168.20.1:53         0.0.0.0:*                           3021/dnsmasq
udp        0      0 192.168.3.1:53          0.0.0.0:*                           3021/dnsmasq
tcp        0      0 192.168.1.1:53          0.0.0.0:*               LISTEN      3021/dnsmasq
===DNSMASQ_STATS===
2026-12-14T10:12:00+01:00 UDM-Pro dnsmasq[3021]: time 1765707120
2026-12-14T10:12:00+01:00 UDM-Pro dnsmasq[3021]: cache size 10000, 0/@@INSERTED@@ cache insertions re-used unexpired cache entries.
2026-12-14T10:12:00+01:00 UDM-Pro dnsmasq[3021]: queries forwarded @@MISS@@, queries answered locally @@HIT@@
2026-12-14T10:12:00+01:00 UDM-Pro dnsmasq[3021]: pool memory in use 98112, max 112640, allocated 131072
2026-12-14T10:12:00+01:00 UDM-Pro dnsmasq[3021]: server 1.1.1.1#53: queries sent @@SENT1@@, retried 22, failed 0
2026-12-14T10:12:00+01:00 UDM-Pro dnsmasq[3021]: server 1.0.0.1#53: queries sent @@SENT2@@, retried 4, failed 0
2026-12-14T10:12:00+01:00 UDM-Pro dnsmasq[3021]: server 208.67.222.222#53: queries sent @@SENT3@@, retried 0, failed 0
===DNSMASQ_CONF===
cache-size=10000
no-resolv
server=1.1.1.1
server=1.0.0.1
server=208.67.222.222
dns-forward-max=500
===NET_ADDR===
1: lo    inet 127.0.0.1/8 scope host lo
8: br0    inet 192.168.1.1/24 brd 192.168.1.255 scope global br0
21: br20    inet 192.168.20.1/24 brd 192.168.20.255 scope global br20
33: wgsrv1    inet 192.168.3.1/24 scope global wgsrv1
===WG_SHOW===
interface: wgsrv1
  public key: Ws5eR8tY1uI4oP7aS0dF3gH6jK9lZ2xC5vB8nM1qW4e=
  private key: (hidden)
  listening port: 51820

peer: Ty2uI5oP8aS1dF4gH7jK0lZ3xC6vB9nM2qW5eR8tY1u=
  endpoint: 203.0.113.77:63312
  allowed ips: 192.168.3.2/32
  latest handshake: @@HANDSHAKE@@ seconds ago
  transfer: 128.90 MiB received, 2.41 GiB sent

peer: Ui6oP9aS2dF5gH8jK1lZ4xC7vB0nM3qW6eR9tY2uI5o=
  endpoint: 198.51.100.150:52040
  allowed ips: 192.168.3.3/32
  latest handshake: 17 minutes, 3 seconds ago
  transfer: 4.02 MiB received, 31.75 MiB sent
===FW_IPT_NAT===
Chain PREROUTING (policy ACCEPT 0 packets, 0 bytes)
num   pkts bytes target     prot opt in     out     source               destination
1     612K   41M UBIOS_PREROUTING_JUMP  all  --  *      *       0.0.0.0/0            0.0.0.0/0
Chain UBIOS_PREROUTING_JUMP (1 references)
num   pkts bytes target     prot opt in     out     source               destination
1     @@REDIRLAN@@ @@REDIRLANB@@ DNAT       udp  --  br20   *       0.0.0.0/0           !192.168.20.1         udp dpt:53 /* IoT DNS redirect */ to:192.168.20.1:53
===FW_IPT_FILTER===
Chain UBIOS_WAN_LOCAL_USER (1 references)
num   pkts bytes target     prot opt in     out     source               destination
1     @@WGDNS@@ @@WGDNSB@@ ACCEPT     udp  --  wgsrv1 *       0.0.0.0/0            0.0.0.0/0            udp dpt:53 /* WireGuard DNS */
Chain UBIOS_FORWARD_USER_HOOK (1 references)
num   pkts bytes target     prot opt in     out     source               destination
1     @@DOT@@ @@DOTB@@ DROP       tcp  --  br20   *       0.0.0.0/0            0.0.0.0/0            tcp dpt:853 /* Block DoT (IoT) */
===FW_IP6T_FILTER===
Chain UBIOS_FORWARD_USER_HOOK (1 references)
num   pkts bytes target     prot in     out     source               destination
1       31  2480 DROP       tcp  br20   *       ::/0                 ::/0                 tcp dpt:853
===CONNTRACK_DNS===
ipv4     2 udp      17 28 src=192.168.20.14 dst=8.8.8.8 sport=58210 dport=53 src=192.168.20.1 dst=192.168.20.14 sport=53 dport=58210 mark=0 zone=0 use=2
ipv4     2 udp      17 25 src=192.168.1.60 dst=192.168.1.1 sport=44115 dport=53 src=192.168.1.1 dst=192.168.1.60 sport=53 dport=44115 mark=0 zone=0 use=2
ipv4     2 udp      17 19 src=192.168.3.2 dst=192.168.3.1 sport=39004 dport=53 src=192.168.3.1 dst=192.168.3.2 sport=53 dport=39004 mark=0 zone=0 use=2
===END===
'@

    # pfSense CE 2.7: Unbound forwarding over DNS over TLS, pf (rdr + filter), WireGuard tun_wg0,
    # FreeBSD uptime (kern.boottime) and pf states for the flows
    pfsense = @'
===PLATFORM===
OS_KERNEL=FreeBSD
OS_ARCH=amd64
HOSTNAME=pfSense.home.arpa
EPOCH_NOW=@@EPOCH@@
PFSENSE_VER=2.7.2-RELEASE
===SYSINFO===
BSD_BOOT={ sec = @@BOOT@@, usec = 412000 } @@BOOTDATE@@
BSD_LOAD={ 0.18 0.22 0.20 }
===DNS_PROCS===
DM_PIDS=
UB_PIDS=48211
AGH_PIDS=
===LISTENERS===
unbound  unbound    48211 3  udp4   *:53                  *:*
unbound  unbound    48211 4  tcp4   *:53                  *:*
unbound  unbound    48211 5  tcp4   127.0.0.1:953         *:*
===UNBOUND_STATS===
total.num.queries=@@TOTAL@@
total.num.cachehits=@@HIT@@
total.num.cachemiss=@@MISS@@
total.num.prefetch=3110
total.num.expired=@@EXPIRED@@
total.recursion.time.avg=0.031877
msg.cache.count=@@MSG@@
rrset.cache.count=@@RRSET@@
mem.cache.rrset=6402880
mem.cache.message=3170112
===UNBOUND_FORWARDS===
. IN forward: 1.1.1.1@853#cloudflare-dns.com 9.9.9.9@853#dns.quad9.net
===UNBOUND_CONF===
  interface: 0.0.0.0
  port: 53
  forward-tls-upstream: yes
  prefetch: yes
  msg-cache-size: 50m
===IFCONFIG===
igb1: flags=8863<UP,BROADCAST,RUNNING,SIMPLEX,MULTICAST> metric 0 mtu 1500
        inet 192.168.1.1 netmask 0xffffff00 broadcast 192.168.1.255
tun_wg0: flags=80c1<UP,RUNNING,NOARP,MULTICAST> metric 0 mtu 1420
        inet 10.20.0.1 netmask 0xffffff00
===WG_SHOW===
interface: tun_wg0
  public key: Pa3sD6fG9hJ2kL5zX8cV1bN4mQ7wE0rT3yU6iO9pA2s=
  private key: (hidden)
  listening port: 51820

peer: Df7gH0jK3lZ6xC9vB2nM5qW8eR1tY4uI7oP0aS3dF6g=
  endpoint: 203.0.113.55:40991
  allowed ips: 10.20.0.2/32
  latest handshake: @@HANDSHAKE@@ seconds ago
  transfer: 233.18 MiB received, 4.87 GiB sent
===FW_PF_NAT===
@3 rdr on igb1 inet proto udp from 192.168.1.0/24 to ! 192.168.1.1 port = domain -> 192.168.1.1 port 53
  [ Evaluations: @@EVAL@@ Packets: @@REDIRLAN@@ Bytes: @@REDIRLANB@@ States: 0 ]
@4 rdr on tun_wg0 inet proto udp from 10.20.0.0/24 to ! 10.20.0.1 port = domain -> 10.20.0.1 port 53
  [ Evaluations: 4211 Packets: @@REDIRWG@@ Bytes: @@REDIRWGB@@ States: 0 ]
===FW_PF_FILTER===
@54(1000000103) block drop in quick on igb1 inet proto tcp from any to any port = 853 label "USER_RULE: Block DoT"
  [ Evaluations: @@EVAL@@ Packets: @@DOT@@ Bytes: @@DOTB@@ States: 0 ]
@61(1700000001) pass in quick on tun_wg0 inet proto udp from 10.20.0.0/24 to (self) port = domain keep state label "USER_RULE: WireGuard DNS"
  [ Evaluations: 5120 Packets: @@WGDNS@@ Bytes: @@WGDNSB@@ States: 2 ]
@70(1700000010) block drop in quick on igb1 inet proto tcp from any to <DoH_Servers> port = https label "USER_RULE: Block DoH"
  [ Evaluations: @@EVAL@@ Packets: @@DOH@@ Bytes: @@DOHB@@ States: 0 ]
===PF_STATES===
all udp 192.168.1.1:53 <- 192.168.1.50:41000       MULTIPLE:SINGLE
all udp 192.168.1.1:53 (8.8.8.8:53) <- 192.168.1.77:52611       MULTIPLE:SINGLE
all udp 10.20.0.1:53 <- 10.20.0.2:61204       MULTIPLE:SINGLE
===END===
'@

    # OPNsense 24.7: Unbound without access to unbound-control (no statistics: the dashboard says
    # how to enable it), pf, WireGuard wg0
    opnsense = @'
===PLATFORM===
OS_KERNEL=FreeBSD
OS_ARCH=amd64
HOSTNAME=OPNsense.localdomain
EPOCH_NOW=@@EPOCH@@
OPNSENSE_VER=OPNsense 24.7.9_1
===SYSINFO===
BSD_BOOT={ sec = @@BOOT@@, usec = 90311 } @@BOOTDATE@@
BSD_LOAD={ 0.09 0.11 0.10 }
===DNS_PROCS===
DM_PIDS=
UB_PIDS=7001
AGH_PIDS=
===LISTENERS===
unbound  unbound    7001  4  udp4   *:53                  *:*
unbound  unbound    7001  5  tcp4   *:53                  *:*
===UNBOUND_STATS===
error: Error setting up SSL_CTX client key and cert
===UNBOUND_CONF===
  interface: 0.0.0.0
  port: 53
  prefetch: yes
  hide-identity: yes
===IFCONFIG===
igb0: flags=8863<UP,BROADCAST,RUNNING,SIMPLEX,MULTICAST> metric 0 mtu 1500
        inet 10.1.1.1 netmask 0xffffff00 broadcast 10.1.1.255
wg0: flags=80c1<UP,RUNNING,NOARP,MULTICAST> metric 0 mtu 1420
        inet 10.30.0.1 netmask 0xffffff00
===WG_SHOW===
interface: wg0
  public key: Gh4jK7lZ0xC3vB6nM9qW2eR5tY8uI1oP4aS7dF0gH3j=
  private key: (hidden)
  listening port: 51820

peer: Kl8zX1cV4bN7mQ0wE3rT6yU9iO2pA5sD8fG1hJ4kL7z=
  endpoint: 198.51.100.12:51820
  allowed ips: 10.30.0.2/32
  latest handshake: 4 minutes, 12 seconds ago
  transfer: 61.02 MiB received, 712.44 MiB sent
===FW_PF_NAT===
@0 rdr on wg0 inet proto udp from 10.30.0.0/24 to ! 10.30.0.1 port = domain -> 10.30.0.1 port 53
  [ Evaluations: 2211 Packets: @@REDIRWG@@ Bytes: @@REDIRWGB@@ States: 0 ]
===FW_PF_FILTER===
@31(1000003111) block drop in log quick on igb0 inet proto tcp from any to any port = 853 label "02f4bab031b57d1e30553ce08e0ec131"
  [ Evaluations: @@EVAL@@ Packets: @@DOT@@ Bytes: @@DOTB@@ States: 0 ]
===PF_STATES===
all udp 10.30.0.1:53 <- 10.30.0.2:55120       MULTIPLE:SINGLE
all udp 10.1.1.1:53 <- 10.1.1.42:60311       MULTIPLE:SINGLE
===END===
'@
}
#endregion

#region Parsing the snapshot (plain PowerShell, no controls)
function Format-ByteCount([int64]$Bytes) {
    if ($Bytes -ge 1GB) { return '{0:N1}G' -f ($Bytes / 1GB) }
    if ($Bytes -ge 1MB) { return '{0:N1}M' -f ($Bytes / 1MB) }
    if ($Bytes -ge 1KB) { return '{0:N1}K' -f ($Bytes / 1KB) }
    [string]$Bytes
}

function ConvertTo-Int64($Value) {
    if ($null -eq $Value) { return [int64]0 }
    $d = 0.0
    $styles = [System.Globalization.NumberStyles]::Any
    $culture = [System.Globalization.CultureInfo]::InvariantCulture
    if ([double]::TryParse([string]$Value, $styles, $culture, [ref]$d)) { return [int64][Math]::Round($d) }
    [int64]0
}

# iptables shortens counters: 12K, 3M, ...
function ConvertFrom-IptablesCount([string]$Text) {
    if ($Text -match '^\s*([0-9]+(?:\.[0-9]+)?)([KMGT]?)\s*$') {
        $factor = @{ '' = 1; 'K' = 1e3; 'M' = 1e6; 'G' = 1e9; 'T' = 1e12 }[$matches[2].ToUpperInvariant()]
        return [int64]([double]$matches[1] * $factor)
    }
    [int64]0
}

function ConvertTo-PrefixLength([string]$Mask) {
    $value = [uint32]0
    if ($Mask -match '^0x([0-9a-fA-F]{8})$') {
        $value = [Convert]::ToUInt32($matches[1], 16)
    } elseif ($Mask -match '^(\d+)\.(\d+)\.(\d+)\.(\d+)$') {
        $value = ([uint32]$matches[1] -shl 24) -bor ([uint32]$matches[2] -shl 16) -bor ([uint32]$matches[3] -shl 8) -bor [uint32]$matches[4]
    } else {
        return '24'
    }
    $bits = 0
    for ($i = 31; $i -ge 0; $i--) {
        if ($value -band ([uint32]1 -shl $i)) { $bits++ } else { break }
    }
    [string]$bits
}

function Format-Duration([double]$Seconds) {
    if ($Seconds -lt 0) { return 'N/A' }
    $ts = [TimeSpan]::FromSeconds($Seconds)
    '{0}d {1}h {2}m' -f [int][Math]::Floor($ts.TotalDays), $ts.Hours, $ts.Minutes
}

function Get-UpstreamRole([string]$Server) {
    switch -Wildcard ($Server) {
        '127.0.0.1#5453*' { return 'Encrypted proxy (dnsproxy)' }
        '127.0.0.1#3053*' { return 'AdGuard Home (local proxy)' }
        '127.0.0.1#5353*' { return 'Local Unbound / DoT proxy' }
        '127.0.0.1#5335*' { return 'Local Unbound / DoT proxy' }
        '127.0.0.1#*' { return 'Local loopback resolver' }
        '::1#*' { return 'Local IPv6 loopback' }
        '114.114.114.114*' { return 'Router firmware probe (CN DNS)' }
        '8.8.8.8*' { return 'Google DNS / router probe' }
        '8.8.4.4*' { return 'Google DNS / router probe' }
        '1.1.1.1*' { return 'Cloudflare DNS' }
        '1.0.0.1*' { return 'Cloudflare DNS' }
        '9.9.9.9*' { return 'Quad9 DNS' }
        '208.67.222.*' { return 'OpenDNS' }
        '208.67.220.*' { return 'OpenDNS' }
    }
    'Upstream resolver'
}

# KEY=value lines (quotes around the value are removed) as a hashtable
function ConvertFrom-KeyValueLine([string[]]$Lines) {
    $map = @{}
    foreach ($line in $Lines) {
        $i = $line.IndexOf('=')
        if ($i -le 0) { continue }
        $value = $line.Substring($i + 1).Trim()
        if ($value -match '^"(.*)"$' -or $value -match "^'(.*)'$") { $value = $matches[1] }
        $map[$line.Substring(0, $i).Trim()] = $value
    }
    $map
}

function New-FirewallRule($Table, $Chain, $Num, [int64]$Packets, $Bytes, $Target, $Proto, $InIf, $OutIf, $Source, $Dest, $Details) {
    [pscustomobject]@{
        Table = $Table; Chain = $Chain; Num = [string]$Num; Packets = $Packets; Bytes = $Bytes; Target = $Target
        Proto = $Proto; InIf = $InIf; OutIf = $OutIf; Source = $Source; Dest = $Dest; Details = $Details
        Row = $null    # its DataGrid row, created when the rule is shown
    }
}

# iptables -L -n -v --line-numbers
function ConvertFrom-IptablesRule([string[]]$Lines, [string]$Table, [bool]$HasOptColumn) {
    $chain = ''
    foreach ($line in $Lines) {
        if ($line -match '^Chain\s+(\S+)') { $chain = $matches[1]; continue }
        if ($line -match '^\s*num\s+pkts') { $HasOptColumn = $line -match '\bopt\b'; continue }
        $pattern = if ($HasOptColumn) { '^\s*(\d+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+\S+\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s*(.*)$' }
        else { '^\s*(\d+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s*(.*)$' }
        if ($line -match $pattern) {
            New-FirewallRule $Table $chain $matches[1] (ConvertFrom-IptablesCount $matches[2]) $matches[3] $matches[4] $matches[5] $matches[6] $matches[7] $matches[8] $matches[9] $matches[10].Trim()
        }
    }
}

# nft -a list ruleset
function ConvertFrom-NftablesRule([string[]]$Lines) {
    $table = ''
    $chain = ''
    $inChain = $false
    $depth = 0
    $num = 0
    foreach ($raw in $Lines) {
        $line = $raw.Trim()
        if (-not $line) { continue }
        $noComment = $line -replace 'comment\s+"[^"]*"', ''
        $delta = ([regex]::Matches($noComment, '\{')).Count - ([regex]::Matches($noComment, '\}')).Count

        if ($depth -eq 0 -and $line -match '^table\s+(\S+)\s+(\S+)\s*\{') {
            $table = 'nft {0}:{1}' -f $matches[1], $matches[2]
            $depth += $delta
            continue
        }
        if ($depth -eq 1 -and $line -match '^chain\s+(\S+)\s*\{') {
            $chain = $matches[1]
            $num = 0
            $depth += $delta
            $inChain = $depth -eq 2
            continue
        }
        if ($inChain -and $depth -eq 2 -and $line -ne '}' -and $line -notmatch '^type\s+\S+\s+hook\s+') {
            $num++
            $packets = [int64]0
            $bytes = [int64]0
            if ($line -match '\bcounter\s+packets\s+(\d+)\s+bytes\s+(\d+)') {
                $packets = [int64]$matches[1]
                $bytes = [int64]$matches[2]
            }
            $inIf = '*'
            if ($line -match '\biifname\s+"([^"]+)"' -or $line -match '\biifname\s+(\{[^}]+\}|\S+)' -or
                $line -match '\biif\s+"([^"]+)"' -or $line -match '\biif\s+(\{[^}]+\}|\S+)') { $inIf = $matches[1] }
            $outIf = '*'
            if ($line -match '\boifname\s+"([^"]+)"' -or $line -match '\boifname\s+(\{[^}]+\}|\S+)' -or
                $line -match '\boif\s+"([^"]+)"' -or $line -match '\boif\s+(\{[^}]+\}|\S+)') { $outIf = $matches[1] }
            $proto = 'all'
            if ($line -match '\bmeta\s+l4proto\s+(\{[^}]+\}|\S+)' -or $line -match '\b(udp|tcp)\s+(?:dport|sport)\b' -or
                $line -match '\b(icmpv6|icmp)\b') { $proto = $matches[1] }
            $targetText = $noComment -replace '\bprefix\s+"[^"]*"', ''
            $target = 'RULE'
            if ($targetText -match '\b(jump|goto)\s+(\S+)') {
                $target = $matches[1].ToUpperInvariant() + ':' + $matches[2]
            } elseif ($targetText -match '\b(redirect|dnat|snat|masquerade|tproxy|accept|drop|reject|return)\b') {
                $target = $matches[1].ToUpperInvariant()
            }
            $source = '*'
            if ($line -match '\bip6?\s+saddr\s+(!=\s*)?(\{[^}]+\}|\S+)') { $source = ($matches[1] + $matches[2]).Trim() }
            $dest = '*'
            if ($line -match '\bip6?\s+daddr\s+(!=\s*)?(\{[^}]+\}|\S+)') { $dest = ($matches[1] + $matches[2]).Trim() }
            $details = ($line -replace '\bcounter\s+packets\s+\d+\s+bytes\s+\d+\s*', '') -replace '\s*#\s*handle\s+\d+\s*$', ''
            New-FirewallRule $table $chain $num $packets (Format-ByteCount $bytes) $target $proto $inIf $outIf $source $dest $details.Trim()
        }
        $depth += $delta
        if ($depth -lt 2) { $inChain = $false }
        if ($depth -lt 1) { $depth = 0 }
    }
}

# pfctl -vvsr / -vvsn (pfSense, OPNsense)
function ConvertFrom-PfRule([string[]]$Lines, [string]$Table) {
    $pending = [System.Collections.Generic.List[object]]::new()
    $current = $null
    foreach ($raw in $Lines) {
        $line = $raw.Trim()
        if ($line -match '^@(\d+)(?:\(\d+\))?\s+(.+)$') {
            $current = [pscustomobject]@{ Num = $matches[1]; Text = $matches[2].Trim(); Packets = [int64]0; Bytes = [int64]0 }
            $pending.Add($current)
        } elseif ($current -and $line -match 'Packets:\s+(\d+)\s+Bytes:\s+(\d+)') {
            $current.Packets = [int64]$matches[1]
            $current.Bytes = [int64]$matches[2]
        }
    }
    foreach ($item in $pending) {
        $text = $item.Text
        $target = 'RULE'
        if ($text -match '^(block\s+(?:drop|return)|block|pass|match|no\s+rdr|no\s+nat|rdr|nat|binat|scrub|anchor)\b') { $target = $matches[1].ToUpperInvariant() }
        $inIf = '*'
        $outIf = '*'
        if ($text -match '\b(in|out)\b.*?\bon\s+(\{[^}]+\}|\S+)') {
            if ($matches[1] -eq 'in') { $inIf = $matches[2] } else { $outIf = $matches[2] }
        } elseif ($text -match '\bon\s+(\{[^}]+\}|\S+)') {
            $inIf = $matches[1]
        }
        $proto = if ($text -match '\bproto\s+(\{[^}]+\}|\S+)') { $matches[1] } else { 'all' }
        $source = '*'
        $dest = '*'
        if ($text -match '\bfrom\s+(!?\s*(?:\{[^}]+\}|\S+))\s+to\s+(!?\s*(?:\{[^}]+\}|\S+))') {
            $source = $matches[1].Trim()
            $dest = $matches[2].Trim()
        }
        $chain = if ($text -match 'label\s+"([^"]+)"') { $matches[1] } elseif ($Table -eq 'PF NAT') { 'nat / rdr' } else { 'pf rules' }
        New-FirewallRule $Table $chain $item.Num $item.Packets (Format-ByteCount $item.Bytes) $target $proto $inIf $outIf $source $dest $text
    }
}

# One dnsmasq statistics dump (written to the log on SIGUSR1)
function ConvertFrom-DnsmasqStat([string[]]$Lines, [int]$Start, [int]$End) {
    $stat = [pscustomobject]@{
        CacheSize = [int64]0; Evictions = [int64]0; Insertions = [int64]0; Forwarded = [int64]0; CachedHits = [int64]0
        TotalHits = [int64]0; PoolMemory = 'n/a'; Upstreams = [System.Collections.Generic.List[object]]::new()
    }
    for ($i = $Start; $i -le $End; $i++) {
        $line = $Lines[$i]
        if ($line -match 'cache size\s+(\d+),\s+(\d+)/(\d+)') {
            $stat.CacheSize = [int64]$matches[1]
            $stat.Evictions = [int64]$matches[2]
            $stat.Insertions = [int64]$matches[3]
        } elseif ($line -match 'queries forwarded\s+(\d+),\s+queries answered locally\s+(\d+)') {
            $stat.Forwarded = [int64]$matches[1]
            $stat.CachedHits = [int64]$matches[2]
        } elseif ($line -match 'pool memory in use\s+(\d+),\s+max\s+(\d+)') {
            $stat.PoolMemory = '{0} / {1} bytes' -f $matches[1], $matches[2]
        } elseif ($line -match 'server\s+(\S+?):\s+queries sent\s+(\d+),\s+retried\s+(\d+),\s+failed\s+(\d+)') {
            $stat.Upstreams.Add((New-Upstream $matches[1] $matches[2] $matches[3] $matches[4] '0.0%' (Get-UpstreamRole $matches[1])))
        } elseif ($line -match 'server\s+(\S+?):\s+queries sent\s+(\d+),\s+retried or failed\s+(\d+)') {
            $stat.Upstreams.Add((New-Upstream $matches[1] $matches[2] $matches[3] 0 '0.0%' (Get-UpstreamRole $matches[1])))
        }
    }
    $stat.TotalHits = $stat.CachedHits + $stat.Forwarded
    $stat
}

function New-Upstream($Server, $Sent, $Retried, $Failed, $Share, $Role) {
    [pscustomobject]@{ Server = $Server; Sent = [int64]$Sent; Retried = [int64]$Retried; Failed = [int64]$Failed; Share = $Share; Role = $Role }
}

# Turns the probe output into one object with everything the dashboard shows.
function ConvertFrom-RouterSnapshot([string]$RawOutput) {
    $sections = @{}
    $current = $null
    foreach ($line in ($RawOutput -split '\r?\n')) {
        if ($line -match '^===([A-Z0-9_]+)===$') {
            $current = [System.Collections.Generic.List[string]]::new()
            $sections[$matches[1]] = $current
            continue
        }
        if ($null -ne $current -and $line.Trim()) { $current.Add($line) }
    }
    $section = { param ($Name) if ($sections.ContainsKey($Name)) { , $sections[$Name].ToArray() } else { , [string[]]@() } }

    # --- 1. platform and system
    $plat = ConvertFrom-KeyValueLine (& $section 'PLATFORM')
    $sys = ConvertFrom-KeyValueLine (& $section 'SYSINFO')
    $procs = ConvertFrom-KeyValueLine (& $section 'DNS_PROCS')
    $hostname = if ($plat['HOSTNAME']) { $plat['HOSTNAME'] } else { 'Router' }
    $platform = if ($plat['OS_KERNEL']) { $plat['OS_KERNEL'] } else { 'Linux' }
    if ($plat['GL_VERSION'] -or $plat['DISTRIB_DESCRIPTION'] -like '*GL*') {
        $platform = 'GL.iNet ({0})' -f $(if ($plat['GL_VERSION']) { $plat['GL_VERSION'] } else { $plat['DISTRIB_RELEASE'] })
    } elseif ($plat['DISTRIB_ID']) {
        $platform = ('{0} {1}' -f $plat['DISTRIB_ID'], $plat['DISTRIB_RELEASE']).Trim()
    } elseif ($plat['OPNSENSE_VER']) {
        $platform = $plat['OPNSENSE_VER']
    } elseif ($plat['PFSENSE_VER']) {
        $platform = 'pfSense ' + $plat['PFSENSE_VER']
    } elseif ($plat['NVRAM_EXT'] -match 'merlin|gnuton') {
        $platform = 'Asuswrt-Merlin {0} ({1})' -f $plat['NVRAM_BUILD'], $plat['NVRAM_PROD']
    } elseif ($plat['NVRAM_DDWRT']) {
        $platform = 'DD-WRT ({0})' -f $plat['NVRAM_DDWRT']
    } elseif ($plat['NVRAM_PROD']) {
        $platform = 'ASUS / Tomato ({0})' -f $plat['NVRAM_PROD']
    } elseif ($plat['UNIFI_OS']) {
        $platform = ('UniFi OS ' + $plat['UBNT_MODEL']).Trim()
    } elseif ($plat['PRETTY_NAME']) {
        $platform = $plat['PRETTY_NAME']
    }

    $uptime = 'N/A'
    if ($sys['PROC_UPTIME'] -match '^([0-9]+(?:\.[0-9]+)?)') {
        $uptime = Format-Duration ([double]$matches[1])
    } elseif ($sys['BSD_BOOT'] -match '\bsec\s*=\s*(\d+)' -and ($boot = [double]$matches[1]) -and $plat['EPOCH_NOW'] -match '^\d+$') {
        # (the original read $matches after the second -match, so BSD uptime was always N/A)
        $uptime = Format-Duration ([double]$plat['EPOCH_NOW'] - $boot)
    } elseif ($sys['UPTIME_CMD'] -match '\bup\s+(.+?),\s+(?:\d+\s+user|load average)') {
        $uptime = $matches[1].Trim()
    }
    $load = 'N/A'
    if ($sys['PROC_LOAD'] -match '^(\S+\s+\S+\s+\S+)') {
        $load = $matches[1]
    } elseif ($sys['BSD_LOAD'] -match '([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)') {
        $load = '{0} {1} {2}' -f $matches[1], $matches[2], $matches[3]
    } elseif ($sys['UPTIME_CMD'] -match 'load averages?:\s*(.+)$') {
        $load = $matches[1].Trim()
    }

    # --- 2. listeners and the DNS engine (dnsmasq, Unbound or AdGuard Home)
    $listeners = @(foreach ($l in (& $section 'LISTENERS')) { $l.Trim() })
    $port53Owner = ''
    foreach ($l in $listeners) {
        if ($l -notmatch ':53\b') { continue }
        if ($l -match '(?i)AdGuardHome') { $port53Owner = 'AdGuardHome' }
        elseif ($l -match '(?i)\bunbound\b' -and -not $port53Owner) { $port53Owner = 'Unbound' }
        elseif ($l -match '(?i)\bdnsmasq\b' -and -not $port53Owner) { $port53Owner = 'dnsmasq' }
    }
    $hasDnsmasq = [bool]$procs['DM_PIDS']
    $hasUnbound = [bool]$procs['UB_PIDS']
    $hasAdGuard = [bool]$procs['AGH_PIDS']
    $unboundLines = & $section 'UNBOUND_STATS'
    $hasUnboundStats = ($unboundLines -join ' ') -match 'total\.num\.queries='

    # dnsmasq: the last statistics dump; if that one is empty (a DHCP-only instance that dumped
    # right after), an earlier dump of the same signal that has data
    $dm = & $section 'DNSMASQ_STATS'
    $starts = @(for ($i = 0; $i -lt $dm.Count; $i++) { if ($dm[$i] -match 'cache size\s+\d+') { $i } })
    $stat = ConvertFrom-DnsmasqStat @() 0 -1
    if ($starts.Count) {
        $last = $starts.Count - 1
        $stat = ConvertFrom-DnsmasqStat $dm $starts[$last] ($dm.Count - 1)
        if ($stat.TotalHits -eq 0 -and $stat.Upstreams.Count -eq 0) {
            for ($k = $last - 1; $k -ge 0; $k--) {
                if (($starts[$last] - $starts[$k]) -gt 45) { break }
                $candidate = ConvertFrom-DnsmasqStat $dm $starts[$k] ($starts[$k + 1] - 1)
                if ($candidate.TotalHits -gt 0 -or $candidate.Upstreams.Count -gt 0) { $stat = $candidate; break }
            }
        }
    }
    $d = [pscustomobject]@{
        Hostname = $hostname; Platform = $platform; Uptime = $uptime; Load = $load
        DnsEngine = 'dnsmasq'; Notice = ''; DnsPid = $(if ($hasDnsmasq) { $procs['DM_PIDS'] } else { 'N/A' })
        CacheSize = $stat.CacheSize; Evictions = $stat.Evictions; Insertions = $stat.Insertions
        CachedHits = $stat.CachedHits; Forwarded = $stat.Forwarded; TotalHits = $stat.TotalHits; PoolMemory = $stat.PoolMemory
        Upstreams = $stat.Upstreams; Listeners = $listeners
        DnsConfig = @(foreach ($c in (& $section 'DNSMASQ_CONF')) { $c.Trim() })
        HitRatio = 0.0; ForwardRatio = 0.0; FirewallEngine = 'None'
        WgInterfaces = @(); WgPeers = @(); WgRules = @(); WgDnsPackets = [int64]0; WgDnsBound = $false; WgFlows = 0
        BlockedPackets = [int64]0; RedirectedPackets = [int64]0; DnsRules = @(); Flows = @(); Raw = $RawOutput
    }

    if ($port53Owner -eq 'AdGuardHome' -or ($hasAdGuard -and -not $hasDnsmasq -and -not $hasUnbound)) {
        $d.DnsEngine = 'AdGuard Home'
        $d.DnsPid = if ($hasAdGuard) { $procs['AGH_PIDS'] } else { 'N/A' }
        $d.DnsConfig = @(foreach ($c in (& $section 'AGH_CONF')) { $c.Trim() })
        $d.Upstreams = @(foreach ($c in $d.DnsConfig) {
                if ($c -match '^-\s+(.+)$') {
                    $server = $matches[1].Trim() -replace '^[''"]+|[''"]+$', ''
                    $role = switch -Regex ($server) {
                        '^https://' { 'DoH' } '^tls://' { 'DoT' } '^quic://' { 'DoQ' }
                        '^sdns://' { 'DNS stamp' } '^\[/' { 'Per-domain' } default { 'Plain DNS' }
                    }
                    New-Upstream $server 0 0 0 '-' $role
                }
            })
        $json = ((& $section 'AGH_STATS') -join '').Trim()
        $stats = $null
        if ($json.StartsWith('{')) { try { $stats = $json | ConvertFrom-Json } catch { $stats = $null } }
        if ($stats -and $null -ne $stats.num_dns_queries) {
            $total = ConvertTo-Int64 $stats.num_dns_queries
            $blocked = (ConvertTo-Int64 $stats.num_blocked_filtering) + (ConvertTo-Int64 $stats.num_replaced_safebrowsing) +
                (ConvertTo-Int64 $stats.num_replaced_parental) + (ConvertTo-Int64 $stats.num_replaced_safesearch)
            if ($stats.PSObject.Properties['num_cache_hits']) {
                $d.CachedHits = ConvertTo-Int64 $stats.num_cache_hits
            } else {
                $d.CachedHits = $blocked
                $d.Notice = 'AdGuardBlockMode'
            }
            $d.TotalHits = $total
            $d.Forwarded = [Math]::Max([int64]0, $total - $d.CachedHits)
            $d.Insertions = $blocked
            $d.Evictions = 0
            $d.PoolMemory = if ($null -ne $stats.avg_processing_time) { '{0:N2} ms avg' -f ([double]$stats.avg_processing_time * 1000) } else { 'AGH /control/stats' }
        } else {
            $d.CachedHits = 0; $d.Forwarded = 0; $d.TotalHits = 0; $d.Insertions = 0; $d.Evictions = 0
            $d.PoolMemory = 'Auth required (web UI)'
            $d.Notice = 'AdGuardLocked'
        }
    } elseif ($port53Owner -eq 'Unbound' -or ($hasUnbound -and ($hasUnboundStats -or ($stat.TotalHits -eq 0 -and -not $hasDnsmasq)))) {
        $d.DnsEngine = 'Unbound'
        $d.DnsPid = if ($hasUnbound) { $procs['UB_PIDS'] } else { 'N/A' }
        $d.DnsConfig = @(foreach ($c in (& $section 'UNBOUND_CONF')) { $c.Trim() })
        $d.Upstreams = @()
        if ($hasUnboundStats) {
            $u = ConvertFrom-KeyValueLine $unboundLines
            $value = { param ($Key) ConvertTo-Int64 $u[$Key] }
            $miss = & $value 'total.num.cachemiss'
            $d.CachedHits = & $value 'total.num.cachehits'
            $d.Forwarded = $miss
            $d.TotalHits = $d.CachedHits + $miss
            $d.CacheSize = (& $value 'msg.cache.count') + (& $value 'rrset.cache.count')
            $d.Insertions = & $value 'msg.cache.count'
            $d.Evictions = & $value 'total.num.expired'
            $d.PoolMemory = '{0} msg + {1} RRset' -f (Format-ByteCount (& $value 'mem.cache.message')), (Format-ByteCount (& $value 'mem.cache.rrset'))
            $d.Upstreams = @(foreach ($f in (& $section 'UNBOUND_FORWARDS')) {
                    if ($f -match '^\S+\s+IN\s+forward:\s*(.+)$') {
                        foreach ($t in ($matches[1].Trim() -split '\s+')) { New-Upstream $t $miss 0 0 '-' (Get-UpstreamRole $t) }
                    }
                })
            if (-not $d.Upstreams) { $d.Upstreams = @(New-Upstream 'Recursive root hints' $miss 0 0 '100.0%' 'Unbound iterative resolver') }
        } else {
            $d.CachedHits = 0; $d.Forwarded = 0; $d.TotalHits = 0
            $d.PoolMemory = 'no unbound-control'
            $d.Notice = 'UnboundNoControl'
        }
    }
    if ($d.TotalHits -gt 0) {
        $d.HitRatio = [Math]::Round($d.CachedHits / [double]$d.TotalHits * 100, 2)
        $d.ForwardRatio = [Math]::Round($d.Forwarded / [double]$d.TotalHits * 100, 2)
    }
    if ($d.DnsEngine -eq 'dnsmasq') {
        $sent = [int64]0
        foreach ($u in $d.Upstreams) { $sent += $u.Sent }
        if ($sent -gt 0) { foreach ($u in $d.Upstreams) { $u.Share = '{0:N1}%' -f ($u.Sent / [double]$sent * 100) } }
    }

    # --- 3. WireGuard interfaces and peers
    $prefixes = [System.Collections.Generic.List[string]]::new()
    $addPrefix = { param ($Ip) $o = $Ip -split '\.'; if ($o.Count -eq 4) { $p = '{0}.{1}.{2}.' -f $o[0], $o[1], $o[2]; if (-not $prefixes.Contains($p)) { $prefixes.Add($p) } } }
    $interfaces = [System.Collections.Generic.List[object]]::new()
    # WireGuard interfaces: wg*/tun* names, and every interface wg show lists (DD-WRT: oet1, ...)
    $wgNames = @(foreach ($line in (& $section 'WG_SHOW')) { if ($line -match '^interface:\s*(\S+)') { $matches[1] } })
    $isWgName = { param ($Name) $Name -match '(?i)^(wg|tun)' -or $wgNames -contains $Name }
    foreach ($line in (& $section 'NET_ADDR')) {
        if ($line -notmatch '^\d+:\s+(\S+)\s+inet\s+([0-9.]+)/(\d+)') { continue }
        $name, $ip, $bits = $matches[1], $matches[2], $matches[3]
        if (& $isWgName $name) {
            $interfaces.Add([pscustomobject]@{ Interface = $name; IP = $ip; CIDR = $ip + '/' + $bits })
            & $addPrefix $ip
        }
    }
    if (-not $interfaces.Count) {
        $name = ''
        foreach ($line in (& $section 'IFCONFIG')) {
            if ($line -match '^([a-zA-Z0-9_.:-]+):\s+flags=' -or $line -match '^([a-zA-Z0-9_.:-]+)\s+Link encap:') { $name = $matches[1]; continue }
            if ((& $isWgName $name) -and $line -match '^\s+inet\s+(?:addr:)?([0-9.]+).*?(?:netmask\s+|Mask:)(\S+)') {
                $ip = $matches[1]
                $interfaces.Add([pscustomobject]@{ Interface = $name; IP = $ip; CIDR = $ip + '/' + (ConvertTo-PrefixLength $matches[2]) })
                & $addPrefix $ip
            }
        }
    }
    $peers = [System.Collections.Generic.List[object]]::new()
    $wgInterface = ''
    $peer = $null
    foreach ($line in (& $section 'WG_SHOW')) {
        if ($line -match '^interface:\s*(\S+)') { $wgInterface = $matches[1]; continue }
        if ($line -match '^peer:\s*(\S+)') {
            $key = $matches[1]
            $peer = [pscustomobject]@{
                Interface = $wgInterface; PeerKey = $(if ($key.Length -gt 14) { $key.Substring(0, 14) + '...' } else { $key })
                Endpoint = '(none)'; AllowedIPs = '-'; Handshake = 'Never'; Transfer = '-'; Status = 'IDLE'
            }
            $peers.Add($peer)
            continue
        }
        if (-not $peer) { continue }
        if ($line -match '^\s*endpoint:\s*(.+)$') {
            $peer.Endpoint = $matches[1].Trim()
        } elseif ($line -match '^\s*allowed ips:\s*(.+)$') {
            $peer.AllowedIPs = $matches[1].Trim()
            foreach ($token in ($peer.AllowedIPs -split ',\s*')) {
                if ($token -match '^(\d+\.\d+\.\d+\.\d+)/(\d+)$' -and $matches[2] -ne '0') { & $addPrefix $matches[1] }
            }
        } elseif ($line -match '^\s*latest handshake:\s*(.+)$') {
            $peer.Handshake = $matches[1].Trim()
            # active: a handshake in the last few minutes (WireGuard repeats it every 2 minutes).
            # The original matched "second" anywhere, so "17 minutes, 3 seconds ago" was active too.
            $recent = $peer.Handshake -match '^\d+\s+seconds?\b' -or $peer.Handshake -match '^[1-4]\s+minutes?\b'
            $peer.Status = if ($recent) { 'ACTIVE' } else { 'IDLE' }
        } elseif ($line -match '^\s*transfer:\s*(.+)$') {
            $peer.Transfer = $matches[1].Trim()
        }
    }
    $d.WgInterfaces = $interfaces.ToArray()
    $d.WgPeers = $peers.ToArray()

    # --- 4. firewall and NAT rules (pf, nftables, iptables) that concern DNS
    $engines = [System.Collections.Generic.List[string]]::new()
    $rules = [System.Collections.Generic.List[object]]::new()
    $pfNat = & $section 'FW_PF_NAT'
    $pfFilter = & $section 'FW_PF_FILTER'
    if ($pfNat.Count -or $pfFilter.Count) {
        $engines.Add('pf (BSD)')
        foreach ($r in (ConvertFrom-PfRule $pfNat 'PF NAT')) { $rules.Add($r) }
        foreach ($r in (ConvertFrom-PfRule $pfFilter 'PF Filter')) { $rules.Add($r) }
    }
    $nft = & $section 'FW_NFT'
    if ($nft.Count) {
        $engines.Add('nftables')
        foreach ($r in (ConvertFrom-NftablesRule $nft)) { $rules.Add($r) }
    }
    $ipt = @(
        @('FW_IPT_NAT', 'IPv4 NAT', $true), @('FW_IPT_FILTER', 'IPv4 Filter', $true),
        @('FW_IP6T_NAT', 'IPv6 NAT', $false), @('FW_IP6T_FILTER', 'IPv6 Filter', $false)
    )
    if (@($ipt | Where-Object { (& $section $_[0]).Count }).Count) {
        $engines.Add('iptables')
        foreach ($t in $ipt) { foreach ($r in (ConvertFrom-IptablesRule (& $section $t[0]) $t[1] $t[2])) { $rules.Add($r) } }
    }
    if ($engines.Count) { $d.FirewallEngine = $engines -join ' + ' }

    $dnsPattern = '(?i)(dpt:(?:53|853|443)\b|dports\s+[0-9,]*?(?:53|853|443)\b|\bdport\s+(?:\{[^}]*\b)?(?:domain|53|853|443|https)\b|\bport\s*=\s*(?:domain|53|853|443|https)\b|\bport\s+(?:domain|53|853|443|https)\b|\bport\s*(?:=\s*)?\{[^}]*\b(?:domain|53|853|443|https)\b|(?:redirect|dnat(?:\s+ip6?)?)\s+to\s+[^;\s]*:53\b|(?:^|[\s:.,;_/\-@"''!=])(?:dns(?:masq|crypt|filter|proxy|[46])?|doh[46]?|dot|adguard\w*|unbound|5453|5353|3053)(?:$|[\s:.,;_/\-"'']))'
    $port53Pattern = '(?i)(dpt:53\b|dports\s+[0-9,]*\b53\b|\bdport\s+(?:\{[^}]*\b)?(?:domain|53)\b|\bport\s*(?:=\s*)?(?:\{[^}]*\b)?(?:domain|53)\b|(?:redirect|dnat(?:\s+ip6?)?)\s+to\s+\S*:(?:domain|53)\b|\bredir\s+ports\s+53\b|\bto:\S*:53\b)'
    $blockPattern = '(?:^|[:_\-\s])(DROP|REJECT|BLOCK|TARPIT)(?:$|[:_\-\s])|^(LOGDROP|DROPLOG|LOGREJECT)$'
    $redirectPattern = '(?:^|[:_\-\s])(REDIRECT|DNAT|RDR|TPROXY)(?:$|[:_\-\s])'
    $wgPattern = '(?i)\b(?:tun_?wg\w*|wg[a-z0-9_]*|wireguard' + (@($wgNames | ForEach-Object { '|' + [regex]::Escape($_) }) -join '') + ')\b'
    $dnsRules = [System.Collections.Generic.List[object]]::new()
    $wgRules = [System.Collections.Generic.List[object]]::new()
    foreach ($r in $rules) {
        $text = $r.Table, $r.Chain, $r.Target, $r.InIf, $r.OutIf, $r.Source, $r.Dest, $r.Details -join ' '
        $r | Add-Member -NotePropertyName SearchText -NotePropertyValue ($text + ' ' + $r.Proto).ToLowerInvariant()
        $isDns = $text -match $dnsPattern
        $isWg = $text -match $wgPattern
        if ($isDns) { $dnsRules.Add($r) }
        if ($isWg -and ($isDns -or $r.Target -match '^(REDIRECT|DNAT|ACCEPT|REJECT|DROP|PASS|RDR|BLOCK|JUMP:|GOTO:)')) {
            $wgRules.Add($r)
            if ($isDns) { $d.WgDnsPackets += $r.Packets }
        }
    }
    # Count blocked and redirected packets once: a jump into a chain that blocks or redirects by
    # itself is not counted again.
    $blockingChains = @{}
    $redirectingChains = @{}
    foreach ($r in $dnsRules) {
        if ($r.Target -match '^(?:JUMP|GOTO):') { continue }
        if ($r.Target -match $blockPattern) { $blockingChains[$r.Table + '|' + $r.Chain] = $true }
        if ($r.Target -match $redirectPattern) { $redirectingChains[$r.Table + '|' + $r.Chain] = $true }
    }
    foreach ($r in $dnsRules) {
        $jumpsTo = if ($r.Target -match '^(?:JUMP|GOTO):(.+)$') { $r.Table + '|' + $matches[1] } else { '' }
        if ($r.Target -match $blockPattern -and -not ($jumpsTo -and $blockingChains[$jumpsTo])) {
            $d.BlockedPackets += $r.Packets
        }
        if ($r.Target -match $redirectPattern -and -not ($jumpsTo -and $redirectingChains[$jumpsTo]) -and ($r.Target + ' ' + $r.Details) -match $port53Pattern) {
            $d.RedirectedPackets += $r.Packets
        }
    }
    $d.DnsRules = $dnsRules.ToArray()
    $d.WgRules = $wgRules.ToArray()

    # --- 5. DNS flows right now (Linux conntrack, or pf states on BSD)
    $flows = [System.Collections.Generic.List[object]]::new()
    $zoneOf = { param ($Ip) foreach ($p in $prefixes) { if ($Ip.StartsWith($p)) { return 'WG' } }; 'LAN' }
    foreach ($line in (& $section 'CONNTRACK_DNS')) {
        if ($line -match '\b(udp|tcp)\b.*?src=(\S+)\s+dst=(\S+)\s+sport=(\d+)\s+dport=(53)\b.*?src=(\S+)\s+dst=(\S+)') {
            $handled = if ($matches[3] -ne $matches[6]) { 'Intercepted -> ' + $matches[6] } else { 'Direct -> ' + $matches[3] }
            $flows.Add([pscustomobject]@{ Zone = (& $zoneOf $matches[2]); Proto = $matches[1].ToUpperInvariant(); ClientIP = $matches[2]; TargetIP = $matches[3] + ':53'; Handled = $handled })
        }
    }
    if (-not $flows.Count) {
        foreach ($line in (& $section 'PF_STATES')) {
            if ($line -notmatch '\b(udp|tcp)\s+([0-9a-fA-F.:]+):(\d+)(?:\s+\(([0-9a-fA-F.:]+):(\d+)\))?\s+(->|<-)\s+([0-9a-fA-F.:]+):(\d+)') { continue }
            $nat = $matches[4]
            if ($matches[6] -eq '<-') {
                $src = $matches[7]; $dst = $matches[2]; $port = $matches[3]
            } else {
                $src = if ($nat) { $nat } else { $matches[2] }; $dst = $matches[7]; $port = $matches[8]
            }
            if ($port -ne '53') { continue }
            $handled = if ($nat) { 'NAT/RDR -> ' + $dst } else { 'Direct -> ' + $dst }
            $flows.Add([pscustomobject]@{ Zone = (& $zoneOf $src); Proto = $matches[1].ToUpperInvariant(); ClientIP = $src; TargetIP = $dst + ':53'; Handled = $handled })
        }
    }
    $d.Flows = $flows.ToArray()
    $d.WgFlows = @($flows | Where-Object Zone -EQ 'WG').Count

    # --- 6. does the DNS server listen where WireGuard clients can reach it?
    foreach ($l in $listeners) {
        if ($l -match '0\.0\.0\.0:53\b|:::53\b|\*:53\b') { $d.WgDnsBound = $true }
        foreach ($w in $interfaces) { if ($l -like ('*' + $w.IP + ':53*')) { $d.WgDnsBound = $true } }
    }
    $d
}
#endregion

#region Showing the data
$script:brushes = @{}
function Get-Brush([string]$Color) {
    if (-not $script:brushes.ContainsKey($Color)) { $script:brushes[$Color] = [SolidColorBrush]::Parse($Color) }
    $script:brushes[$Color]
}

function Format-Count($Value) { '{0:N0}' -f [int64]$Value }

# A pill: a tinted Border with a coloured TextBlock in it
function Set-Pill($Border, $Label, [string]$Color, [string]$Text) {
    $Border.Background = Get-Brush ('#33' + $Color.Substring(1))
    $Label.Foreground = Get-Brush $Color
    $Label.Text = $Text
}

function Set-ConnectionBadge([ValidateSet('Ok', 'Busy', 'Setup', 'Error')][string]$State, [string]$Text) {
    $color = @{ Ok = $script:colors.Green; Busy = $script:colors.Cyan; Setup = $script:colors.Amber; Error = $script:colors.Coral }[$State]
    Set-Pill $badgeConn $labelConn $color ([string][char]0x25CF + ' ' + $Text)
}

function Set-Status([string]$Text, [ValidateSet('Info', 'Ok', 'Warn', 'Error')][string]$Kind = 'Info') {
    $labelStatus.Text = $Text
    $labelStatus.Foreground = Get-Brush (@{ Info = $script:colors.Grey; Ok = $script:colors.Green; Warn = $script:colors.Amber; Error = $script:colors.Coral }[$Kind])
}

function Set-Busy([bool]$Busy) {
    $buttonRefresh.Content = if ($Busy) { [string][char]0xE711 + '  Cancel' } else { [string][char]0xE72C + '  Refresh' }
}

# The gauge colour and the health pill under it
function Update-Health {
    $d = $script:data
    $c = $script:colors
    $ratio = if ($d) { [Math]::Min(100, [Math]::Max(0, $d.HitRatio)) } else { 0 }
    $progressHit.Value = $ratio
    if (-not $d) { return Set-Pill $badgeHealth $labelHealth $c.Grey 'WAITING FOR DATA' }
    if ($ratio -le 0.01) {
        switch ($d.Notice) {
            'AdGuardLocked' { Set-Pill $badgeHealth $labelHealth $c.Cyan 'ADGUARD ON :53' }
            'UnboundNoControl' { Set-Pill $badgeHealth $labelHealth $c.Amber 'ENABLE UNBOUND-CONTROL' }
            default { Set-Pill $badgeHealth $labelHealth $c.Amber 'CACHE WARMING UP' }
        }
        return
    }
    $color, $text = if ($d.Notice -eq 'AdGuardBlockMode') { $c.Violet, 'ADGUARD BLOCK RATE' }
    elseif ($ratio -ge 50) { $c.Green, 'EXCELLENT EFFICIENCY' }
    elseif ($ratio -ge 30) { $c.Cyan, 'SOLID CACHE RATE' }
    else { $c.Amber, 'CACHE WARMING UP' }
    $progressHit.Foreground = Get-Brush $color
    Set-Pill $badgeHealth $labelHealth $color $text
}

# Before the first snapshot of a router
function Reset-Dashboard {
    $script:data = $null
    foreach ($label in $cardCachedValue, $cardForwardedValue, $cardTotalValue, $cardWireGuardValue) { $label.Text = '--' }
    $labelHitRatio.Text = '--.-%'
    $labelHitRatioSub.Text = 'of total queries'
    $progressRatio.Value = 50
    $cardCachedMeta.Text = 'Served instantly from RAM'
    $cardForwardedMeta.Text = 'Sent to an upstream resolver'
    $cardTotalMeta.Text = 'Cache limit: --'
    $cardWireGuardMeta.Text = 'Peers: --'
    $labelRatioSummary.Text = 'Local/hit: --%   |   Upstream/miss: --%'
    $labelInsertions.Text = 'Insertions: --'
    $labelEvictions.Text = 'Evictions: --'
    $labelRedirected.Text = 'DNS redirected: --'
    $labelBlocked.Text = 'DoT/DoH blocked: --'
    $labelMemory.Text = 'Pool memory: --'
    foreach ($rows in $script:upstreamRows, $script:peerRows, $script:flowRows, $script:wgRuleRows, $script:firewallRows) { $rows.Clear() }
    $script:dnsRules = @()
    $textListeners.Text = ''
    $textConf.Text = ''
    $textRaw.Text = ''
    $script:report = ''
    Update-Health
}

# [DataSource] rows for the grids. A [DataSource] is enumerable: return it with a unary comma.
function New-RuleRow($Rule) {
    , [DataSource]@{
        Table = $Rule.Table; Chain = $Rule.Chain; Packets = $Rule.Packets; Bytes = $Rule.Bytes; Target = $Rule.Target; Proto = $Rule.Proto
        InIf = $Rule.InIf; OutIf = $Rule.OutIf; Source = $Rule.Source; Dest = $Rule.Dest; Details = $Rule.Details
    }
}

function Set-GridRows($Rows, $Items) {
    $Rows.Clear()
    foreach ($item in $Items) { $Rows.Add($item) }
}

function Update-FirewallView {
    $needle = $script:fwFilter.Trim().ToLowerInvariant()
    $shown = [System.Collections.Generic.List[object]]::new()
    foreach ($r in $script:dnsRules) {
        if (-not $needle -or $r.SearchText.Contains($needle)) { $shown.Add($r.Row) }
    }
    Set-GridRows $script:firewallRows $shown
    $labelFwTitle.Text = if ($needle) { 'MATCHING DNS RULES ({0} of {1})' -f $shown.Count, $script:dnsRules.Count }
    else { 'ALL DNS-RELATED FIREWALL & NAT RULES ({0})' -f $script:dnsRules.Count }
}

# '2 hours, 13 minutes ago' -> '2h 13m ago'
function Format-Handshake([string]$Text) {
    $Text -replace ' days?', 'd' -replace ' hours?', 'h' -replace ' minutes?', 'm' -replace ' seconds?', 's' -replace ',', ''
}

# '18.42 MiB received, 3.10 MiB sent' -> '18.42 MiB / 3.10 MiB' (column: Received / sent)
function Format-Transfer([string]$Text) {
    $Text -replace ' received,', ' /' -replace ' sent$', ''
}

function Update-Dashboard($Data) {
    $script:data = $Data
    $d = $Data
    $p = $script:activeProfile
    $isDemo = [bool](Get-DemoModel $p.RouterHost)
    # the short host name; with the caption only when that fits
    $shortName = ($d.Hostname -split '\.')[0].ToUpperInvariant()
    $labelTitle.Text = if ($shortName.Length -le 12) { $shortName + ' DNS & WIREGUARD' } else { $shortName }
    $labelSubtitle.Text = '{0}@{1}:{2}  |  {3}  |  DNS: {4}  |  Firewall: {5}' -f $p.RouterUser, $p.RouterHost, $p.RouterPort, $d.Platform, $d.DnsEngine, $d.FirewallEngine

    # labels that depend on the DNS engine
    $hit = '{0:N2}%' -f $d.HitRatio
    $fwd = '{0:N2}%' -f $d.ForwardRatio
    $l = switch ($d.DnsEngine) {
        'Unbound' {
            @{ Gauge = 'UNBOUND CACHE HIT RATIO'; Kpi1 = 'CACHE HITS (LOCAL)'; Kpi2 = 'CACHE MISSES (RECURSED)'; Ratio = 'UNBOUND CACHE HIT VS. MISS'
                Stat1 = 'Msg cache'; Stat2 = 'Expired'; Stat4 = 'Memory'; Up = 'UNBOUND FORWARDERS / RESOLVER MODE'; UpSub = 'From unbound-control list_forwards'
                Conf = 'UNBOUND EFFECTIVE DIRECTIVES'; Meta1 = "$hit answered from cache"; Meta2 = "$fwd resolved upstream"
                Capacity = 'Cached items: ' + (Format-Count $d.CacheSize) }
        }
        'AdGuard Home' {
            $base = @{ Stat1 = 'Filtered'; Stat2 = 'Evictions'; Stat4 = 'AGH latency'; Up = 'ADGUARD CONFIGURED UPSTREAMS'; UpSub = 'Parsed from the AdGuardHome config.yaml'
                Conf = 'ADGUARD HOME DIRECTIVES'; Capacity = 'Port 53: AdGuard Home' }
            if ($d.Notice -eq 'AdGuardBlockMode') {
                $base + @{ Gauge = 'ADGUARD BLOCK RATIO'; Kpi1 = 'BLOCKED / FILTERED'; Kpi2 = 'ALLOWED / UPSTREAM'; Ratio = 'ADGUARD BLOCKED VS. ALLOWED QUERIES'
                    Meta1 = "$hit blocked by filters"; Meta2 = "$fwd passed upstream" }
            } else {
                $base + @{ Gauge = 'ADGUARD HOME STATUS'; Kpi1 = 'CACHED HITS (AGH)'; Kpi2 = 'FORWARDED UPSTREAM'; Ratio = 'ADGUARD QUERY DISTRIBUTION'
                    Meta1 = 'AdGuard Home owns port 53'; Meta2 = 'Stats need the web login' }
            }
        }
        default {
            @{ Gauge = 'CACHE HIT RATIO'; Kpi1 = 'CACHED HITS (LOCAL)'; Kpi2 = 'FORWARDED UPSTREAM'; Ratio = 'CACHED VS. FORWARDED TRAFFIC'
                Stat1 = 'Insertions'; Stat2 = 'Evictions'; Stat4 = 'Pool memory'; Up = 'UPSTREAM DNS SERVERS (FROM DNSMASQ)'; UpSub = 'Highlights dnsproxy and router probes'
                Conf = 'DNSMASQ EFFECTIVE DIRECTIVES'; Meta1 = "$hit answered from cache"; Meta2 = "$fwd sent upstream"
                Capacity = 'Cache limit: {0} entries' -f (Format-Count $d.CacheSize) }
        }
    }
    $labelGaugeTitle.Text = $l.Gauge
    $cardCachedTitle.Text = $l.Kpi1
    $cardForwardedTitle.Text = $l.Kpi2
    $labelRatioTitle.Text = $l.Ratio
    $labelUpstreamsTitle.Text = $l.Up
    $labelUpstreamsSub.Text = $l.UpSub
    $labelConfTitle.Text = $l.Conf
    $cardCachedMeta.Text = $l.Meta1
    $cardForwardedMeta.Text = $l.Meta2
    $cardTotalMeta.Text = $l.Capacity

    # gauge and cards
    $labelHitRatio.Text = '{0:N1}%' -f $d.HitRatio
    $labelHitRatioSub.Text = '{0} of {1}' -f (Format-Count $d.CachedHits), (Format-Count $d.TotalHits)
    Update-Health
    $cardCachedValue.Text = Format-Count $d.CachedHits
    $cardForwardedValue.Text = Format-Count $d.Forwarded
    $cardTotalValue.Text = Format-Count $d.TotalHits
    $cardWireGuardValue.Text = Format-Count $d.WgDnsPackets
    $activePeers = @($d.WgPeers | Where-Object Status -EQ 'ACTIVE').Count
    $bound = if ($d.WgDnsBound) { 'DNS bound' } else { 'check DNS' }
    $cardWireGuardMeta.Text = if ($d.WgInterfaces.Count -or $d.WgPeers.Count) { '{0}/{1} peers active, {2}' -f $activePeers, $d.WgPeers.Count, $bound } else { 'No WireGuard detected' }

    # cached vs. forwarded bar (green = cached, amber background = forwarded)
    $progressRatio.Value = if ($d.TotalHits -gt 0) { $d.HitRatio } else { 50 }
    $labelRatioSummary.Text = 'Local/hit: {0:N2}% ({1})   |   Upstream/miss: {2:N2}% ({3})' -f $d.HitRatio, (Format-Count $d.CachedHits), $d.ForwardRatio, (Format-Count $d.Forwarded)
    $labelInsertions.Text = '{0}: {1}' -f $l.Stat1, (Format-Count $d.Insertions)
    $labelEvictions.Text = '{0}: {1}' -f $l.Stat2, (Format-Count $d.Evictions)
    $labelEvictions.Foreground = Get-Brush $(if ($d.Evictions -gt 0) { $script:colors.Amber } else { $script:colors.Green })
    $labelRedirected.Text = 'DNS redirected: ' + (Format-Count $d.RedirectedPackets)
    $labelBlocked.Text = 'DoT/DoH blocked: ' + (Format-Count $d.BlockedPackets)
    $labelMemory.Text = '{0}: {1}' -f $l.Stat4, $d.PoolMemory

    # tab: upstreams and cache engine
    $rows = [System.Collections.Generic.List[object]]::new()
    foreach ($u in $d.Upstreams) {
        $rows.Add([DataSource]@{ Server = $u.Server; Sent = $u.Sent; Share = $u.Share; Retried = $u.Retried; Failed = $u.Failed; Role = $u.Role })
    }
    Set-GridRows $script:upstreamRows $rows
    $textListeners.Text = if ($d.Listeners.Count) { ($d.Listeners -replace '\s+', ' ') -join $nl } else { '(No port 53 or DNS proxy listeners found)' }
    $textConf.Text = if ($d.DnsConfig.Count) { $d.DnsConfig -join $nl } else { '(No resolver directives found)' }

    # tab: WireGuard DNS path
    if (-not $d.WgInterfaces.Count -and -not $d.WgPeers.Count) {
        $labelWgSummary.Text = 'No active WireGuard interfaces on this router (firewall: {0}).' -f $d.FirewallEngine
    } else {
        $ifText = if ($d.WgInterfaces.Count) { ($d.WgInterfaces | ForEach-Object { '{0} ({1})' -f $_.Interface, $_.CIDR }) -join ', ' } else { '(WireGuard peers, but no IPv4 interface matched)' }
        $bind = if ($d.WgDnsBound) { "$($d.DnsEngine) listens on port 53 for WireGuard clients" } else { "Check the $($d.DnsEngine) interface bindings for WireGuard" }
        $labelWgSummary.Text = 'WireGuard interface(s): {0}  |  {1}  |  {2} WireGuard rule(s) matched ({3} packets via {4}).' -f $ifText, $bind, $d.WgRules.Count, (Format-Count $d.WgDnsPackets), $d.FirewallEngine
    }
    $labelWgFlows.Text = 'Live WG port-53 flows: {0}' -f $d.WgFlows
    $labelWgRulesTitle.Text = 'WIREGUARD FIREWALL & DNS RULES ({0})' -f $d.FirewallEngine.ToUpperInvariant()
    $rows = [System.Collections.Generic.List[object]]::new()
    foreach ($w in $d.WgPeers) {
        $rows.Add([DataSource]@{ Interface = $w.Interface; Status = $w.Status; AllowedIPs = $w.AllowedIPs; Handshake = (Format-Handshake $w.Handshake); Transfer = (Format-Transfer $w.Transfer) })
    }
    Set-GridRows $script:peerRows $rows
    $rows = [System.Collections.Generic.List[object]]::new()
    foreach ($f in $d.Flows) {
        $rows.Add([DataSource]@{ Zone = $f.Zone; Proto = $f.Proto; ClientIP = $f.ClientIP; Handled = $f.Handled })
    }
    Set-GridRows $script:flowRows $rows

    # tab: firewall audit. A rule can be in both grids; it gets one row object for both.
    # (Never send a [DataSource] down the pipeline or test it with -not: both enumerate it.)
    $wgRows = [System.Collections.Generic.List[object]]::new()
    foreach ($r in @($d.DnsRules) + @($d.WgRules)) {
        if ($null -eq $r.Row) { $r.Row = New-RuleRow $r }
    }
    foreach ($r in $d.WgRules) { $wgRows.Add($r.Row) }
    Set-GridRows $script:wgRuleRows $wgRows
    $script:dnsRules = $d.DnsRules
    Update-FirewallView
    # Auto columns grow but never shrink: size them to the new router's data once (not on every
    # refresh, so widths you drag stay)
    if ($script:fitColumns) {
        foreach ($col in $script:gridColumns) { $col.Width = [DataGridLength]::Auto }
        $script:fitColumns = $false
    }

    $textRaw.Text = $d.Raw
    $engineText = if ($isDemo) { 'Sample data: click Profiles to add your router.' } else { '{0} PID: {1}' -f $d.DnsEngine, $d.DnsPid }
    Set-Status ('Uptime: {0}  |  Load: {1}  |  {2}' -f $d.Uptime, $d.Load, $engineText)
    $labelStatusRight.Text = 'Updated {0:HH:mm:ss}  |  PS {1}.{2}' -f (Get-Date), $PSVersionTable.PSVersion.Major, $PSVersionTable.PSVersion.Minor
    Set-ConnectionBadge 'Ok' $(if ($isDemo) { 'DEMO' } else { 'ONLINE' })

    $report = [System.Collections.Generic.List[string]]::new()
    $report.Add('=' * 60)
    $report.Add('ROUTER DNS & WIREGUARD REPORT ({0:yyyy-MM-dd HH:mm:ss})' -f (Get-Date))
    $report.Add('=' * 60)
    $report.Add(('Router host       : {0} ({1}:{2})' -f $d.Hostname, $p.RouterHost, $p.RouterPort))
    $report.Add('Platform / OS     : ' + $d.Platform)
    $report.Add(('DNS / firewall    : {0} | {1}' -f $d.DnsEngine, $d.FirewallEngine))
    $report.Add(('Uptime / load     : {0} | {1}' -f $d.Uptime, $d.Load))
    $report.Add(('Local / cache hits: {0} ({1:N2}%)' -f (Format-Count $d.CachedHits), $d.HitRatio))
    $report.Add(('Upstream / misses : {0} ({1:N2}%)' -f (Format-Count $d.Forwarded), $d.ForwardRatio))
    $report.Add('Total DNS queries : ' + (Format-Count $d.TotalHits))
    $report.Add(('WireGuard DNS pkts: {0} | Active peers: {1}/{2} | {3}' -f (Format-Count $d.WgDnsPackets), $activePeers, $d.WgPeers.Count, $bound))
    $report.Add('Blocked DoT/DoH   : {0} packets' -f (Format-Count $d.BlockedPackets))
    $report.Add('DNS redirected    : {0} packets' -f (Format-Count $d.RedirectedPackets))
    $report.Add('')
    $report.Add('--- Upstream resolvers ---')
    foreach ($u in $d.Upstreams) {
        $report.Add(('  {0,-24} Sent: {1,9} ({2,6})  Retried: {3}  Failed: {4}  [{5}]' -f $u.Server, (Format-Count $u.Sent), $u.Share, $u.Retried, $u.Failed, $u.Role))
    }
    $script:report = $report -join $nl
}
#endregion

#region Reading a snapshot: ssh.exe in the background, polled by a timer
$script:pollTimer = [GliderUI.Avalonia.Threading.DispatcherTimer]::new()
$script:pollTimer.Interval = [GliderUI.System.TimeSpan]::FromMilliseconds(200)
$script:pollTimer.AddTick([EventCallback]@{ ScriptBlock = { param ($argumentList, $s, $e) Watch-Snapshot } })

$script:autoTimer = [GliderUI.Avalonia.Threading.DispatcherTimer]::new()
$script:autoTimer.AddTick([EventCallback]@{ ScriptBlock = { param ($argumentList, $s, $e) if (-not $script:job) { Start-Snapshot } } })

function Start-Snapshot {
    if ($script:job) { return }
    $p = $script:activeProfile
    if (-not $p) {
        Set-ConnectionBadge 'Setup' 'NO PROFILE'
        return Set-Status 'No router profile. Click Profiles to add your router.' 'Warn'
    }
    $problem = Test-RouterProfile $p
    if ($problem) {
        Set-ConnectionBadge 'Setup' 'CHECK PROFILE'
        return Set-Status "$problem Click Profiles to fix it." 'Warn'
    }
    $job = [pscustomobject]@{ Process = $null; Output = $null; Errors = $null; Input = $null; Started = [datetime]::Now; Timeout = $p.TimeoutSeconds; Demo = (Get-DemoModel $p.RouterHost) }
    if (-not $job.Demo) {
        $ssh = Get-Command ssh -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
        if (-not $ssh) {
            Set-ConnectionBadge 'Error' 'NO SSH'
            return Set-Status 'The OpenSSH client (ssh) was not found. Windows: Settings > System > Optional features > OpenSSH Client.' 'Error'
        }
        $psi = [System.Diagnostics.ProcessStartInfo]::new($ssh.Source)
        $psi.UseShellExecute = $false
        $psi.CreateNoWindow = $true
        $psi.RedirectStandardInput = $true
        $psi.RedirectStandardOutput = $true
        $psi.RedirectStandardError = $true
        # ArgumentList quotes every argument; nothing the user typed goes through a command line string.
        $arguments = @('-o', 'BatchMode=yes', '-o', 'ConnectTimeout=8', '-o', 'ServerAliveInterval=5', '-o', 'ServerAliveCountMax=2', '-p', [string]$p.RouterPort)
        if ($p.SshKeyPath) { $arguments += '-o', 'IdentitiesOnly=yes', '-i', $p.SshKeyPath }
        $arguments += '{0}@{1}' -f $p.RouterUser, $p.RouterHost
        $arguments += if ($p.UseSudo) { 'sudo -n /bin/sh -s' } else { '/bin/sh -s' }
        foreach ($a in $arguments) { $psi.ArgumentList.Add($a) }
        try {
            $job.Process = [System.Diagnostics.Process]::Start($psi)
        } catch {
            Set-ConnectionBadge 'Error' 'SSH ERROR'
            return Set-Status "Could not start ssh: $($_.Exception.Message)" 'Error'
        }
        $job.Output = $job.Process.StandardOutput.ReadToEndAsync()
        $job.Errors = $job.Process.StandardError.ReadToEndAsync()
        # The probe goes in on stdin (asynchronously: it is larger than the pipe buffer).
        $job.Input = $job.Process.StandardInput.WriteAsync($script:probeScript.Replace([string][char]13, ''))
    }
    $script:job = $job
    Set-Busy $true
    Set-ConnectionBadge 'Busy' 'POLLING'
    Set-Status ('Querying {0}@{1}:{2} via SSH...' -f $p.RouterUser, $p.RouterHost, $p.RouterPort)
    $script:pollTimer.Start()
}

# Ends the running snapshot (and kills ssh if it still runs).
function Stop-Snapshot {
    $script:pollTimer.Stop()
    $job = $script:job
    $script:job = $null
    if ($job -and $job.Process) {
        try { if (-not $job.Process.HasExited) { $job.Process.Kill($true) } } catch { Write-Verbose $_.Exception.Message }
        $job.Process.Dispose()
    }
    Set-Busy $false
}

function Show-SnapshotError([string]$Message, [string]$Details) {
    Set-ConnectionBadge 'Error' 'SSH ERROR'
    Set-Status $Message 'Error'
    $textRaw.Text = 'SSH ERROR:' + $nl + $Message + $nl + $nl + 'STDERR:' + $nl + $Details
}

# Runs on every poll tick while a snapshot is read.
function Watch-Snapshot {
    $job = $script:job
    if (-not $job) { return $script:pollTimer.Stop() }
    if (-not $job.Process) {
        # demo router: answer after a short pause, like a real one
        if (([datetime]::Now - $job.Started).TotalMilliseconds -lt 700) { return }
        $output = Get-DemoSnapshot $job.Demo
        $code = 0
        $errors = ''
    } else {
        $proc = $job.Process
        if ($job.Input -and $job.Input.IsCompleted) {
            try { $proc.StandardInput.Close() } catch { Write-Verbose $_.Exception.Message }
            $job.Input = $null
        }
        if (-not $proc.HasExited) {
            if (([datetime]::Now - $job.Started).TotalSeconds -gt $job.Timeout) {
                Stop-Snapshot
                Show-SnapshotError 'SSH timed out. Check that the router is reachable and that your key is loaded (ssh-add).' 'SSH command timed out.'
            }
            return
        }
        if (-not ($job.Output.IsCompleted -and $job.Errors.IsCompleted)) { return }
        $output = $job.Output.Result
        $errors = $job.Errors.Result
        $code = $proc.ExitCode
    }
    Stop-Snapshot
    if ($code -ne 0 -and [string]::IsNullOrWhiteSpace($output)) {
        $first = @($errors -split '\r?\n' | Where-Object { $_.Trim() })[0]
        $message = if ($first) { "SSH failed: $first" } else { "SSH failed (exit code $code). If your key has a passphrase, load it with ssh-add." }
        if ($errors -match 'Host key verification failed') { $message += ' Connect once with ssh in a terminal to accept the host key.' }
        return Show-SnapshotError $message $errors
    }
    try {
        Update-Dashboard (ConvertFrom-RouterSnapshot $output)
    } catch {
        Set-ConnectionBadge 'Error' 'PARSE ERROR'
        Set-Status ('Could not read the snapshot (line {0}): {1}' -f $_.InvocationInfo.ScriptLineNumber, $_.Exception.Message) 'Error'
        $textRaw.Text = 'PARSE ERROR: ' + $_.Exception.Message + $nl + $_.ScriptStackTrace + $nl + $nl + '--- RAW OUTPUT ---' + $nl + $output
    }
}
#endregion

#region Profiles in the window
function Update-ProfileList {
    $comboProfile.Items.Clear()
    foreach ($p in $script:profiles) { [void]$comboProfile.Items.Add($p.Name) }
    $script:activeIndex = $script:profiles.IndexOf($script:activeProfile)
    $comboProfile.SelectedIndex = $script:activeIndex
}

function Select-RouterProfile($Router) {
    Stop-Snapshot
    $script:activeProfile = $Router
    $script:demoTick = 0
    $script:fitColumns = $true
    Update-ProfileList
    $labelTitle.Text = 'ROUTER DNS & WIREGUARD'
    $labelSubtitle.Text = '{0}@{1}:{2}  |  Detecting the platform, DNS, firewall and WireGuard...' -f $Router.RouterUser, $Router.RouterHost, $Router.RouterPort
    Reset-Dashboard
    Start-Snapshot
}

function Open-ProfileDialog {
    $script:autoTimer.Stop()
    $script:dialogResult = $null
    $result = Show-formProfiles -Owner $formRouterDns
    if ($result.DialogResult -eq 'OK' -and $script:dialogResult) {
        $script:profiles = $script:dialogResult.Profiles
        $script:activeProfile = $script:dialogResult.Active
        Save-RouterProfile
        Select-RouterProfile $script:activeProfile
    }
    if ($script:autoSeconds) { $script:autoTimer.Start() }
}
#endregion

#region Event handlers
$buttonRefresh_Click = {
    param ($argumentList, $s, $e)
    if ($script:job) {
        Stop-Snapshot
        Set-ConnectionBadge 'Error' 'CANCELLED'
        return Set-Status 'Refresh cancelled.' 'Warn'
    }
    Start-Snapshot
}

$buttonProfiles_Click = {
    param ($argumentList, $s, $e)
    Open-ProfileDialog
}

$comboProfile_SelectionChanged = {
    param ($argumentList, $s, $e)
    # Update-ProfileList changes the selection too: only react to a different profile
    $i = $comboProfile.SelectedIndex
    if ($i -lt 0 -or $i -eq $script:activeIndex -or $i -ge $script:profiles.Count) { return }
    Select-RouterProfile $script:profiles[$i]
    if (Test-Path -LiteralPath $script:profileFile) { Save-RouterProfile }
}

$comboAuto_SelectionChanged = {
    param ($argumentList, $s, $e)
    $script:autoSeconds = @(0, 15, 30, 60)[[Math]::Max(0, $comboAuto.SelectedIndex)]
    $script:autoTimer.Stop()
    if ($script:autoSeconds) {
        $script:autoTimer.Interval = [GliderUI.System.TimeSpan]::FromSeconds($script:autoSeconds)
        $script:autoTimer.Start()
    }
}

$buttonTheme_Click = {
    param ($argumentList, $s, $e)
    $dark = "$($formRouterDns.ActualThemeVariant)" -eq 'Dark'
    $script:themeVariant = if ($dark) { [GliderUI.Avalonia.Styling.ThemeVariant]::Light } else { [GliderUI.Avalonia.Styling.ThemeVariant]::Dark }
    $formRouterDns.RequestedThemeVariant = $script:themeVariant
}

$buttonCopy_Click = {
    param ($argumentList, $s, $e)
    if (-not $script:report) { return Set-Status 'Nothing to copy yet: refresh first.' 'Warn' }
    Set-Clipboard -Value $script:report
    Set-Status 'Copied the summary report to the clipboard.' 'Ok'
}

$textFwFilter_TextChanged = {
    param ($argumentList, $s, $e)
    $script:fwFilter = "$($textFwFilter.Text)"
    Update-FirewallView
}

$formRouterDns_Opened = {
    param ($argumentList, $s, $e)
    Start-Snapshot
}

$formRouterDns_Closed = {
    param ($argumentList, $s, $e)
    $script:autoTimer.Stop()
    Stop-Snapshot
}

# Layout when the window is resized. Anchors stretch only one control, so this shares the extra
# room out (the design is 1088 x 427 inside the tabs; tab strip: 41):
# - KPI cards: a quarter of the extra width each
# - Upstreams tab: a third of the extra width and half the extra height to the listeners box
# - WireGuard tab: half the extra width to the peers grid and half to the flows grid; half the
#   extra height to those two grids and half to the rules grid
# The TabControl spans the content width, so its SizeChanged gives both sizes. It is a direct
# event (it does not bubble), and it also runs when the window first opens.
$script:tabSize = ''
$tabsMain_SizeChanged = {
    param ($argumentList, $s, $e)
    $size = $e.NewSize
    $w = [Math]::Floor($size.Width)
    $h = [Math]::Floor($size.Height) - 41
    if ("$w x $h" -eq $script:tabSize) { return }
    $script:tabSize = "$w x $h"
    $extraW = [Math]::Max(0, $w - 1088)
    $extraH = [Math]::Max(-100, $h - 427)

    # KPI cards (the last one is anchored left and right and takes the rest)
    $cardWidth = 205 + [Math]::Floor($extraW / 4)
    $cards = @($cardCached, $cardForwarded, $cardTotal)
    for ($i = 0; $i -lt 3; $i++) {
        $cards[$i].Width = $cardWidth
        $cards[$i].Margin = [Thickness]::new(248 + $i * ($cardWidth + 12), 84, 0, 0)
    }
    $cardWireGuard.Margin = [Thickness]::new(248 + 3 * ($cardWidth + 12), 84, 16, 0)

    # Upstreams tab
    $sideWidth = 372 + [Math]::Floor($extraW / 3)
    $listenersHeight = 150 + [Math]::Floor($extraH / 2)
    $gridUpstreams.Margin = [Thickness]::new(0, 56, $sideWidth + 16, 0)
    foreach ($c in $labelListenersTitle, $textListeners, $labelConfTitle, $textConf) { $c.Width = $sideWidth }
    $textListeners.Height = $listenersHeight
    $labelConfTitle.Margin = [Thickness]::new(0, 48 + $listenersHeight, 0, 0)
    $textConf.Margin = [Thickness]::new(0, 72 + $listenersHeight, 0, 0)

    # WireGuard tab
    $peersWidth = 596 + [Math]::Floor($extraW / 2)
    $flowsWidth = [Math]::Max(300, $w - $peersWidth - 12)
    $gridHeight = 150 + [Math]::Floor($extraH / 2)
    $gridWgPeers.Width = $peersWidth
    $labelWgPeersTitle.Width = $peersWidth
    $gridFlows.Width = $flowsWidth
    $labelFlowsTitle.Width = $flowsWidth
    $gridWgPeers.Height = $gridHeight
    $gridFlows.Height = $gridHeight
    $labelWgRulesTitle.Margin = [Thickness]::new(0, 124 + $gridHeight, 0, 0)
    $gridWgRules.Margin = [Thickness]::new(0, 144 + $gridHeight, 0, 0)
}
#endregion

#region Start
# Rows of the grids. DataGrid sorting of [DataSource] rows needs a DataSourcePropertyComparer.
$script:upstreamRows = [GliderUI.System.Collections.ObjectModel.ObservableCollection[DataSource]]::new()
$script:peerRows = [GliderUI.System.Collections.ObjectModel.ObservableCollection[DataSource]]::new()
$script:flowRows = [GliderUI.System.Collections.ObjectModel.ObservableCollection[DataSource]]::new()
$script:wgRuleRows = [GliderUI.System.Collections.ObjectModel.ObservableCollection[DataSource]]::new()
$script:firewallRows = [GliderUI.System.Collections.ObjectModel.ObservableCollection[DataSource]]::new()
$script:gridColumns = [System.Collections.Generic.List[object]]::new()
$script:fitColumns = $false
foreach ($pair in @($gridUpstreams, $script:upstreamRows), @($gridWgPeers, $script:peerRows), @($gridFlows, $script:flowRows),
    @($gridWgRules, $script:wgRuleRows), @($gridFirewall, $script:firewallRows)) {
    $pair[0].ItemsSource = $pair[1]
    foreach ($col in $pair[0].Columns) {
        $script:gridColumns.Add($col)
        if ($col.SortMemberPath) { $col.CustomSortComparer = [DataSourcePropertyComparer]::new($col.SortMemberPath) }
    }
}

# SizeChanged is not in the designer's event list for a TabControl, so it is wired here
$tabsMain.AddSizeChanged($tabsMain_SizeChanged)

$activeName = Import-RouterProfile
if ($script:profiles.Count) {
    $script:activeProfile = @($script:profiles | Where-Object Name -EQ $activeName)[0]
    if (-not $script:activeProfile) { $script:activeProfile = $script:profiles[0] }
} else {
    # nothing saved yet: one demo router per platform (saved only when you save your profiles)
    foreach ($r in (New-DemoProfile)) { $script:profiles.Add($r) }
    $script:activeProfile = $script:profiles[0]
}
Update-ProfileList
Set-Busy $false
Set-ConnectionBadge 'Busy' 'CONNECTING'
Reset-Dashboard
$labelStatusRight.Text = 'PS {0}.{1}  |  Ready' -f $PSVersionTable.PSVersion.Major, $PSVersionTable.PSVersion.Minor
#endregion
` /*ROUTER_MAIN_SCRIPT:end*/, { Opened: 'formRouterDns_Opened', Closed: 'formRouterDns_Closed' });

        const profiles = project('formProfiles', { Title: 'Router connection profiles', Width: 640, Height: 428, CanResize: false, CanMinimize: false, CanMaximize: false, ShowInTaskbar: false }, [
          heading('labelSavedRouters', 16, 16, 190, 'SAVED ROUTERS'),
          ctl('ListBox', 'listProfiles', 16, 40, 190, 330, {}, { events: { SelectionChanged: 'listProfiles_SelectionChanged' } }),
          ctl('Button', 'buttonNewProfile', 16, 380, 91, 32, { Content: '+ New' }, { events: { Click: 'buttonNewProfile_Click' } }),
          ctl('Button', 'buttonDeleteProfile', 115, 380, 91, 32, { Content: 'Delete' }, { events: { Click: 'buttonDeleteProfile_Click' } }),
          heading('labelConnectionSettings', 224, 16, 400, 'SSH CONNECTION SETTINGS'),
          caption('labelProfileName', 224, 42, 400, 'Profile name'),
          ctl('TextBox', 'textProfileName', 224, 60, 400, 32, { Watermark: 'My router' }),
          caption('labelRouterHost', 224, 100, 280, 'Router IP address or host name (required)'),
          ctl('TextBox', 'textRouterHost', 224, 118, 280, 32, { Watermark: '192.168.1.1' }),
          caption('labelPort', 516, 100, 108, 'SSH port'),
          ctl('NumericUpDown', 'numericPort', 516, 118, 108, 32, { Value: 22, Minimum: 1, Maximum: 65535, FormatString: '0' }),
          caption('labelRouterUser', 224, 158, 280, 'SSH user (root, admin, ...)'),
          ctl('TextBox', 'textRouterUser', 224, 176, 280, 32, { Watermark: 'root' }),
          caption('labelTimeout', 516, 158, 108, 'Timeout (s)'),
          ctl('NumericUpDown', 'numericTimeout', 516, 176, 108, 32, { Value: 18, Minimum: 5, Maximum: 120, FormatString: '0' }),
          caption('labelKeyPath', 224, 216, 400, 'Private key file (empty: ssh-agent or ~/.ssh/config)'),
          ctl('TextBox', 'textKeyPath', 224, 234, 300, 32, { Watermark: 'C:\\Users\\you\\.ssh\\id_ed25519' }),
          ctl('Button', 'buttonBrowseKey', 532, 234, 92, 32, { Content: 'Browse...' }, { events: { Click: 'buttonBrowseKey_Click' } }),
          ctl('CheckBox', 'checkSudo', 224, 276, 400, 32, { Content: "Run the probe with 'sudo -n sh -s' (non-root users)" }),
          text('labelDialogHint', 224, 310, 400, 32, 'Demo hosts (sample data, no SSH): demo-openwrt, -glinet, -merlin, -tomato, -ddwrt, -unifi, -pfsense, -opnsense', { FontSize: 12, Opacity: 0.75, TextWrapping: 'Wrap' }),
          caption('labelDialogError', 224, 348, 400, '', { Foreground: '#DC2626', Opacity: 1, TextWrapping: 'Wrap', FontWeight: 'SemiBold' }),
          ctl('Button', 'buttonDialogCancel', 388, 380, 88, 32, { Content: 'Cancel', IsCancel: true }, { events: { Click: 'buttonDialogCancel_Click' } }),
          ctl('Button', 'buttonDialogSave', 484, 380, 140, 32, { Content: 'Save & connect', Classes: 'accent', IsDefault: true }, { events: { Click: 'buttonDialogSave_Click' } }),
        ], /*ROUTER_DIALOG_SCRIPT:start*/ String.raw`# Router profiles dialog: formRouterDns opens it with Show-formProfiles (Profiles button).
# It runs inside that function, so it can use the dashboard's functions and $script: data.
# It edits copies of the profiles; Save & connect puts the list and the chosen profile in
# $script:dialogResult and closes with OK. Cancel or X leaves everything unchanged.
$dlg = @{ Index = -1; Items = [System.Collections.Generic.List[object]]::new() }
foreach ($p in $script:profiles) { $dlg.Items.Add((Copy-RouterProfile $p)) }
$start = [Math]::Max(0, $script:profiles.IndexOf($script:activeProfile))
if ($script:themeVariant) { $formProfiles.RequestedThemeVariant = $script:themeVariant }

function Write-ProfileField($Router) {
    $textProfileName.Text = $Router.Name
    $textRouterHost.Text = $Router.RouterHost
    $numericPort.Value = $Router.RouterPort
    $textRouterUser.Text = $Router.RouterUser
    $numericTimeout.Value = $Router.TimeoutSeconds
    $textKeyPath.Text = $Router.SshKeyPath
    $checkSudo.IsChecked = $Router.UseSudo
}

# Stores the fields in the profile that is being edited.
function Read-ProfileField {
    if ($dlg.Index -lt 0) { return }
    $r = $dlg.Items[$dlg.Index]
    $r.RouterHost = "$($textRouterHost.Text)".Trim()
    $r.Name = "$($textProfileName.Text)".Trim()
    if (-not $r.Name) { $r.Name = if ($r.RouterHost) { $r.RouterHost } else { 'My router' } }
    $r.RouterUser = "$($textRouterUser.Text)".Trim()
    if (-not $r.RouterUser) { $r.RouterUser = 'root' }
    $port = $numericPort.Value
    $r.RouterPort = if ($port -ge 1 -and $port -le 65535) { [int]$port } else { 22 }
    $timeout = $numericTimeout.Value
    $r.TimeoutSeconds = if ($timeout -ge 5 -and $timeout -le 120) { [int]$timeout } else { 18 }
    $r.SshKeyPath = "$($textKeyPath.Text)".Trim()
    $r.UseSudo = [bool]$checkSudo.IsChecked
}

function Show-ProfileList([int]$Select) {
    $listProfiles.Items.Clear()
    foreach ($r in $dlg.Items) { [void]$listProfiles.Items.Add($r.Name) }
    $dlg.Index = $Select
    $listProfiles.SelectedIndex = $Select
    Write-ProfileField $dlg.Items[$Select]
    $buttonDeleteProfile.IsEnabled = $dlg.Items.Count -gt 1
    $labelDialogError.Text = ''
}

$listProfiles_SelectionChanged = {
    param ($argumentList, $s, $e)
    # Show-ProfileList changes the selection too: only react to another profile
    $i = $listProfiles.SelectedIndex
    if ($i -lt 0 -or $i -eq $dlg.Index -or $i -ge $dlg.Items.Count) { return }
    Read-ProfileField
    Show-ProfileList $i
}

$buttonNewProfile_Click = {
    param ($argumentList, $s, $e)
    Read-ProfileField
    $dlg.Items.Add((New-RouterProfile 'New router'))
    Show-ProfileList ($dlg.Items.Count - 1)
}

$buttonDeleteProfile_Click = {
    param ($argumentList, $s, $e)
    if ($dlg.Items.Count -le 1) { return }
    $dlg.Items.RemoveAt($dlg.Index)
    $dlg.Index = -1
    Show-ProfileList 0
}

$buttonBrowseKey_Click = {
    param ($argumentList, $s, $e)
    $options = [GliderUI.Avalonia.Platform.Storage.FilePickerOpenOptions]::new()
    $options.Title = 'Select an SSH private key'
    $files = $formProfiles.StorageProvider.OpenFilePickerAsync($options).WaitForCompleted()
    foreach ($file in $files) {
        $textKeyPath.Text = $file.Path.LocalPath
        break
    }
}

$buttonDialogSave_Click = {
    param ($argumentList, $s, $e)
    Read-ProfileField
    $chosen = $dlg.Items[$dlg.Index]
    $problem = Test-RouterProfile $chosen
    if ($problem) {
        $labelDialogError.Text = $problem
        return
    }
    # keep the profiles that have a host, with unique names (the profile list shows names)
    $keep = [System.Collections.Generic.List[object]]::new()
    $names = @{}
    foreach ($r in $dlg.Items) {
        if (-not $r.RouterHost) { continue }
        $base = $r.Name
        $n = 2
        while ($names.ContainsKey($r.Name)) {
            $r.Name = '{0} ({1})' -f $base, $n
            $n++
        }
        $names[$r.Name] = $true
        $keep.Add($r)
    }
    $script:dialogResult = @{ Profiles = $keep; Active = $chosen }
    Close-Dialog 'OK'
}

$buttonDialogCancel_Click = {
    param ($argumentList, $s, $e)
    Close-Dialog 'Cancel'
}

if (-not $dlg.Items.Count) { $dlg.Items.Add((New-RouterProfile)) }
Show-ProfileList ([Math]::Min($start, $dlg.Items.Count - 1))
` /*ROUTER_DIALOG_SCRIPT:end*/);

        const p = multi(main, profiles);
        p.layout = 2; // laid out with the Fluent2 container sizes
        return p;
      },
    },
  ];

  // The examples were laid out with the Fluent (GliderUI 0.5) container sizes; upgradeLayout keeps
  // their generated margins with the Fluent2 sizes. Applied to every entry, however it is declared.
  GC.EXAMPLES.forEach((e) => {
    const build = e.build;
    e.build = () => GC.upgradeLayout(build());
  });
})();
