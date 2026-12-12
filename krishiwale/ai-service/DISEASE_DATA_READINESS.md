# KRISHIWALE disease-model data readiness audit

Audit input: `KRISHIWALE_FIELD_IMAGE_DATASET_v1` manifest supplied for this project.
This report contains aggregate counts only; it does not redistribute source photographs or restricted annotation details.

## Audit result

- Manifest records: 977
- Provisional source-expert-labelled records: 856
- Records requiring expert review due to conflicting annotations: 121
- Distinct crop labels in provisional records: 70
- Images marked Healthy: 288
- Disease/pest/nutrient labels are multi-label in some records; do not flatten them into a single diagnosis without expert review.

## Largest crop groups (provisional records)

| Crop | Images | Diagnosis label counts |
|---|---:|---|
| Chilli | 93 | Leaf Curl Virus 42; Thrips 26; Mites 9; Anthracnose 7; Healthy 6; Nitrogen Deficiency 3 |
| Potato | 88 | Healthy 26; Aphids 24; Early Blight 11; Late Blight 8; Bacterial Wilt 7; Common Scab 6 |
| Brinjal | 70 | Shoot and Fruit Borer 24; Mites 20; Wilt 11; Healthy 9; Phomopsis Blight 5 |
| Maize | 67 | Fall Armyworm 45; Healthy 10; Turcicum Leaf Blight 4; Stem Borer 3 |
| Mango | 57 | Anthracnose 15; Healthy 14; Powdery Mildew 12; Mango Hopper 7; Mealybugs 5 |
| Papaya | 40 | Papaya Ring Spot Virus 14; Healthy 13; Papaya Mealybug 5 |
| Wheat | 38 | Healthy 33; remaining labels are sparse |
| Tomato | 36 | Healthy 11; Leaf Curl Virus 10; Leaf Miner 5; remaining labels are sparse |

Counts are annotation/image-manifest counts, not an independent clinical validation.

## Decision

**Not ready to train a farmer-facing disease classifier.** Even the largest crop groups have too few examples for several labels, and class imbalance is substantial. The 121 conflicting records must stay out until adjudicated. Source labels are provisional and have not been independently re-certified by KRISHIWALE.

Do not report a model accuracy target from these counts. A random image split can leak related plants or collection sessions because farm/collector identifiers are unavailable.

## Next data collection priority

Start with one bounded pilot crop only after a plant pathologist confirms the label taxonomy. Chilli is a possible first pilot because it has the largest provisional crop group (93), but its Healthy class has only 6 examples; therefore collect more verified healthy and minority-class images before training. Potato is a second candidate but also needs balanced additional examples.

For every new image, capture:
- explicit informed consent and source/collector ID;
- crop and variety, plant part, district/block (if consented), capture date;
- one or more expert-confirmed labels, including Healthy/unknown;
- annotator identity/qualification and adjudication status;
- original image checksum and licence/usage terms.

Split train/validation/test by farm or collection session, not randomly by image. Keep a genuinely unknown/unsupported class and route uncertain cases to expert review.

## Model and release architecture

1. Crop identifier returns a crop candidate plus confidence/unknown handling.
2. Crop-specific disease model runs only when the crop is supported and the image passes quality checks.
3. The existing AI service quality gate and expert-escalation logic remain mandatory.
4. Disease model artifacts and evaluation reports are kept separate from crop-identification artifacts.
5. Never enable a model in `models/registry.json` until independent field evaluation, expert review, calibration checks, and two-person sign-off pass.

This audit is a data-readiness assessment, not a diagnosis, efficacy claim, or production approval. Preserve original source attribution and licence/provenance records for the dataset and any derivatives.
