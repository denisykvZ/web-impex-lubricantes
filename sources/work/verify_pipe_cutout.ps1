Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Drawing;
public static class VerifyPipeCutout {
  public static string Compare(string source, string cutout) {
    using(var a=new Bitmap(source)) using(var b=new Bitmap(cutout)) {
      if(a.Width!=b.Width || a.Height!=b.Height) throw new Exception("Dimensions changed");
      long changed=0, clear=0, opaque=0, partial=0;
      for(int y=0;y<a.Height;y++) for(int x=0;x<a.Width;x++) {
        var p=a.GetPixel(x,y);var q=b.GetPixel(x,y);
        if(p.R!=q.R || p.G!=q.G || p.B!=q.B) changed++;
        if(q.A==0) clear++;else if(q.A==255) opaque++;else partial++;
      }
      int holeMin=255;
      for(int y=330;y<=350;y++) for(int x=1512;x<=1528;x++) holeMin=Math.Min(holeMin,b.GetPixel(x,y).A);
      if(changed!=0 || clear==0 || holeMin!=255) throw new Exception("Validation failed");
      return "PASS: RGB differences="+changed+"; transparent pixels="+clear+"; opaque pixels="+opaque+"; antialiased pixels="+partial+"; corrected hole minimum alpha="+holeMin+"; dimensions="+b.Width+"x"+b.Height;
    }
  }
}
'@
[VerifyPipeCutout]::Compare('C:\Users\Denís\.codex\generated_images\01a0a0f7-5c74-71e0-95b6-33244202cabd\exec-1e16fd60-f8a1-4567-9d37-8b1470e9f03f.png','C:\Users\Denís\Documents\Codex\2026-09-14\cre\work\pipe-cutout.png')
