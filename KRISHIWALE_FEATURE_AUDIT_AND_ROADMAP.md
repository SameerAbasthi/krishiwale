# KRISHIWALE Feature Audit & Build Plan

Audit basis: current `master` branch of `SameerAbasthi/kheti-ai-crop-scanner`, inspected on 2026-12-11. This is a code-presence audit, not a production test. A screen is not considered complete unless its workflow, persistence, permissions, and required integrations work.

Status meanings:
- **PARTIAL**: some UI/data model exists, but the full workflow is absent.
- **MISSING**: no working implementation was found in the inspected web app or Worker.
- **BLOCKED**: implementation requires credentials, live database/schema validation, a provider, or a qualified partner.

## Current verified baseline

| Area | Status | Evidence / gap |
|---|---|---|
| Phone OTP login | PARTIAL | Login screen calls Supabase SMS OTP; provider/project configuration and end-to-end verification remain deployment dependencies. |
| Farmer onboarding | PARTIAL | Saves only full name and district; does not collect the full farm, land, irrigation, soil, crop, livestock and consent profile. |
| Farm records | PARTIAL | Home page can add/list a farm name and acreage; no multi-plot details, GPS, soil, irrigation, crop cycles or farm management workflow. |
| Crop photo submission | PARTIAL | Scan page accepts crop/photo and Worker stores image in private R2; scan is queued for expert review only. |
| AI crop diagnosis | MISSING | UI explicitly says automated disease detection is not active; no inference service/model. |
| Cloudflare API | PARTIAL | Worker exposes health and authenticated scan-upload endpoint only. |
| Persistent database | BLOCKED | Supabase project must be active and schema/column compatibility verified before live use. |
| Localization | PARTIAL | Hindi/English toggle exists; complete regional-language coverage and expert-reviewed translations are not established. |

## Full feature checklist

### Farmer app
| Feature | Status | Build requirement |
|---|---|---|
| OTP, farmer profile, language, location, consent | PARTIAL | Complete profile, consent history, verification and account settings. |
| Multiple farms and plots, GPS, land/soil/irrigation | PARTIAL | Plot CRUD, maps, land area units, soil and irrigation records. |
| AI Krishi Assistant (text, voice, photo, context, escalation) | MISSING | Grounded advisory service, multilingual UX, history, voice/photo inputs and expert escalation. |
| AI Crop Doctor (disease/pest/nutrient/weed, severity, treatment, history) | MISSING | Validated model, confidence/uncertainty, image pipeline, expert review, safe label-based advice and audit trail. |
| Crop planning and crop calendar | MISSING | Season/location/soil suitability, sowing and harvest estimates, crop stages, rotation and task reminders. |
| Soil health and Soil Health Card | MISSING | Test report upload, structured readings, recommendations, lab directory and history. |
| Fertilizer/pesticide schedules and calculators | MISSING | Crop-stage calculations, approved-label safety, PPE, pre-harvest intervals and expense records. |
| Weather and crop-specific alerts | MISSING | Licensed weather provider, village/district forecasts, alerts and advisory rules. |
| Irrigation and water management | MISSING | Water needs, schedule, method, reminders and water-use history. |
| Mandi prices, MSP, trends and alerts | MISSING | Official/authorized data ingestion, market comparison, source and timestamp display. |
| Farmer produce marketplace | MISSING | Listings, buyer enquiries, offers, chat, orders, logistics, payments, invoices, ratings and disputes. |
| Agri-input store | MISSING | Verified/licensed sellers, catalogue, stock, checkout, fulfilment and returns. |
| Farm finance and profit/loss | MISSING | Crop-wise budgets, expenses, yield, revenue, cost and seasonal reports. |
| Government schemes | MISSING | Scheme catalogue, eligibility guidance, official links, deadline alerts and status only through authorized integrations. |
| Crop insurance and claims guidance | MISSING | Policy discovery, documents, claim steps and authorized status integration. |
| Equipment rental | MISSING | Owner listings, availability, booking, payments and rental history. |
| Livestock and dairy | MISSING | Animal records, health/vaccination, vet support, feed and milk records. |
| Learning and education | MISSING | Curated multilingual content, lessons, videos, quizzes and progress. |
| Community and support | MISSING | Moderated groups, expert Q&A, reporting, support tickets and contact workflows. |

