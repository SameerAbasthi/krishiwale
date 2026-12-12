# KRISHIWALE expert field-data collection protocol

## Objective
Build a defensible, crop-specific disease dataset from consented field photographs. The existing public-source dataset is a research starting point only; its labels are provisional and it is not sufficient for farmer-facing disease diagnosis.

## Collection workflow
1. Obtain informed permission from the farmer/photographer before capturing or storing an identifiable farm image. Record consent status and permitted uses.
2. Capture the whole plant and a close-up of the affected plant part. Keep original files unchanged; calculate and retain a SHA-256 checksum.
3. Record crop, variety (if known), plant part, capture date, broad location only where consented, and source/collector ID.
4. A qualified plant pathologist or agricultural expert assigns one or more labels. Use `Healthy` only when the expert has assessed the plant; use `Unknown` when the image is insufficient or diagnosis is uncertain.
5. For ambiguous or conflicting annotations, mark `needs_adjudication`; do not use those images for supervised training.
6. Keep the original image, metadata, annotation history, consent record, and source/licence evidence together.

## Minimum metadata
Use `expert_annotation_template.csv`. One row represents one image. If more than one condition is present, separate labels with a semicolon and set `label_mode=multi_label`. Never force multiple findings into one diagnosis.

## Dataset split
Do not randomly split individual images when farm/plant/session identifiers exist. Group all images from the same plant, farm, or collection session into only one of train, validation, or test. Reserve test groups before model development. Keep an unknown/unsupported set outside the known diagnosis classes.

## Initial pilot
Prioritize one crop at a time. Chilli and potato are candidates for data collection based on the current source dataset counts, not production readiness. Collect balanced, expert-confirmed healthy and condition examples across farms, varieties, lighting, growth stages, and phone cameras. Do not proceed to training merely because a minimum image count is reached; expert review and group-separated evaluation are mandatory.

## Release restrictions
- The existing model registry must remain empty until the release gate is passed.
- Model predictions must be phrased as possible conditions, not confirmed diagnoses.
- Low confidence, poor image quality, unsupported crops, and out-of-distribution photos must route to expert review.
- Do not generate pesticide, chemical, dosage, or fertilizer recommendations from classifier output alone.
- Preserve all source attribution and licence obligations for third-party images and derived datasets.

## Completion checklist
- [ ] Consent and usage permission recorded.
- [ ] Source and checksum recorded.
- [ ] Crop and plant-part metadata complete.
- [ ] Expert label and expert qualification recorded.
- [ ] Ambiguous labels adjudicated or excluded.
- [ ] Group-based train/validation/test split documented.
- [ ] Independent field test and per-class metrics reviewed.
- [ ] Two independent sign-offs recorded before production registration.
