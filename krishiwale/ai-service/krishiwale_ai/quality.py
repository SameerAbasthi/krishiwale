"""Photo quality checks; thresholds need field tuning."""
from __future__ import annotations
import io
from dataclasses import dataclass,field
import numpy as np
from PIL import Image,ImageOps
MIN_SIDE=224; BLUR_MIN=60.0; DARK_MAX_MEAN=45.0; BRIGHT_MIN_MEAN=225.0; CLIPPED_MAX=.40; PLANT_MIN=.03
@dataclass
class QualityResult:
    ok:bool
    issues:list[str]=field(default_factory=list)
    warnings:list[str]=field(default_factory=list)
    blur_score:float=0.0
    brightness:float=0.0
    width:int=0
    height:int=0
def load_image(data:bytes)->Image.Image:
    img=Image.open(io.BytesIO(data)); img.load()
    return ImageOps.exif_transpose(img).convert("RGB")
def laplacian_variance(gray:np.ndarray)->float:
    g=gray.astype(np.float64)
    lap=-4*g[1:-1,1:-1]+g[:-2,1:-1]+g[2:,1:-1]+g[1:-1,:-2]+g[1:-1,2:]
    return float(lap.var())
def check_quality(img:Image.Image)->QualityResult:
    w,h=img.size; res=QualityResult(ok=True,width=w,height=h)
    if min(w,h)<MIN_SIDE: res.issues.append("too_small")
    small=img.copy(); small.thumbnail((512,512)); rgb=np.asarray(small,dtype=np.float64)
    gray=rgb@np.array([.299,.587,.114]); res.blur_score=laplacian_variance(gray); res.brightness=float(gray.mean())
    if res.blur_score<BLUR_MIN: res.issues.append("blurry")
    if res.brightness<DARK_MAX_MEAN: res.issues.append("too_dark")
    elif res.brightness>BRIGHT_MIN_MEAN or float((gray>250).mean())>CLIPPED_MAX: res.issues.append("overexposed")
    total=rgb.sum(axis=2)+1e-6; r,g,b=(rgb[...,i]/total for i in range(3))
    if float(((2*g-r-b)>.05).mean())<PLANT_MIN: res.warnings.append("plant_not_clearly_visible")
    res.ok=not res.issues
    return res