### Ecosystem portals
| Portal | Status | Build requirement |
|---|---|---|
| Buyer/trader | MISSING | Verified buyer onboarding, procurement needs, farmer discovery, negotiation, orders and payments. |
| Dealer | MISSING | Licence/business verification, catalogue, stock, orders, delivery, payments and analytics. |
| Expert | MISSING | Credential verification, case queue, diagnosis, recommendations, follow-up and payouts. |
| FPO/cooperative | MISSING | Members, aggregation, procurement, warehouse/collection, sales and member settlements. |
| Admin | MISSING | RBAC, user verification, moderation, marketplace operations, AI quality, CMS, finance, analytics, support and audit logs. |

### Advanced capabilities
| Feature | Status | Build requirement |
|---|---|---|
| Satellite/vegetation monitoring | MISSING | Satellite imagery/data provider, plot boundaries and validated anomaly models. |
| Drone workflows | MISSING | Partner/device integration, permissions and safety controls. |
| IoT soil/water sensors | MISSING | Device ingestion, telemetry, alerts and irrigation automation. |
| Yield/price/disease prediction | MISSING | Quality datasets, validated models, monitoring and uncertainty display. |
| AI voice/phone/offline support | MISSING | Speech provider, consent, regional-language QA and offline content/sync strategy. |

## Delivery order

### Phase 0 — Foundation and reliability
1. Confirm active Supabase project and inspect the actual migrations/schema.
2. Fix and test auth, onboarding, farmer profile, farm/plot CRUD and R2 upload end-to-end.
3. Add authorization/RLS tests, input validation, audit logging, error handling and backups.
4. Rebrand the product consistently as KRISHIWALE without breaking existing Kheti routes/data.
5. Establish privacy policy, consent, data retention and deletion workflows.

### Phase 1 — Farmer MVP
1. Complete farmer profile and multiple plots.
2. Crop calendar/planner and reminders.
3. Weather integration and crop advisories.
4. Mandi price integration with clear source and update timestamp.
5. Soil report records and basic farm expense tracking.
6. Expert-reviewed Crop Doctor workflow; add AI inference only after dataset validation and expert evaluation.

### Phase 2 — Commerce
1. Farmer produce listings and buyer portal.
2. Dealer portal and verified agri-input catalogue.
3. Orders, chat, logistics, invoices, refunds and payment reconciliation.
4. Farm finance reports.

### Phase 3 — Trust and institutions
1. Expert portal and verified agronomist workflows.
2. FPO/cooperative portal.
3. Government scheme and insurance information.
4. Admin RBAC, moderation, analytics, support and audit.

### Phase 4 — Expansion
Equipment rental, livestock/dairy, education, community and richer support.

### Phase 5 — Advanced intelligence
Satellite, IoT, drone, voice/phone and predictive analytics after partner, data and safety validation.

## External dependencies / safety gates

- Never display fabricated weather, mandi, MSP, scheme, insurance or stock data. Show provider/source and last-updated time.
- Do not claim a crop disease is certain. Display uncertainty and provide expert escalation.
- Pesticide/fertilizer advice must follow approved product labels, local rules, PPE and pre-harvest interval guidance; expert review is required for high-risk recommendations.
- Marketplace payments, seller verification, GST, consumer protection, returns and dispute processes require legal and payment-provider review.
- Government benefit approval or insurance claim approval must never be implied by KRISHIWALE.
- Keep private farmer records and scan photos protected by RLS and private object storage.

## Audit conclusion

The current repository is an early technical starter. It does **not** contain the complete KRISHIWALE platform described in the feature blueprint. The verified working scope is limited to a basic OTP entry flow, minimal onboarding, basic farm creation/listing, and scan-photo submission for expert review. Most business workflows, portals, integrations and advanced AI capabilities are still missing.
