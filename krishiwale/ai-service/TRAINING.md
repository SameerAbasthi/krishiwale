# KRISHIWALE crop disease model training

The AI service includes a private inference API and a model registry that intentionally enables no unvalidated model. This repository now includes a reproducible MobileNetV2 transfer-learning training script.

## Dataset layout

Provide a legally usable, expert-labelled dataset in this structure:

```
data/
  tomato/
    train/<class-name>/*.jpg
    validation/<class-name>/*.jpg
    test/<class-name>/*.jpg
```

Use separate farms/plants/collection sessions for train, validation and test. Do not split near-duplicate photos of the same leaf across sets. Keep source, licence, consent, crop variety, region, capture date and expert label metadata.

## Train

From `krishiwale/ai-service`:

```sh
pip install -r requirements.txt
python train.py --crop tomato --data data --output artifacts --epochs 20
```

Outputs:
- `artifacts/tomato/model.keras`
- `artifacts/tomato/labels.json`
- `artifacts/tomato/evaluation.json`

The report includes test accuracy, per-class precision and recall, confusion matrix and expected calibration error. The script does not alter the production registry.

## Dataset caution

PlantVillage is a useful research benchmark (54,306 images, 14 crop species, 38 classes), but many images have controlled backgrounds. It is not proof of field performance on farmer phone photos in Bihar. Review the source licence and attribution/share-alike obligations before commercial use. Add consented, independently expert-labelled local field images and test on separate farms before deployment.

## Production release gate

Do not enable a model in `models/registry.json` until a qualified plant pathologist verifies labels, an independent field evaluation passes agreed per-class precision/recall and calibration thresholds, unsupported/unknown photos are safely rejected, and two independent sign-offs plus the report are recorded. The app must describe outputs as possible conditions, not confirmed diagnoses. Do not prescribe pesticide or dosage from a classifier output alone.
