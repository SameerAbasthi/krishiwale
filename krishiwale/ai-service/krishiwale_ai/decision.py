"""Farmer-facing decisions: never a diagnosis or treatment."""
from __future__ import annotations
import numpy as np
from .quality import QualityResult
DISCLAIMER="This is a possible condition, not a confirmed diagnosis. An agricultural expert can confirm it."
def decide(quality:QualityResult,probs:np.ndarray|None,labels:list[str]|None,threshold:float|None,model_version:str|None=None)->dict:
    if not quality.ok: return {"status":"quality_rejected","retake":True,"issues":quality.issues,"escalate":False}
    if probs is None or labels is None or threshold is None:
        return {"status":"awaiting_expert","escalate":True,"reason":"no_validated_model_for_crop","warnings":quality.warnings}
    i=int(np.argmax(probs)); conf=float(probs[i])
    base={"model_version":model_version,"confidence":round(conf,4),"warnings":quality.warnings,"disclaimer":DISCLAIMER}
    if labels[i]=="unknown" or conf<threshold:
        return {**base,"status":"inconclusive","escalate":True,"possible_condition":None,"uncertainty":"high"}
    uncertainty="low" if conf>=threshold+(1-threshold)/2 else "medium"
    return {**base,"status":"predicted","possible_condition":labels[i],"uncertainty":uncertainty,"escalate":bool(quality.warnings) or uncertainty!="low"}
