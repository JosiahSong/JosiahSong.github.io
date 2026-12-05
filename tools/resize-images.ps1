<#
  Resize screenshots or photos for the website.

  Example: resize everything in a folder to 1600 px wide JPGs in assets\img\perspective
    .\tools\resize-images.ps1 -Path "source-material\perspective\Current\*.png" -OutDir "assets\img\perspective" -Prefix "current" -MaxWidth 1600

  Photos from a phone are turned the right way up. Flat diagrams such as maps look sharper as PNG: add -Format png.
#>
param(
  [Parameter(Mandatory)] [string[]] $Path,
  [Parameter(Mandatory)] [string] $OutDir,
  [string] $Prefix = 'image',
  [int] $MaxWidth = 1600,
  [ValidateSet('jpg', 'png')] [string] $Format = 'jpg',
  [int] $Quality = 82
)

Add-Type -AssemblyName System.Drawing
$OutDir = [IO.Path]::GetFullPath([IO.Path]::Combine((Get-Location).ProviderPath, $OutDir))
[IO.Directory]::CreateDirectory($OutDir) | Out-Null
$jpg = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'

$files = Get-ChildItem -Path $Path -File | Sort-Object Name
$n = 1
foreach ($f in $files) {
  $img = [Drawing.Image]::FromFile($f.FullName)
  # Respect the camera's orientation flag.
  if ($img.PropertyIdList -contains 0x0112) {
    switch ([BitConverter]::ToUInt16($img.GetPropertyItem(0x0112).Value, 0)) {
      3 { $img.RotateFlip('Rotate180FlipNone') }
      6 { $img.RotateFlip('Rotate90FlipNone') }
      8 { $img.RotateFlip('Rotate270FlipNone') }
    }
  }
  $w = [Math]::Min($MaxWidth, $img.Width); $h = [int]($img.Height * $w / $img.Width)
  $bmp = New-Object Drawing.Bitmap $w, $h
  $g = [Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.SmoothingMode = 'HighQuality'; $g.PixelOffsetMode = 'HighQuality'
  $g.Clear([Drawing.Color]::White)
  $g.DrawImage($img, 0, 0, $w, $h)

  $out = Join-Path $OutDir ("{0}-{1:D2}.{2}" -f $Prefix, $n, $Format)
  if ($Format -eq 'png') { $bmp.Save($out, [Drawing.Imaging.ImageFormat]::Png) }
  else {
    $ep = New-Object Drawing.Imaging.EncoderParameters 1
    $ep.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), ([long]$Quality)
    $bmp.Save($out, $jpg, $ep)
  }
  $g.Dispose(); $bmp.Dispose(); $img.Dispose()
  "{0} -> {1}  ({2}x{3}, {4:N0} KB)" -f $f.Name, (Split-Path $out -Leaf), $w, $h, ((Get-Item -LiteralPath $out).Length / 1KB)
  $n++
}
