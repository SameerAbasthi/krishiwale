# Krishiwale AI service

Photo quality checks, model training, field-test evaluation, the Section 9 validation gate, and a FastAPI inference service. No trained model is included: training requires expert-labelled Bihar field photos (see DATASET.md).

## Current status
- Photo quality checks, gate maths, decision rules and model registry: covered by 20 passing unit tests.
- FastAPI inference endpoint: code present; requires runtime installation and deployment validation.
- Training/evaluation: source code present; requires TensorFlow and real labelled data.
- Trained models: none. The shipped registry intentionally enables no model.

Until a model is registered after independent expert and product-owner sign-off, scans return `awaiting_expert` (or `quality_rejected` for a poor photo). The API Worker is not yet connected to this service.

## Run tests
```sh
python -m unittest discover tests -v
```

## Run service
```sh
pip install -r requirements.txt
export AI_SERVICE_TOKEN=<long-random-secret>
uvicorn krishiwale_ai.app:app --host 0.0.0.0 --port 8000
```

See DATASET.md for consent, labelling, split and collection rules. Never show a model prediction as a confirmed diagnosis or treatment recommendation.