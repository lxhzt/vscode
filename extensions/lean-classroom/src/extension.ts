/*---------------------------------------------------------------------------------------------
 * Copyright (c) 2026 Lean Proof Studio contributors. All rights reserved.
 * Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';

interface WebviewMessage {
  command?: string;
}

class ProofStatusView implements vscode.WebviewViewProvider {
  private view: vscode.WebviewView | undefined;

  resolveWebviewView(view: vscode.WebviewView): void {
    this.view = view;
    view.webview.options = { enableScripts: true };
    view.webview.html = this.getHtml(view.webview);
    view.webview.onDidReceiveMessage((message: WebviewMessage) => {
      if (message.command === 'verify') {
        void vscode.commands.executeCommand('leanProof.verify');
      } else if (message.command === 'refresh') {
        void vscode.commands.executeCommand('leanProof.refresh');
      }
    });
  }

  refresh(): void {
    if (this.view) {
      void this.view.webview.postMessage({ type: 'refresh' });
    }
  }

  private getHtml(webview: vscode.Webview): string {
    const nonce = getNonce();
    const csp = "default-src 'none'; style-src 'unsafe-inline' " + webview.cspSource +
      "; script-src 'nonce-" + nonce + "';";
    return '<!DOCTYPE html><html lang="en"><head>' +
      '<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">' +
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">' +
      '<style>' +
      ':root{color-scheme:light dark;--surface:var(--vscode-sideBar-background);' +
      '--raised:var(--vscode-editorWidget-background,var(--vscode-sideBar-background));' +
      '--border:var(--vscode-panel-border,var(--vscode-sideBar-border));' +
      '--text:var(--vscode-foreground);--muted:var(--vscode-descriptionForeground);' +
      '--success:var(--vscode-testing-iconPassed,#4ec9a0);--warning:var(--vscode-editorWarning-foreground,#e7bb6b)}' +
      '*{box-sizing:border-box}body{margin:0;padding:12px;color:var(--text);background:var(--surface);' +
      'font-family:var(--vscode-font-family);font-size:var(--vscode-font-size);line-height:1.5}' +
      '.eyebrow{color:var(--muted);font-size:10px;font-weight:700;letter-spacing:.12em}' +
      '.heading{font-size:17px;font-weight:650;margin:4px 0 12px}' +
      '.card{background:var(--raised);border:1px solid var(--border);border-radius:8px;padding:12px;margin:0 0 10px}' +
      '.status-row{display:flex;align-items:center;gap:8px}.dot{width:8px;height:8px;border-radius:50%;background:var(--warning)}' +
      '.status{font-weight:650;flex:1}.pill{border-radius:999px;padding:2px 8px;font-size:9px;font-weight:700;' +
      'color:var(--warning);background:rgba(231,187,107,.13)}.description{color:var(--muted);font-size:11px;margin:9px 0 0}' +
      'button{width:100%;border:1px solid var(--vscode-button-border,transparent);background:var(--vscode-button-background);' +
      'color:var(--vscode-button-foreground);border-radius:6px;padding:8px 10px;font:inherit;font-weight:650;cursor:pointer;margin-top:10px}' +
      'button:hover{background:var(--vscode-button-hoverBackground)}button.secondary{background:transparent;color:var(--text);border-color:var(--border)}' +
      '.section-title{font-size:10px;color:var(--muted);font-weight:700;letter-spacing:.08em;margin:0 0 9px}' +
      '.metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}' +
      '.metric{border:1px solid var(--border);border-radius:6px;padding:9px 5px;text-align:center}' +
      '.metric strong{display:block;font-size:19px;line-height:1.2}.metric span{display:block;color:var(--muted);font-size:9px;margin-top:4px}' +
      '.row{display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-top:1px solid var(--border);font-size:11px}' +
      '.value{color:var(--muted);text-align:right}.note{color:var(--muted);font-size:10px}' +
      '</style></head><body>' +
      '<div class="eyebrow">LEAN 4 · UNIVERSITY WORKSPACE</div><div class="heading">Proof overview</div>' +
      '<section class="card"><div class="status-row"><span class="dot"></span><span class="status">Runtime not connected</span><span class="pill">WAITING</span></div>' +
      '<p class="description">The Code - OSS workbench is ready. The bundled Lean and Mathlib bridge will be connected in the next integration step.</p>' +
      '<button id="verify">Verify current file</button><button class="secondary" id="refresh">Refresh panels</button></section>' +
      '<section class="card"><div class="section-title">VERIFICATION SUMMARY</div><div class="metrics">' +
      '<div class="metric"><strong>—</strong><span>Theorems</span></div><div class="metric"><strong>—</strong><span>Checked</span></div>' +
      '<div class="metric"><strong>—</strong><span>Warnings</span></div></div><p class="note">No verification result has been produced yet.</p></section>' +
      '<section class="card"><div class="section-title">PROOF PIPELINE</div>' +
      '<div class="row"><span>Lean 4 runtime</span><span class="value">Not connected</span></div>' +
      '<div class="row"><span>Mathlib environment</span><span class="value">Not connected</span></div>' +
      '<div class="row"><span>Compiler diagnostics</span><span class="value">Waiting</span></div>' +
      '<div class="row"><span>Axiom audit</span><span class="value">Not run</span></div></section>' +
      '<section class="card"><div class="section-title">TEACHING POLICY</div>' +
      '<div class="row"><span>Allowed axioms</span><span class="value">3 standard axioms</span></div>' +
      '<div class="row"><span>sorry / admitted proof</span><span class="value">Flag as incomplete</span></div>' +
      '<p class="note">Policy values will be supplied by the Lean backend.</p></section>' +
      '<script nonce="' + nonce + '">const vscode=acquireVsCodeApi();' +
      'document.getElementById("verify").addEventListener("click",()=>vscode.postMessage({command:"verify"}));' +
      'document.getElementById("refresh").addEventListener("click",()=>vscode.postMessage({command:"refresh"}));</script>' +
      '</body></html>';
  }
}

class StaticPanelView implements vscode.WebviewViewProvider {
  constructor(
    private readonly heading: string,
    private readonly message: string,
    private readonly detail: string
  ) {}

  resolveWebviewView(view: vscode.WebviewView): void {
    view.webview.options = { enableScripts: false };
    const html = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1.0"><style>' +
      'body{padding:12px;color:var(--vscode-foreground);background:var(--vscode-sideBar-background);' +
      'font-family:var(--vscode-font-family);font-size:var(--vscode-font-size)}' +
      '.card{border:1px solid var(--vscode-panel-border);border-radius:8px;padding:12px;' +
      'background:var(--vscode-editorWidget-background)}h3{font-size:12px;margin:0 0 8px}' +
      'p{color:var(--vscode-descriptionForeground);font-size:11px;line-height:1.5}.small{font-size:10px}' +
      '</style></head><body><div class="card"><h3>' + escapeHtml(this.heading) + '</h3><p>' +
      escapeHtml(this.message) + '</p><p class="small">' + escapeHtml(this.detail) +
      '</p></div></body></html>';
    view.webview.html = html;
  }
}

export function activate(context: vscode.ExtensionContext): void {
  const output = vscode.window.createOutputChannel('Lean Proof Studio');
  const status = new ProofStatusView();
  const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 40);
  statusBar.text = '$(beaker) Lean: runtime not connected';
  statusBar.tooltip = 'Lean Proof Studio — backend integration pending';
  statusBar.command = 'leanProof.verify';
  statusBar.show();

  context.subscriptions.push(
    output,
    statusBar,
    vscode.window.registerWebviewViewProvider('leanProof.status', status),
    vscode.window.registerWebviewViewProvider(
      'leanProof.goals',
      new StaticPanelView('Current Goals', 'No active proof goal.', 'Connect the Lean language server to display the goal at the editor cursor.')
    ),
    vscode.window.registerWebviewViewProvider(
      'leanProof.axioms',
      new StaticPanelView('Axiom Audit', 'No audit has been run.', 'The final report will list the transitive axioms used by each theorem.')
    ),
    vscode.commands.registerCommand('leanProof.verify', async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        await vscode.window.showWarningMessage('Open a Lean file before verifying a proof.');
        return;
      }
      if (editor.document.languageId !== 'lean4') {
        await vscode.window.showWarningMessage('The active file is not recognized as Lean 4.');
        return;
      }
      output.appendLine('Verification requested for ' + editor.document.uri.fsPath);
      output.appendLine('The Code - OSS workbench UI is active; the Lean runtime bridge is the next integration step.');
      await vscode.window.showInformationMessage('The Lean backend is not connected in this UI build yet. No proof was run.');
    }),
    vscode.commands.registerCommand('leanProof.refresh', () => {
      status.refresh();
      output.appendLine('Lean Proof panels refreshed.');
    }),
    vscode.workspace.onDidOpenTextDocument(document => {
      if (document.languageId === 'lean4') {
        status.refresh();
      }
    })
  );
}

export function deactivate(): void {
  // All resources are disposed through ExtensionContext.subscriptions.
}

function getNonce(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let value = '';
  for (let index = 0; index < 32; index += 1) {
    value += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return value;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, character => {
    switch (character) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      case "'": return '&#39;';
      default: return character;
    }
  });
}
