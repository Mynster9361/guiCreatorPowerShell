/* GUI Creator - XAML and PowerShell (GliderUI) code generation */
(function () {
  'use strict';
  const GC = (window.GC = window.GC || {});

  /** GliderUI is the work of mdgrs-mei; GUI Creator only generates scripts for it. */
  GC.CREDITS = {
    author: 'mdgrs-mei',
    authorUrl: 'https://github.com/mdgrs-mei',
    gliderUrl: 'https://github.com/mdgrs-mei/GliderUI',
    video: 'https://www.youtube.com/watch?v=ZeLMIPD68ZU',
    videoTitle: 'Building Cross-Platform GUIs with PowerShell and GliderUI',
    // GUI Creator itself (clone it to get the local launcher for F5 runs)
    repo: 'https://github.com/Mynster9361/guiCreatorPowerShell',
    repoZip: 'https://github.com/Mynster9361/guiCreatorPowerShell/archive/refs/heads/main.zip',
  };

  GC.xattr = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/\r?\n/g, '&#10;');

  const fmt = (v) => (v === true ? 'True' : v === false ? 'False' : String(v));

  /** Should a property value be written out (i.e. differs from the default)? */
  function shouldEmit(prop, v) {
    if (v === undefined || v === null || v === '') return false;
    if (prop.forceEmit) return true;
    if (prop.type === 'number') return prop.def === '' || Number(v) !== Number(prop.def);
    return v !== prop.def;
  }
  GC.shouldEmit = shouldEmit;

  const psStr = (s) => "'" + String(s).replace(/'/g, "''") + "'";
  const psVal = (prop, v) => (prop.type === 'number' ? String(Number(v)) : prop.type === 'bool' ? (v ? '$true' : '$false') : psStr(v));

  /* ---------------------------------------------------------------- layout
   * Controls are placed in a single-cell Grid using Margin + alignment instead of
   * Canvas.Left/Top. With the default anchor (Top, Left) this is identical to absolute
   * positioning; other anchors make controls move or stretch when the window resizes,
   * like the Anchor property in WinForms / PowerShell Studio. */
  GC.MENU_HEIGHT = 32;
  GC.anchors = (n) => {
    const s = String((n.props && n.props.Anchor) || 'Top, Left');
    return { T: /top/i.test(s), B: /bottom/i.test(s), L: /left/i.test(s), R: /right/i.test(s) };
  };
  GC.anchorText = (a) => ['Top', 'Bottom', 'Left', 'Right'].filter((k) => a[k[0]]).join(', ') || 'None';

  /** Inner size of a container slot (matches the designer's drawing of each container).
      GroupBox and TabControl use the Fluent2 theme of GliderUI 0.6+ (measured in real windows):
      - GroupBox: border 1 + padding 12 on every side, then a 16px SemiBold header (20px high) and a
        12px gap. Content starts at 13,45, or at 13,25 when there is no Header (the gap stays).
      - TabControl: a 41px tab strip (header 1+10+19+7+1, plus a 2px margin), no padding. */
  GC.slotSize = (owner, doc) => {
    if (owner.id === 'form') return [num(owner.props.Width, 640), num(owner.props.Height, 420) - (doc && doc.menu ? GC.MENU_HEIGHT : 0)];
    if (owner.type === 'Border') {
      const bt = num(String(owner.props.BorderThickness).split(/[ ,]+/)[0], 0);
      return [owner.w - 2 * bt, owner.h - 2 * bt];
    }
    if (owner.type === 'GroupBox') return [owner.w - 26, owner.h - (owner.props.Header ? 58 : 38)];
    if (owner.type === 'TabControl') return [owner.w, owner.h - 41];
    return [owner.w, owner.h];
  };
  const num = (v, d) => (v === '' || v == null || isNaN(Number(v)) ? d : Number(v));

  /** Projects without `layout: 2` were designed with the Fluent (GliderUI 0.5) container sizes.
      Moves or resizes the children of GroupBoxes and TabControls so every generated Margin stays the
      same: right/bottom-anchored children keep their distance to the far edge, stretched ones keep
      both, centered ones keep their offset. Works on any project shape; safe to call twice. */
  GC.upgradeLayout = (project) => {
    if (!project || project.layout >= 2) return project;
    const oldSlot = (n, w, h) => {
      if (n.type === 'GroupBox') return [w - 18, h - 42];
      if (n.type === 'TabControl') return [w, h - 48];
      return GC.slotSize(Object.assign({}, n, { w, h }));
    };
    const walk = (n, oldW, oldH) => {
      if (!n.slots) return;
      let dw = 0;
      let dh = 0;
      if (n.id !== 'form') {
        const [ow, oh] = oldSlot(n, oldW, oldH);
        const [nw, nh] = GC.slotSize(n);
        dw = nw - ow;
        dh = nh - oh;
      }
      n.slots.forEach((slot) =>
        (slot || []).forEach((c) => {
          const [cw, ch] = [c.w, c.h];
          const a = GC.anchors(c);
          if (a.L && a.R) c.w = Math.max(8, c.w + dw);
          else if (a.R) c.x += dw;
          else if (!a.L) c.x += dw / 2;
          if (a.T && a.B) c.h = Math.max(8, c.h + dh);
          else if (a.B) c.y += dh;
          else if (!a.T) c.y += dh / 2;
          walk(c, cw, ch);
        })
      );
    };
    GC.formsOf(project).forEach((d) => walk(d.form, 0, 0));
    project.layout = 2;
    return project;
  };

  /** Alignment, Margin and size attributes for a control inside a W x H container. */
  function layoutAttrs(n, W, H) {
    const a = GC.anchors(n);
    const axis = (lo, hi, pos, size, total) => {
      // returns [alignment, marginLow, marginHigh, keepSize]
      if (lo && hi) return ['Stretch', pos, total - pos - size, false];
      if (hi) return [null, 0, total - pos - size, true];
      if (lo) return [null, pos, 0, true];
      const d = total - 2 * pos - size; // centered: keep the same position at design size
      return ['Center', d < 0 ? -d : 0, d > 0 ? d : 0, true];
    };
    const [ha, ml, mr, keepW] = axis(a.L, a.R, n.x, n.w, W);
    const [va, mt, mb, keepH] = axis(a.T, a.B, n.y, n.h, H);
    const r = Math.round;
    return [
      `HorizontalAlignment="${ha || (a.R ? 'Right' : 'Left')}"`,
      `VerticalAlignment="${va || (a.B ? 'Bottom' : 'Top')}"`,
      `Margin="${r(ml)},${r(mt)},${r(mr)},${r(mb)}"`,
    ]
      .concat(keepW ? [`Width="${n.w}"`] : [])
      .concat(keepH ? [`Height="${n.h}"`] : []);
  }

  function genNode(n, ind, out, W, H) {
    const t = GC.TYPES[n.type];
    const layout = layoutAttrs(n, W, H);
    if (n.type === 'TabControl') {
      // The TabControl template copies HorizontalAlignment/VerticalAlignment onto its inner Border
      // (Fluent and Fluent2), so a Left/Top-aligned TabControl shrinks the tab content to the size of
      // the tab headers and Bottom/Right anchors inside a tab break. A Panel takes the Anchor layout
      // and the TabControl stretches inside it.
      out.push(`${ind}<Panel ${layout.join(' ')}>`);
      genElement(n, t, [`x:Name="${n.name}"`], ind + '    ', out);
      out.push(`${ind}</Panel>`);
      return;
    }
    genElement(n, t, [`x:Name="${n.name}"`].concat(layout), ind, out);
  }

  function genElement(n, t, attrs, ind, out) {
    GC.propsFor(n.type).forEach((p) => {
      if (p.noXaml || p.post) return;
      const v = n.props[p.key];
      if (shouldEmit(p, v)) attrs.push(`${p.xaml || p.key}="${GC.xattr(fmt(v))}"`);
    });
    const el = t.element || n.type;
    const head = `${ind}<${el} ${attrs.join(' ')}`;
    const inner = [];
    const ci = ind + '    ';
    const [sw, sh] = t.container ? GC.slotSize(n) : [0, 0];
    if (t.xamlChildren) inner.push(...t.xamlChildren(n, ci));
    if (n.type === 'TabControl') {
      const tabs = GC.lines(n.props.Tabs);
      tabs.forEach((hdr, i) => {
        inner.push(`${ci}<TabItem Header="${GC.xattr(hdr)}">`);
        genPanel(n.slots[i] || [], ci + '    ', inner, sw, sh);
        inner.push(`${ci}</TabItem>`);
      });
    } else if (n.type === 'Pages') {
      // One Grid per page inside a Panel; only the start page is visible.
      const pages = GC.lines(n.props.Pages);
      const start = startPage(n);
      pages.forEach((title, i) => {
        inner.push(`${ci}<!-- Page ${i + 1}: ${title.replace(/--/g, '- -')} -->`);
        genPanel(n.slots[i] || [], ci, inner, sw, sh, `x:Name="${pageName(n, i)}"${i === start ? '' : ' IsVisible="False"'}`);
      });
    } else if (t.container) {
      genPanel(n.slots[0], ci, inner, sw, sh);
    }
    if (inner.length) {
      out.push(head + '>');
      out.push(...inner);
      out.push(`${ind}</${el}>`);
    } else out.push(head + ' />');
  }

  const pageName = (n, i) => `${n.name}_Page${i + 1}`;
  const startPage = (n) => Math.min(Math.max(0, Math.round(Number(n.props.StartPage) || 0)), Math.max(0, GC.lines(n.props.Pages).length - 1));

  function genPanel(children, ind, out, W, H, attrs) {
    const a = attrs ? ' ' + attrs : '';
    if (!children.length) {
      out.push(`${ind}<Grid${a} />`);
      return;
    }
    out.push(`${ind}<Grid${a}>`);
    children.forEach((c) => genNode(c, ind + '    ', out, W, H));
    out.push(`${ind}</Grid>`);
  }

  function genMenuItems(items, ind, out) {
    items.forEach((it) => {
      if (it.sep) return out.push(`${ind}<Separator />`);
      const head = `${ind}<MenuItem x:Name="${it.name}" Header="${GC.xattr(it.label)}"`;
      if (!it.children.length) return out.push(head + ' />');
      out.push(head + '>');
      genMenuItems(it.children, ind + '    ', out);
      out.push(`${ind}</MenuItem>`);
    });
  }

  GC.genXaml = function (doc) {
    const f = doc.form;
    const out = [];
    const attrs = ['xmlns="https://github.com/avaloniaui"', 'xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"'];
    GC.FORM_PROPS.forEach((p) => {
      if (p.noXaml) return; // script settings such as GliderUISetup
      const v = f.props[p.key];
      if (shouldEmit(p, v)) attrs.push(`${p.key}="${GC.xattr(fmt(v))}"`);
    });
    out.push(`<Window ${attrs.join('\n        ')}>`);
    const [W, H] = GC.slotSize(f, doc);
    if (doc.menu) {
      out.push('    <DockPanel>');
      out.push(`        <Menu x:Name="${doc.menu.name}" DockPanel.Dock="Top" Height="${GC.MENU_HEIGHT}">`);
      genMenuItems(GC.parseMenu(doc.menu.props.Items), '            ', out);
      out.push('        </Menu>');
      genPanel(f.slots[0], '        ', out, W, H);
      out.push('    </DockPanel>');
    } else {
      genPanel(f.slots[0], '    ', out, W, H);
    }
    out.push('</Window>');
    return out.join('\n');
  };

  /** Every named control in document order. */
  GC.allControls = function (project) {
    const out = [];
    (function walk(node) {
      (node.slots || []).forEach((list) => list.forEach((c) => (out.push(c), walk(c))));
    })(project.form);
    return out;
  };

  /** List of { target, event, handler } bindings. */
  GC.bindings = function (project) {
    const b = [];
    const f = project.form;
    Object.entries(f.events).forEach(([e, hnd]) => hnd && b.push({ target: f.name, event: e, handler: hnd, node: f }));
    if (project.menu) {
      const names = new Set(GC.menuLeaves(GC.parseMenu(project.menu.props.Items)).map((i) => i.name));
      Object.entries(project.menu.events).forEach(([item, hnd]) => hnd && names.has(item) && b.push({ target: item, event: 'Click', handler: hnd, node: project.menu }));
    }
    GC.allControls(project).forEach((c) => Object.entries(c.events).forEach(([e, hnd]) => hnd && b.push({ target: c.name, event: e, handler: hnd, node: c })));
    return b;
  };

  /** Names a control or form must not use: PowerShell automatic variables, the event handler
   *  parameters ($argumentList, $s, $e), dialog parameters and names the generated code uses. */
  GC.RESERVED_NAMES = new Set(
    [
      'args', 'input', 'this', 'PSItem', 'error', 'host', 'home', 'PID', 'PWD', 'null', 'true', 'false', 'matches', 'LASTEXITCODE',
      'MyInvocation', 'profile', 'PSVersionTable', 'PSCmdlet', 'PSBoundParameters', 'ExecutionContext', 'sender', 'event', 'EventArgs',
      'EventSubscriber', 'foreach', 'switch', 'OFS', 'ShellId', 'StackTrace', 'PSScriptRoot', 'PSCommandPath', 'PSCulture', 'PSUICulture',
      'NestedPromptLevel', 'PSEdition', 'IsCoreCLR', 'IsLinux', 'IsMacOS', 'IsWindows', 'PSStyle', 'PSHOME', 'ConsoleFileName',
      'ErrorActionPreference', 'WarningPreference', 'VerbosePreference', 'DebugPreference', 'ProgressPreference', 'ConfirmPreference',
      'InformationPreference', 'WhatIfPreference', 'OutputEncoding', 'PSDefaultParameterValues', 'PSEmailServer', 'PSSessionOption',
      'argumentList', 's', 'e', 'Owner', 'Values', 'Result',
    ].map((n) => n.toLowerCase())
  );
  /** Why a name cannot be used, or '' when it is fine. */
  GC.nameProblem = (name) => {
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) return 'Names must start with a letter or _ and contain only letters, digits and _';
    if (GC.RESERVED_NAMES.has(name.toLowerCase())) return `"${name}" is a PowerShell automatic variable or used by event handlers ($${name}); pick another name`;
    if (/^__/.test(name)) return 'Names starting with __ are reserved for generated code';
    return '';
  };

  /** A handler counts as defined once the variable is assigned: a script block, an [EventCallback] or anything else. */
  GC.handlerRegex = (name) => new RegExp('^[ \\t]*\\$(?:script:)?' + name.replace(/[^A-Za-z0-9_]/g, '') + '\\s*=(?!=)', 'mi');

  GC.encodeProject = function (project) {
    const bytes = new TextEncoder().encode(JSON.stringify(project));
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin).replace(/.{1,100}/g, '$&\n').trimEnd();
  };
  GC.decodeProject = function (b64) {
    const bin = atob(b64.replace(/\s+/g, ''));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  };
  GC.extractProjectFromScript = function (text) {
    const m = text.match(/<#\s*GUICREATOR-PROJECT\s*([\s\S]*?)#>/);
    return m ? GC.decodeProject(m[1]) : null;
  };

  /** All forms of a project (also accepts an old single-form project). */
  GC.formsOf = (project) => project.forms || [project];

  /** Variable names to fetch with FindControl, in document order. */
  function controlNames(doc) {
    const names = [];
    GC.allControls(doc).forEach((c) => {
      names.push(c.name);
      if (c.type === 'Pages') GC.lines(c.props.Pages).forEach((_, i) => names.push(pageName(c, i)));
    });
    if (doc.menu) {
      names.push(doc.menu.name);
      GC.menuLeaves(GC.parseMenu(doc.menu.props.Items)).forEach((i) => names.push(i.name));
    }
    return names;
  }

  /** XAML here-string, Parse() and FindControl lines for one form. */
  function genFormLoad(doc, ind, L) {
    const f = doc.form;
    const fv = '$' + f.name;
    L.push(`${ind}$${f.name}Xaml = @'`);
    L.push(GC.genXaml(doc));
    L.push(`'@`); // must stay at column 0
    L.push(`${ind}${fv} = [AvaloniaRuntimeXamlLoader]::Parse($${f.name}Xaml, $null)`);
    const icon = GC.windowIcon(f);
    if (icon.kind === 'logo') L.push(`${ind}Set-WindowIcon ${fv}`);
    if (icon.kind === 'file') L.push(`${ind}Set-WindowIcon ${fv} ${psStr(icon.path)}`);
    const names = controlNames(doc);
    const width = Math.max(0, ...names.map((n) => n.length));
    names.forEach((n) => L.push(`${ind}$${n.padEnd(width)} = ${fv}.FindControl('${n}')`));
    // Properties that must be applied after the items exist (e.g. SelectedIndex)
    GC.allControls(doc).forEach((c) =>
      GC.propsFor(c.type).forEach((p) => {
        if (p.post && shouldEmit(p, c.props[p.key])) L.push(`${ind}$${c.name}.${p.key} = ${psVal(p, c.props[p.key])}`);
      })
    );
  }

  function genScriptRegion(doc, L) {
    L.push(`#region Script - ${doc.form.name}`);
    L.push(String(doc.script || '').replace(/\s+$/, ''));
    L.push('#endregion');
  }

  function genWiring(doc, ind, L) {
    const b = GC.bindings(doc);
    if (!b.length) return;
    L.push(`${ind}#region Event wiring - ${doc.form.name}`);
    b.forEach((x) => L.push(`${ind}$${x.target}.Add${x.event}($${x.handler})`));
    L.push(`${ind}#endregion`);
  }

  /** Controls a dialog accepts in -Values and returns in its result. */
  GC.dialogValues = (doc) =>
    GC.allControls(doc)
      .filter((c) => GC.TYPES[c.type].valueProp)
      .map((c) => ({ name: c.name, prop: GC.TYPES[c.type].valueProp, inputOnly: !!GC.TYPES[c.type].valueInputOnly }));

  function genDialog(doc, L, ownerName) {
    const name = doc.form.name;
    const fv = '$' + name;
    const vals = GC.dialogValues(doc);
    const outs = vals.filter((v) => !v.inputOnly);
    L.push(`#region Dialog - ${name}`);
    L.push(`function Show-${name} {`);
    L.push('    <#');
    L.push('    .SYNOPSIS');
    L.push(`        Shows the "${doc.form.props.Title || name}" dialog and waits until it is closed.`);
    L.push('    .OUTPUTS');
    L.push(`        An object with DialogResult (the value passed to Close-Dialog, $null if closed with X)${outs.length ? ' and:' : '.'}`);
    outs.forEach((v) => L.push(`            ${v.name} (${v.prop})`));
    L.push('    .EXAMPLE');
    const sample = outs[0] || vals[0];
    L.push(`        $result = Show-${name} -Owner $${ownerName}${sample ? ` -Values @{ ${sample.name} = ... }` : ''}`);
    L.push(`        if ($result.DialogResult -eq 'OK') { ... }`);
    L.push('    #>');
    L.push('    param (');
    L.push('        # Window that is disabled while the dialog is open.');
    L.push('        $Owner,');
    L.push('        # Initial values: @{ controlName = value } (sets Text, IsChecked, SelectedIndex, Value, ...).');
    L.push('        [hashtable]$Values = @{}');
    L.push('    )');
    L.push('');
    genFormLoad(doc, '    ', L);
    L.push('');
    L.push(`    $__valueProperty = [ordered]@{${vals.map((v) => ` ${v.name} = '${v.prop}'`).join(';')}${vals.length ? ' ' : ''}}`);
    L.push(`    $__outputs = @(${outs.map((v) => `'${v.name}'`).join(', ')})`);
    L.push('    $__dialog = @{ DialogResult = $null }');
    L.push('    # Close-Dialog <result> closes this dialog and sets DialogResult.');
    L.push(`    function Close-Dialog ($Result) { $__dialog.DialogResult = $Result; ${fv}.Close() }`);
    L.push('    foreach ($__key in $Values.Keys) {');
    L.push("        if (-not $__valueProperty.Contains($__key)) { throw \"Show-" + name + ": unknown control '$__key' in -Values\" }");
    L.push('        (Get-Variable -Name $__key -ValueOnly).($__valueProperty[$__key]) = $Values[$__key]');
    L.push('    }');
    L.push('');
    genScriptRegion(doc, L);
    L.push('');
    genWiring(doc, '    ', L);
    L.push('');
    L.push('    if ($Owner) { $Owner.IsEnabled = $false }');
    L.push(`    ${fv}.Show()`);
    L.push(`    ${fv}.WaitForClosed()`);
    L.push('    if ($Owner) { $Owner.IsEnabled = $true }');
    L.push('');
    L.push('    $__result = [ordered]@{ DialogResult = $__dialog.DialogResult }');
    L.push('    foreach ($__key in $__outputs) { $__result[$__key] = (Get-Variable -Name $__key -ValueOnly).($__valueProperty[$__key]) }');
    L.push('    [pscustomobject]$__result');
    L.push('}');
    L.push('#endregion');
  }

  /* Makes sure GliderUI can run before the window is built. GliderUI starts its own server
     process when a window is created, so nothing has to be started; the module and the
     server package of the same version (Install-GLIServer, GliderUI 0.5+) must be installed.
     The designer's layout matches the Fluent2 theme of GliderUI 0.6+, and before 0.7.2 an event
     that bubbles to a handled container crashed the server, so older versions are updated (or
     rejected with CheckOnly). Keep GC.GLIDERUI_MIN and $minimumGliderUI in Start-GuiCreator.ps1
     the same. */
  GC.GLIDERUI_MIN = '0.8.0';
  const GLIDERUI_SETUP = [
    '#region GliderUI setup - generated by GUI Creator',
    'function Initialize-GliderUI {',
    '    <#',
    '    .SYNOPSIS',
    `        Makes sure GliderUI ${GC.GLIDERUI_MIN} or later and its server are installed, then imports GliderUI.`,
    '    .PARAMETER Install',
    '        Install or update what is missing for the current user (no admin needed) instead of stopping.',
    '    #>',
    '    param ([switch]$Install)',
    `    $minimum = [version]'${GC.GLIDERUI_MIN}'   # Fluent2 layout; bubbling events no longer crash the server`,
    '    $findModule = { Get-Module -ListAvailable -Name GliderUI | Where-Object Version -GE $minimum | Sort-Object Version -Descending | Select-Object -First 1 }',
    '    $module = & $findModule',
    '    if (-not $module) {',
    '        $old = Get-Module -ListAvailable -Name GliderUI | Sort-Object Version -Descending | Select-Object -First 1',
    "        $why = if ($old) { \"GliderUI $($old.Version) is installed, but this script needs $minimum or later.\" } else { 'GliderUI is not installed.' }",
    '        if (-not $Install) { throw "$why Run: Install-PSResource -Name GliderUI; Install-GLIServer" }',
    '        Write-Host "$why Installing the latest GliderUI for the current user..."',
    '        Install-PSResource -Name GliderUI -Version "[$minimum,)" -Scope CurrentUser -TrustRepository -ErrorAction Stop',
    '        $module = & $findModule',
    "        if (-not $module) { throw 'GliderUI could not be installed.' }",
    '    }',
    '    # GliderUI 0.5+ installs its server separately (Install-GLIServer); older versions include it.',
    "    $hasServerCommand = $module.ExportedCommands.ContainsKey('Install-GLIServer')",
    "    $server = Get-Module -ListAvailable -Name 'GliderUI.Server.*' | Where-Object Version -EQ $module.Version",
    '    if ($hasServerCommand -and -not $server) {',
    '        if (-not $Install) { throw "The GliderUI server for GliderUI $($module.Version) is not installed. Run: Install-GLIServer" }',
    '        Write-Host "Installing the GliderUI server $($module.Version) for the current user (first run only)..."',
    '        # Installed from a separate pwsh: GliderUI only finds a server that existed when it was imported.',
    '        $pwsh = (Get-Process -Id $PID).Path',
    "        & $pwsh -NoProfile -NonInteractive -Command \"`$WarningPreference = 'SilentlyContinue'; Import-Module '$($module.Path)'; Install-GLIServer -Scope CurrentUser -TrustRepository -ErrorAction Stop | Out-Null\"",
    "        if ($LASTEXITCODE) { throw 'The GliderUI server could not be installed. Run: Install-GLIServer' }",
    '    }',
    '    $loaded = Get-Module GliderUI',
    '    if ($loaded -and $loaded.Version -lt $minimum) {',
    '        throw "GliderUI $($loaded.Version) is already loaded in this PowerShell session. Start a new session to use $minimum or later."',
    '    }',
    '    if (-not $loaded) {',
    '        Import-Module $module.Path -ErrorAction Stop',
    '    }',
    '}',
  ];

  const PAGE_HELPERS = [
    '#region Page helpers - generated by GUI Creator',
    'function Get-Page {',
    '    <# Returns the index of the visible page of a Pages container. #>',
    '    param ($Pages)',
    '    $i = 0',
    '    foreach ($page in $Pages.Children) {',
    '        if ($page.IsVisible) { return $i }',
    '        $i++',
    '    }',
    '    -1',
    '}',
    '',
    'function Set-Page {',
    '    <# Shows one page of a Pages container: Set-Page $pages1 -Index 2 / -Next / -Previous #>',
    '    param ($Pages, [int]$Index = 0, [switch]$Next, [switch]$Previous)',
    '    $list = @(foreach ($page in $Pages.Children) { $page })',
    '    if ($Next -or $Previous) {',
    '        $current = [Math]::Max(0, (Get-Page $Pages))',
    '        $Index = if ($Next) { $current + 1 } else { $current - 1 }',
    '    }',
    '    $Index = [Math]::Min([Math]::Max($Index, 0), $list.Count - 1)',
    '    for ($i = 0; $i -lt $list.Count; $i++) { $list[$i].IsVisible = ($i -eq $Index) }',
    '}',
    '#endregion',
  ];

  /* Window icon (title bar and taskbar). Avalonia loads a window icon only from a file (.png or
     .ico; not SVG or inline data), so a script carries the GliderUI logo (img/gliderui-icon-64.png)
     as base64, and Set-WindowIcon writes it to the temp folder before it sets Window.Icon.
     Checked in GliderUI 0.6.0: the title bar and WM_GETICON (taskbar, Alt+Tab) show it. */
  GC.GLIDERUI_ICON = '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';

  /** What a form's Icon property means: { kind: 'logo' } (also empty or missing: older designs),
   *  { kind: 'none' } or { kind: 'file', path }. */
  GC.windowIcon = (form) => {
    const v = String(form.props.Icon == null ? '' : form.props.Icon).trim();
    if (!v || /^gliderui$/i.test(v)) return { kind: 'logo' };
    if (/^none$/i.test(v)) return { kind: 'none' };
    return { kind: 'file', path: v };
  };

  function genIconHelper(withLogo) {
    const L = ['#region Window icon - generated by GUI Creator'];
    if (withLogo) {
      L.push(`# The GliderUI logo by ${GC.CREDITS.author} (64x64 PNG, base64)`);
      L.push("$__gliderUILogo = @'", ...GC.GLIDERUI_ICON.match(/.{1,100}/g), "'@");
    }
    L.push(
      'function Set-WindowIcon {',
      '    <#',
      '    .SYNOPSIS',
      '        Sets the title bar and taskbar icon of a window. Avalonia loads window icons only from files.',
      '    .PARAMETER Path',
      `        A .png or .ico file; a relative path starts at the script's folder.${withLogo ? ' Without it: the GliderUI logo.' : ''}`,
      '    #>',
      '    param ($Window, [string]$Path)',
      '    try {'
    );
    if (withLogo) {
      L.push(
        '        if (-not $Path) {',
        '            $bytes = [Convert]::FromBase64String($__gliderUILogo)',
        "            $Path = Join-Path ([IO.Path]::GetTempPath()) 'GliderUI-logo-64.png'",
        '            if (-not (Test-Path -LiteralPath $Path) -or [Convert]::ToBase64String([IO.File]::ReadAllBytes($Path)) -cne [Convert]::ToBase64String($bytes)) {',
        '                [IO.File]::WriteAllBytes($Path, $bytes)',
        '            }',
        '        }'
      );
    }
    L.push(
      '        if (-not [IO.Path]::IsPathRooted($Path) -and $PSScriptRoot) { $Path = Join-Path $PSScriptRoot $Path }',
      "        if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) { throw \"'$Path' was not found\" }",
      '        $Window.Icon = [WindowIcon]::new($Path)',
      '    } catch {',
      '        Write-Warning "Could not set the window icon: $($_.Exception.Message)"',
      '    }',
      '}',
      '#endregion'
    );
    return L;
  }

  GC.genScript = function (project, opts) {
    opts = Object.assign({ embed: true }, opts);
    const forms = GC.formsOf(project);
    const main = forms[0];
    const f = main.form;
    const fv = '$' + f.name;
    const L = [];
    L.push('<#');
    L.push('.SYNOPSIS');
    L.push('    ' + (f.props.Title || f.name));
    L.push('.NOTES');
    L.push(`    Generated by GUI Creator (${GC.CREDITS.repo})`);
    L.push(`    for GliderUI by ${GC.CREDITS.author} (${GC.CREDITS.gliderUrl})`);
    L.push(`    Learn GliderUI: "${GC.CREDITS.videoTitle}" (PowerShell Wednesday) ${GC.CREDITS.video}`);
    L.push('    Requires PowerShell 7.4+ and the GliderUI module:');
    L.push('        Install-PSResource -Name GliderUI');
    L.push('        Install-GLIServer');
    L.push('#>');
    L.push('#Requires -Version 7.4');
    L.push('using namespace GliderUI');
    L.push('using namespace GliderUI.Avalonia');
    L.push('using namespace GliderUI.Avalonia.Controls');
    L.push('using namespace GliderUI.Avalonia.Media');
    L.push('using namespace GliderUI.Avalonia.Markup.Xaml');
    L.push('');
    const setup = f.props.GliderUISetup || 'InstallIfMissing';
    if (setup === 'ImportOnly') {
      L.push('if (-not (Get-Module GliderUI)) {');
      L.push('    Import-Module GliderUI');
      L.push('}');
    } else {
      L.push(...GLIDERUI_SETUP);
      L.push(setup === 'CheckOnly' ? 'Initialize-GliderUI' : 'Initialize-GliderUI -Install');
      L.push('#endregion');
    }
    if (forms.some((d) => GC.allControls(d).some((c) => c.type === 'Pages'))) {
      L.push('');
      L.push(...PAGE_HELPERS);
    }
    const icons = forms.map((d) => GC.windowIcon(d.form));
    if (icons.some((i) => i.kind !== 'none')) {
      L.push('');
      L.push(...genIconHelper(icons.some((i) => i.kind === 'logo')));
    }
    forms.slice(1).forEach((d) => {
      L.push('');
      genDialog(d, L, f.name);
    });
    L.push('');
    L.push(`#region Designer generated code - ${f.name} (regenerated by GUI Creator, do not edit by hand)`);
    genFormLoad(main, '', L);
    L.push('#endregion');
    L.push('');
    genScriptRegion(main, L);
    if (GC.bindings(main).length) {
      L.push('');
      genWiring(main, '', L);
    }
    L.push('');
    L.push(`${fv}.Show()`);
    L.push(`${fv}.WaitForClosed()`);
    if (opts.embed) {
      L.push('');
      L.push('<# GUICREATOR-PROJECT');
      L.push(GC.encodeProject(project));
      L.push('#>');
    }
    return L.join('\n') + '\n';
  };

  GC.handlerStub = (name) => `$${name} = {\n    param ($argumentList, $s, $e)\n    \n}\n`;
})();
