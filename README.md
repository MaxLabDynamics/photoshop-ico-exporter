# Photoshop ICO Exporter

Export the active Photoshop document as a Windows ICO file with **Export as ICO**.

## Install on Windows

1. Use 64-bit Windows, Photoshop 25.0 or later, and Adobe Creative Cloud Desktop.
2. Download [Install Photoshop ICO Exporter.exe](dist/Install%20Photoshop%20ICO%20Exporter.exe) from this repository. On GitHub, open the file and select **Download raw file**.
3. Double-click the installer. It contains the plugin package and uses Adobe's Unified Plugin Installer Agent. Restart Photoshop if it was open.
4. Open a document and choose **Plugins > ICO Exporter > Export as ICO**. Follow the prompts to save the icon.

Adobe UXP Developer Tool is only needed for development. The Windows installer does not require a separate CCX file.

## Build from source

1. Open `plugin/manifest.json` in Adobe UXP Developer Tool. With Photoshop running, use **Load** to test the command. Use **Package** to create the CCX.
2. To rebuild the standalone Windows installer, place the CCX in `dist/com.local.icoexporter_PS.ccx` and run this from the repository root in Windows PowerShell:

   ```powershell
   & "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe '/resource:dist/com.local.icoexporter_PS.ccx,com.local.icoexporter_PS.ccx' '/out:dist/Install Photoshop ICO Exporter.exe' installer/OneClickSetup.cs
   ```

## Troubleshooting

If the installer cannot find Adobe's installer, check that Creative Cloud Desktop is installed. If **Export as ICO** does not appear, restart Photoshop and check the **Plugins** menu.

## Free use and no resale

Anyone can use this plugin for free and modify or improve it for their own use. Selling the plugin or any modified version is prohibited.

This plugin is in early development. Bugs, glitches, and compatibility issues are possible. See [the license](LICENSE.md) for the warranty and liability terms.
