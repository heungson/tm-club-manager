param([string]$Room)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -TypeDefinition @'
using System;
using System.Text;
using System.Runtime.InteropServices;
public static class RoomWindow {
  public delegate bool Visit(IntPtr h, IntPtr param);
  [DllImport("user32.dll")] public static extern bool EnumWindows(Visit callback, IntPtr param);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint id);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder text, int length);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out Rect rect);
  [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr dc, uint flags);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  public struct Rect { public int Left, Top, Right, Bottom; }
}
'@
[void][RoomWindow]::SetProcessDPIAware()
$title = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($Room))
$ids = @(Get-Process -Name KakaoTalk -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Id)
function Test-RoomWindow([IntPtr]$h) {
    [uint32]$owner = 0
    [void][RoomWindow]::GetWindowThreadProcessId($h, [ref]$owner)
    if ($owner -notin $ids -or ![RoomWindow]::IsWindowVisible($h) -or [RoomWindow]::IsIconic($h)) { return $false }
    $text = New-Object Text.StringBuilder 512
    [void][RoomWindow]::GetWindowText($h, $text, 512)
    return $text.ToString() -ceq $title
}
$found = [Collections.Generic.List[IntPtr]]::new()
[void][RoomWindow]::EnumWindows({
    param($h, $param)
    if (Test-RoomWindow $h) { $found.Add($h) }
    return $true
}, [IntPtr]::Zero)
if ($found.Count -ne 1) { exit 0 }
$handle = $found[0]
$rect = New-Object RoomWindow+Rect
if (![RoomWindow]::GetWindowRect($handle, [ref]$rect)) { exit 0 }
$image = [Drawing.Bitmap]::new($rect.Right - $rect.Left, $rect.Bottom - $rect.Top)
$graphics = [Drawing.Graphics]::FromImage($image)
$dc = $graphics.GetHdc()
try { $ok = [RoomWindow]::PrintWindow($handle, $dc, 2) }
finally { $graphics.ReleaseHdc($dc); $graphics.Dispose() }
if ($ok -and (Test-RoomWindow $handle)) {
    $stream = [IO.MemoryStream]::new()
    $image.Save($stream, [Drawing.Imaging.ImageFormat]::Png)
    [Convert]::ToBase64String($stream.ToArray())
}
