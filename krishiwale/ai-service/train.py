"""Train a crop-specific MobileNetV2 disease classifier.

Dataset layout:
data/<crop>/train/<class>/*.jpg
data/<crop>/validation/<class>/*.jpg
data/<crop>/test/<class>/*.jpg

This creates a benchmark model and report. It NEVER enables production inference.
"""
from __future__ import annotations
import argparse, json
from pathlib import Path
import numpy as np
import tensorflow as tf
from krishiwale_ai.metrics import per_class_precision_recall, expected_calibration_error

SIZE=(224,224)
BATCH=32
SEED=42

def load_split(path, class_names=None, shuffle=False):
    return tf.keras.utils.image_dataset_from_directory(
        path, image_size=SIZE, batch_size=BATCH, label_mode="int",
        class_names=class_names, shuffle=shuffle, seed=SEED)

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--crop", required=True)
    p.add_argument("--data", type=Path, default=Path("data"))
    p.add_argument("--output", type=Path, default=Path("artifacts"))
    p.add_argument("--epochs", type=int, default=20)
    a=p.parse_args()
    root=a.data/a.crop
    train_path,val_path,test_path=root/"train",root/"validation",root/"test"
    for path in (train_path,val_path,test_path):
        if not path.is_dir(): raise SystemExit(f"Missing dataset split: {path}")
    train=load_split(train_path,shuffle=True)
    classes=train.class_names
    if len(classes)<2: raise SystemExit("At least two disease/healthy classes required")
    val=load_split(val_path,class_names=classes)
    test=load_split(test_path,class_names=classes)
    aug=tf.keras.Sequential([
        tf.keras.layers.RandomFlip("horizontal"),
        tf.keras.layers.RandomRotation(.08),
        tf.keras.layers.RandomZoom(.12),
        tf.keras.layers.RandomContrast(.12),
    ])
    base=tf.keras.applications.MobileNetV2(input_shape=(*SIZE,3),include_top=False,weights="imagenet")
    base.trainable=False
    inputs=tf.keras.Input(shape=(*SIZE,3))
    x=aug(inputs)
    x=tf.keras.applications.mobilenet_v2.preprocess_input(x)
    x=base(x,training=False)
    x=tf.keras.layers.GlobalAveragePooling2D()(x)
    x=tf.keras.layers.Dropout(.3)(x)
    outputs=tf.keras.layers.Dense(len(classes),name="logits")(x)
    model=tf.keras.Model(inputs,outputs)
    model.compile(optimizer=tf.keras.optimizers.Adam(1e-3),
        loss=tf.keras.losses.SparseCategoricalCrossentropy(from_logits=True),metrics=["accuracy"])
    out=a.output/a.crop
    out.mkdir(parents=True,exist_ok=True)
    best=out/"best.keras"
    callbacks=[
        tf.keras.callbacks.EarlyStopping(monitor="val_loss",patience=5,restore_best_weights=True),
        tf.keras.callbacks.ModelCheckpoint(best,monitor="val_loss",save_best_only=True)]
    model.fit(train.prefetch(tf.data.AUTOTUNE),validation_data=val.prefetch(tf.data.AUTOTUNE),
        epochs=a.epochs,callbacks=callbacks)
    model=tf.keras.models.load_model(best)
    y=np.concatenate([labels.numpy() for _,labels in test])
    logits=np.concatenate([model(images,training=False).numpy() for images,_ in test])
    probs=tf.nn.softmax(logits,axis=1).numpy()
    pred=probs.argmax(axis=1)
    cm=tf.math.confusion_matrix(y,pred,num_classes=len(classes)).numpy()
    precision,recall=per_class_precision_recall(cm)
    report={
        "crop":a.crop,"classes":classes,"test_images":int(len(y)),
        "accuracy":float(np.mean(y==pred)),
        "expected_calibration_error":expected_calibration_error(probs,y),
        "per_class_precision":{classes[i]:float(precision[i]) for i in range(len(classes))},
        "per_class_recall":{classes[i]:float(recall[i]) for i in range(len(classes))},
        "confusion_matrix":cm.tolist(),
        "warning":"Research benchmark only. Field performance not established."
    }
    model.save(out/"model.keras")
    (out/"labels.json").write_text(json.dumps(classes,indent=2),encoding="utf-8")
    (out/"evaluation.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
    print(json.dumps(report,indent=2))

if __name__=="__main__": main()
