-- =============================================================================
-- StitchPath PostgreSQL + Row-Level Security (RLS) Blueprint
-- IMPORTANT: Blueprint only. Not connected to an active cloud database in the
-- public logged-out browser demo (which stores Synthetic Demo Data solely in
-- browser localStorage with 0-day server retention).
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE style_orders (
  id                    TEXT PRIMARY KEY,
  tenant_id             UUID NOT NULL,
  po_number             TEXT NOT NULL,
  buyer_code            TEXT NOT NULL,
  style_name            TEXT NOT NULL,
  order_qty             INTEGER NOT NULL CHECK (order_qty > 0),
  body_len_cm           NUMERIC(6,2) NOT NULL CHECK (body_len_cm > 0),
  sleeve_len_cm         NUMERIC(6,2) NOT NULL CHECK (sleeve_len_cm >= 0),
  half_chest_cm         NUMERIC(6,2) NOT NULL CHECK (half_chest_cm > 0),
  gsm                   NUMERIC(6,2) NOT NULL CHECK (gsm BETWEEN 50 AND 600),
  wastage_pct           NUMERIC(5,2) NOT NULL CHECK (wastage_pct BETWEEN 2 AND 35),
  fabric_price_cents_kg INTEGER NOT NULL CHECK (fabric_price_cents_kg > 0),
  trims_cents           INTEGER NOT NULL CHECK (trims_cents >= 0),
  wash_print_cents      INTEGER NOT NULL CHECK (wash_print_cents >= 0),
  smv                   NUMERIC(6,2) NOT NULL CHECK (smv > 0),
  cpm_cents             INTEGER NOT NULL CHECK (cpm_cents > 0),
  efficiency_pct        NUMERIC(5,2) NOT NULL CHECK (efficiency_pct BETWEEN 20 AND 95),
  commercial_lc_cents   INTEGER NOT NULL CHECK (commercial_lc_cents >= 0),
  target_fob_cents      INTEGER NOT NULL CHECK (target_fob_cents > 0),
  unit_weight_g         INTEGER NOT NULL CHECK (unit_weight_g > 0),
  vessel_cutoff_date    DATE NOT NULL,
  pp_sample_approved    BOOLEAN NOT NULL DEFAULT FALSE,
  aql_passed            BOOLEAN NOT NULL DEFAULT FALSE,
  status                TEXT NOT NULL CHECK (status IN (
                          'INQUIRY_DRAFT','COSTED','PENDING_MERCHANDISER_APPROVAL',
                          'APPROVED_FOR_PO','IN_PRODUCTION','EX_FACTORY_READY',
                          'SHIPPED','COUNTER_OFFER_SENT'
                        )),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE revision_threads (
  id                   TEXT PRIMARY KEY,
  tenant_id            UUID NOT NULL,
  po_id                TEXT REFERENCES style_orders(id) ON DELETE SET NULL,
  channel              TEXT NOT NULL CHECK (channel IN ('WhatsApp','Email','WeChat')),
  raw_message          TEXT NOT NULL CHECK (char_length(raw_message) <= 1200),
  revision_fingerprint TEXT NOT NULL UNIQUE,
  extracted_json       JSONB,
  unknown_fields       TEXT[] NOT NULL DEFAULT '{}',
  matched_rule_ids     TEXT[] NOT NULL DEFAULT '{}',
  decision_status      TEXT NOT NULL,
  reviewer_note        TEXT NOT NULL DEFAULT '',
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE ta_milestones (
  id             TEXT PRIMARY KEY,
  tenant_id      UUID NOT NULL,
  po_id          TEXT NOT NULL REFERENCES style_orders(id) ON DELETE CASCADE,
  milestone_code TEXT NOT NULL,
  owner_role     TEXT NOT NULL,
  lead_days      INTEGER NOT NULL CHECK (lead_days >= 0),
  planned_date   DATE NOT NULL,
  completed      BOOLEAN NOT NULL DEFAULT FALSE,
  critical_path  BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE domain_rules (
  id                TEXT PRIMARY KEY,
  tenant_id         UUID NOT NULL,
  title             TEXT NOT NULL,
  category          TEXT NOT NULL,
  keywords          TEXT[] NOT NULL DEFAULT '{}',
  condition_summary TEXT NOT NULL,
  action_summary    TEXT NOT NULL,
  enabled           BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE audit_events (
  id            TEXT PRIMARY KEY,
  tenant_id     UUID NOT NULL,
  timestamp     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actor_role    TEXT NOT NULL,
  action        TEXT NOT NULL,
  po_id         TEXT,
  rule_ids      TEXT[] NOT NULL DEFAULT '{}',
  input_summary TEXT NOT NULL,
  decision      TEXT NOT NULL,
  outcome       TEXT NOT NULL CHECK (outcome IN ('ALLOWED','BLOCKED','FLAGGED','LOGGED','UPDATED'))
);

-- Enable tenant Row-Level Security across all five tables
ALTER TABLE style_orders     ENABLE ROW LEVEL SECURITY;
ALTER TABLE revision_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE ta_milestones    ENABLE ROW LEVEL SECURITY;
ALTER TABLE domain_rules     ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_events     ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_style_orders ON style_orders
  USING (tenant_id = current_setting('app.tenant_id', true)::uuid);
CREATE POLICY tenant_revision_threads ON revision_threads
  USING (tenant_id = current_setting('app.tenant_id', true)::uuid);
CREATE POLICY tenant_ta_milestones ON ta_milestones
  USING (tenant_id = current_setting('app.tenant_id', true)::uuid);
CREATE POLICY tenant_domain_rules ON domain_rules
  USING (tenant_id = current_setting('app.tenant_id', true)::uuid);
CREATE POLICY tenant_audit_events ON audit_events
  USING (tenant_id = current_setting('app.tenant_id', true)::uuid);
