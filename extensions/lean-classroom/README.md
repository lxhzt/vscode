# Lean Proof Studio — native Code - OSS integration

This is a built-in extension for the user's Code - OSS fork. It uses the
existing VS Code workbench, activity bar, view containers, editor surface
(Monaco), status bar, command system, and theme tokens.

## Current implementation stage

- The desktop shell and editor are inherited directly from Code - OSS / Monaco.
- Adds a Lean Proof activity-bar container.
- Adds Proof Overview, Current Goals, and Axiom Audit views.
- Adds Lean 4 file association, basic TextMate highlighting, and indentation.
- Adds Verify / Refresh commands and a Lean-specific editor shortcut.
- The Verify command is deliberately a UI placeholder. It does not claim to
  execute Lean until the bundled backend bridge is connected.

## Backend boundary

The next integration step is to connect the existing Lean backend from the
lxhzt/lean4 repository over a process/LSP boundary. UI state should be driven
by backend events rather than importing Python or Lean implementation details
into the workbench extension.

## Upstream source projects

- Code - OSS / VS Code workbench: https://github.com/microsoft/vscode
- Monaco Editor: https://github.com/microsoft/monaco-editor
- Fluent UI: https://github.com/microsoft/fluentui
- Adobe Spectrum Web Components: https://github.com/adobe/spectrum-web-components
- IntelliJ Community: https://github.com/JetBrains/intellij-community
- WinUI / WinUI Gallery: https://github.com/microsoft/microsoft-ui-xaml and https://github.com/microsoft/WinUI-Gallery

The shell and editor are directly inherited from Code - OSS and Monaco through
the fork. Other projects are evaluated for reusable components and patterns;
their source is not assumed to be drop-in compatible.
