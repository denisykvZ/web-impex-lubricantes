param(
  [string]$InputPath = 'C:\Users\Denís\.codex\generated_images\01a0a0f7-5c74-71e0-95b6-33244202cabd\exec-1e16fd60-f8a1-4567-9d37-8b1470e9f03f.png',
  [string]$OutputPath = 'C:\Users\Denís\Documents\Codex\2026-09-14\cre\work\pipe-cutout.png'
)
Add-Type -AssemblyName System.Drawing
$drawingAssembly = [System.Drawing.Bitmap].Assembly.Location
$code = @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Collections.Generic;
public static class RustBackgroundCutout {
  public static string Run(string input, string output, string previewDir) {
    using (var src = new Bitmap(input)) {
      int w=src.Width, h=src.Height, n=w*h;
      var rgb=new Color[n]; var candidate=new bool[n]; var bg=new bool[n];
      var q=new Queue<int>();
      for(int y=0;y<h;y++) for(int x=0;x<w;x++) {
        int i=y*w+x; var c=src.GetPixel(x,y); rgb[i]=c;
        int lo=Math.Min(c.R,Math.Min(c.G,c.B)), hi=Math.Max(c.R,Math.Max(c.G,c.B));
        candidate[i]=lo>=170 && hi-lo<=16;
        if((x==0 || y==0 || x==w-1 || y==h-1) && candidate[i]) { bg[i]=true; q.Enqueue(i); }
      }
      while(q.Count>0) {
        int i=q.Dequeue(), x=i%w, y=i/w;
        int[] neighbors={x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1};
        foreach(int j in neighbors) if(j>=0 && candidate[j] && !bg[j]) {bg[j]=true;q.Enqueue(j);}
      }
      // Keep the single connected foreground product. No flood seeds are placed in holes.
      var labels=new int[n]; int label=0,bestLabel=0,bestSize=0;
      for(int start=0;start<n;start++) if(!bg[start] && labels[start]==0) {
        label++; int size=0; labels[start]=label;q.Enqueue(start);
        while(q.Count>0) {
          int i=q.Dequeue(), x=i%w,y=i/w;size++;
          for(int dy=-1;dy<=1;dy++) for(int dx=-1;dx<=1;dx++) {
            int xx=x+dx,yy=y+dy;
            if(xx<0 || yy<0 || xx>=w || yy>=h) continue;
            int j=yy*w+xx;
            if(!bg[j] && labels[j]==0) {labels[j]=label;q.Enqueue(j);}
          }
        }
        if(size>bestSize) {bestSize=size;bestLabel=label;}
      }
      for(int i=0;i<n;i++) bg[i]=labels[i]!=bestLabel;
      int transparent=0,opaque=0,partial=0;
      using(var dst=new Bitmap(w,h,PixelFormat.Format32bppArgb)) {
        for(int y=0;y<h;y++) for(int x=0;x<w;x++) {
          int i=y*w+x;var c=rgb[i]; int a=bg[i]?0:255;
          if(a!=0) {
            // Reconstruct fractional coverage only along the one-pixel exterior edge.
            double bx=0,by=0,br=0,bgcol=0,bb=0;int count=0;
            for(int dy=-1;dy<=1;dy++) for(int dx=-1;dx<=1;dx++) {
              int xx=x+dx,yy=y+dy;
              if(xx<0 || yy<0 || xx>=w || yy>=h || !bg[yy*w+xx]) continue;
              var c2=rgb[yy*w+xx];bx+=dx;by+=dy;br+=c2.R;bgcol+=c2.G;bb+=c2.B;count++;
            }
            if(count>0 && bx*bx+by*by>0) {
              double len=Math.Sqrt(bx*bx+by*by);
              int fx=Math.Max(0,Math.Min(w-1,x-(int)Math.Round(3*bx/len)));
              int fy=Math.Max(0,Math.Min(h-1,y-(int)Math.Round(3*by/len)));
              if(!bg[fy*w+fx]) {
                var f=rgb[fy*w+fx];br/=count;bgcol/=count;bb/=count;
                double dr=f.R-br,dg=f.G-bgcol,db=f.B-bb,den=dr*dr+dg*dg+db*db;
                if(den>400) {
                  double coverage=((c.R-br)*dr+(c.G-bgcol)*dg+(c.B-bb)*db)/den;
                  a=(int)Math.Round(255*Math.Max(0.1,Math.Min(1,coverage)));
                }
              }
            }
          }
          dst.SetPixel(x,y,Color.FromArgb(a,c.R,c.G,c.B));
          if(a==0)transparent++;else if(a==255)opaque++;else partial++;
        }
        dst.Save(output,ImageFormat.Png);
        foreach(var spec in new[]{Tuple.Create("white",Color.White),Tuple.Create("dark",Color.FromArgb(28,32,36))}) {
          using(var pv=new Bitmap(w,h,PixelFormat.Format24bppRgb)) using(var g=Graphics.FromImage(pv)) {
            g.Clear(spec.Item2);g.DrawImageUnscaled(dst,0,0);
            pv.Save(System.IO.Path.Combine(previewDir,"pipe-preview-"+spec.Item1+".png"),ImageFormat.Png);
          }
        }
        return "Size="+w+"x"+h+"; transparent="+transparent+"; opaque="+opaque+"; partial="+partial+"; targetHoleAlpha="+dst.GetPixel(1522,342).A+"; foregroundComponents="+label;
      }
    }
  }
}
'@
Add-Type -TypeDefinition $code -ReferencedAssemblies @($drawingAssembly, [System.Drawing.Color].Assembly.Location, [System.Collections.Generic.Queue[int]].Assembly.Location)
[RustBackgroundCutout]::Run($InputPath,$OutputPath,'C:\Users\Denís\Documents\Codex\2026-09-14\cre\work')
