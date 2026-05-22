import type { EventEnvelope, } from "@/types/events";
import type { UserRole } from "@/types/database";
import { generateId } from "@/lib/utils";
import { createServiceClient } from "@/lib/supabase/server";

/** Build a canonical event envelope. In production this would write to an event store / queue. */
export function createEvent<T extends Record<string, unknown>>(params: {
  event_type: string;
  producer_track: string;
  aggregate_type: string;
  aggregate_id: string;
  actor_id: string | null;
  role: UserRole | null;
  correlation_id?: string;
  causation_id?: string | null;
  payload: T;
}): EventEnvelope<T> {
  return {
    event_id: generateId(),
    event_type: params.event_type,
    producer_track: params.producer_track,
    aggregate_type: params.aggregate_type,
    aggregate_id: params.aggregate_id,
    actor_id: params.actor_id,
    role: params.role,
    correlation_id: params.correlation_id ?? generateId(),
    causation_id: params.causation_id ?? null,
    occurred_at: new Date().toISOString(),
    schema_version: 1,
    idempotency_key: generateId(),
    payload: params.payload,
  };
}

/**
 * Emit an event — logs to audit_events table.
 *
 * Always uses a fresh service-role client because migration 00019 locked
 * audit_events down to service_role only (no public RLS policies). Server
 * actions that run under a user-context Supabase client would otherwise
 * trip RLS error 42501 ("new row violates row-level security policy").
 *
 * The second `_supabase` parameter is kept only for backward compatibility
 * with existing call sites; it's ignored. New code can omit it.
 *
 * In a real deployment this would also publish to a message bus.
 */
export async function emitEvent<T extends Record<string, unknown>>(
  envelope: EventEnvelope<T>,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
  _supabase?: any
) {
  try {
    const admin = await createServiceClient();
    const { error } = await admin.from("audit_events").insert({
      id: envelope.event_id,
      event_type: envelope.event_type,
      producer_track: envelope.producer_track,
      aggregate_type: envelope.aggregate_type,
      aggregate_id: envelope.aggregate_id,
      actor_id: envelope.actor_id,
      actor_role: envelope.role,
      correlation_id: envelope.correlation_id,
      causation_id: envelope.causation_id,
      occurred_at: envelope.occurred_at,
      schema_version: envelope.schema_version,
      idempotency_key: envelope.idempotency_key,
      severity: "info",
      payload: envelope.payload,
    });

    if (error) {
      console.error("[EventEmitter] Failed to write audit event:", error);
    }
  } catch (err) {
    console.error("[EventEmitter] Error:", err);
  }

  return envelope;
}
