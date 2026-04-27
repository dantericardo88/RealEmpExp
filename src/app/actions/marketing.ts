"use server";

import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { createEvent, emitEvent } from "@/lib/events/emit";

const leadCaptureSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  source: z.string().default("flavor_guide"),
});

export async function captureLeadEmail(params: {
  email: string;
  source?: string;
}) {
  const parsed = leadCaptureSchema.safeParse(params);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createServiceClient();

  const { data, error } = await supabase
    .from("lead_captures")
    .upsert(
      {
        email: parsed.data.email,
        source: parsed.data.source,
      },
      { onConflict: "email,source" }
    )
    .select()
    .single();

  if (error) {
    console.error("[LeadCapture] Insert failed:", error);
    return { error: "Something went wrong. Please try again." };
  }

  await emitEvent(
    createEvent({
      event_type: "LeadCaptured",
      producer_track: "track_marketing",
      aggregate_type: "lead_capture",
      aggregate_id: data.id,
      actor_id: null,
      role: null,
      payload: {
        email: parsed.data.email,
        source: parsed.data.source,
      },
    }),
    supabase
  );

  return { success: true };
}
