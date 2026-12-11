"""Private AI inference API; trusted backend only."""
from __future__ import annotations
import hmac, os
from fastapi import FastAPI, File, Form, Header, HTTPException, UploadFile
from .decision import decide
from .quality import check_quality, load_image
from .registry import load_registry
MAX_BYTES=10*1024*1024
PARTS={"leaf","stem","root","fruit","grain","whole_plant"}
app=FastAPI(title="Krishiwale AI service",docs_url=None,redoc_url=None)
ENABLED,REJECTED=load_registry()
_predictors={}
def _auth(token):
    expected=os.environ.get("AI_SERVICE_TOKEN")
    if not expected: raise HTTPException(503,"AI service is not configured")
    if not token or not hmac.compare_digest(token,expected): raise HTTPException(401,"invalid service token")
@app.get("/health")
def health():
    return {"ok":True,"service":"krishiwale-ai","enabled_crops":sorted(ENABLED),"rejected_models":REJECTED}
@app.post("/v1/analyze")
async def analyze(crop:str=Form(...),plant_part:str=Form(...),image:UploadFile=File(...),x_service_token:str|None=Header(default=None)):
    _auth(x_service_token)
    if plant_part not in PARTS: raise HTTPException(400,"unknown plant part")
    data=await image.read(MAX_BYTES+1)
    if len(data)>MAX_BYTES: raise HTTPException(413,"image larger than 10 MB")
    try: img=load_image(data)
    except Exception: return {"status":"quality_rejected","retake":True,"issues":["unreadable_image"],"escalate":False}
    quality=check_quality(img); entry=ENABLED.get(crop)
    if not quality.ok or entry is None: result=decide(quality,None,None,None)
    else:
        if crop not in _predictors:
            from .model import Predictor
            _predictors[crop]=Predictor(entry.path)
        result=decide(quality,_predictors[crop].probs(img,entry.temperature),entry.labels,entry.escalation_threshold,entry.version)
    result["quality"]={"blur_score":round(quality.blur_score,1),"brightness":round(quality.brightness,1)}
    return result
