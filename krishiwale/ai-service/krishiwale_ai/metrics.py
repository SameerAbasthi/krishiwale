"""Evaluation maths for the validation gate."""
from __future__ import annotations
import numpy as np
def softmax(logits:np.ndarray,temperature:float=1.0)->np.ndarray:
    z=np.asarray(logits,dtype=np.float64)/temperature; z-=z.max(axis=-1,keepdims=True); e=np.exp(z); return e/e.sum(axis=-1,keepdims=True)
def confusion_matrix(y_true,y_pred,n:int)->np.ndarray:
    cm=np.zeros((n,n),dtype=np.int64); np.add.at(cm,(np.asarray(y_true),np.asarray(y_pred)),1); return cm
def per_class_precision_recall(cm:np.ndarray):
    tp=np.diag(cm).astype(float)
    with np.errstate(divide="ignore",invalid="ignore"):
        return np.where(cm.sum(0)>0,tp/cm.sum(0),0.),np.where(cm.sum(1)>0,tp/cm.sum(1),0.)
def expected_calibration_error(probs:np.ndarray,y_true,n_bins:int=15)->float:
    conf=probs.max(1); correct=(probs.argmax(1)==np.asarray(y_true)).astype(float); edges=np.linspace(0,1,n_bins+1); ece=0.
    for lo,hi in zip(edges[:-1],edges[1:]):
        m=(conf>lo)&(conf<=hi)
        if m.any(): ece+=m.mean()*abs(correct[m].mean()-conf[m].mean())
    return float(ece)
def _nll(logits,y,t):
    p=softmax(logits,t); return float(-np.log(p[np.arange(len(y)),y]+1e-12).mean())
def fit_temperature(logits:np.ndarray,y_true)->float:
    y=np.asarray(y_true); a,b=np.log(.05),np.log(10.); phi=(np.sqrt(5)-1)/2; c,d=b-phi*(b-a),a+phi*(b-a)
    for _ in range(80):
        if _nll(logits,y,np.exp(c))<_nll(logits,y,np.exp(d)): b=d
        else: a=c
        c,d=b-phi*(b-a),a+phi*(b-a)
    return float(np.exp((a+b)/2))
def rejection_rate(probs:np.ndarray,threshold:float,unknown_index:int)->float:
    return float(((probs.argmax(1)==unknown_index)|(probs.max(1)<threshold)).mean())
def check_gate(report:dict,gate:dict)->tuple[bool,list[str]]:
    keys=["min_per_class_recall","min_per_class_precision","max_expected_calibration_error","escalation_confidence","min_unsupported_rejection_rate"]
    missing=[k for k in keys if gate.get(k) is None]
    if missing:return False,[f"threshold not set with experts: {k}" for k in missing]
    fails=[]
    for cls,v in report["per_class_recall"].items():
        if v<gate["min_per_class_recall"]:fails.append(f"recall {cls} below threshold")
    for cls,v in report["per_class_precision"].items():
        if v<gate["min_per_class_precision"]:fails.append(f"precision {cls} below threshold")
    if report["expected_calibration_error"]>gate["max_expected_calibration_error"]:fails.append("ECE above threshold")
    rr=report.get("unsupported_rejection_rate")
    if rr is None or rr<gate["min_unsupported_rejection_rate"]:fails.append("unsupported-photo rejection rate below threshold")
    return not fails,fails
