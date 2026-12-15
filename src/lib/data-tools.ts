import { supabase } from "@/integrations/supabase/client";
import { PLATE_PATTERN } from "@/lib/plate";

export type PlateChange = { id: string; from: string; to: string };
export type ToolLog = { ok: boolean; text: string };

/**
 * Proposes a 3-digit plate for one that doesn't fit the format: keeps up to
 * 3 letters ("PL" if none) and the last 3 digits; on a clash, takes the next
 * free number. `taken` is updated so a batch never proposes duplicates.
 */
export function proposePlate(plate: string, taken: Set<string>): string {
  const letters = plate.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 3) || "PL";
  const digits = plate.replace(/\D/g, "");
  const base = Number(digits.slice(-3) || "0");
  for (let i = 0; i < 1000; i++) {
    const candidate = `${letters}${String((base + i) % 1000).padStart(3, "0")}`;
    if (!taken.has(candidate)) {
      taken.add(candidate);
      return candidate;
    }
  }
  throw new Error(`No free 3-digit plate for ${plate}`);
}

/** Vehicles whose plate doesn't match the 1-3 letters + 3 digits format, with the proposed new plate. */
export async function planPlateChanges(): Promise<PlateChange[]> {
  const { data, error } = await supabase.from("vehicles").select("id, plate_number").order("created_at");
  if (error) throw error;
  const taken = new Set((data ?? []).map((v) => v.plate_number));
  return (data ?? [])
    .filter((v) => !PLATE_PATTERN.test(v.plate_number))
    .map((v) => ({ id: v.id, from: v.plate_number, to: proposePlate(v.plate_number, taken) }));
}

export async function applyPlateChanges(changes: PlateChange[]): Promise<ToolLog[]> {
  const log: ToolLog[] = [];
  for (const c of changes) {
    const { error } = await supabase.from("vehicles").update({ plate_number: c.to }).eq("id", c.id);
    log.push(error ? { ok: false, text: `${c.from}: ${error.message}` } : { ok: true, text: `${c.from} → ${c.to}` });
  }
  return log;
}

/** Adds the example vehicles (skips plates that already exist). Each owner change is its own transaction. */
export async function loadDemoVehicles(): Promise<ToolLog[]> {
  const { DEMO_VEHICLES } = await import("@/lib/demo-data");
  const { data: existing, error } = await supabase.from("vehicles").select("plate_number");
  if (error) throw error;
  const have = new Set((existing ?? []).map((v) => v.plate_number));
  const log: ToolLog[] = [];

  for (const d of DEMO_VEHICLES) {
    if (have.has(d.plate)) {
      log.push({ ok: true, text: `${d.plate}: already exists, skipped` });
      continue;
    }
    const [first, ...later] = d.owners;
    const ownerOf = (o: typeof first) => ({
      full_name: o.full_name, phone: o.phone, national_id: o.national_id, city: o.city,
      district: o.district, address: o.address, occupation: o.occupation, gender: o.gender,
    });
    const { data: vehicleId, error: regErr } = await supabase.rpc("register_vehicle", {
      p_owner: ownerOf(first),
      p_vehicle: {
        plate_number: d.plate, chassis_number: d.chassis, engine_number: d.engine, vehicle_type: d.type,
        manufacturer: d.make, model: d.model, year: d.year, color: d.color, fuel_type: d.fuel,
        transmission: d.trans, registration_date: first.date, expiry_date: d.expiry,
        roadworthy: true, tax_paid: true, police_clearance: true, customs_clearance: true,
      },
    });
    if (regErr || !vehicleId) {
      log.push({ ok: false, text: `${d.plate}: ${regErr?.message ?? "not created"}` });
      continue;
    }
    let failed = false;
    for (const o of later) {
      const { error: tErr } = await supabase.rpc("transfer_vehicle", {
        p_vehicle_id: vehicleId, p_owner: ownerOf(o), p_reason: o.reason, p_transfer_date: o.date,
      });
      if (tErr) {
        log.push({ ok: false, text: `${d.plate}: transfer to ${o.full_name} failed: ${tErr.message}` });
        failed = true;
        break;
      }
    }
    if (!failed && d.stolen) {
      await supabase.rpc("report_incident", {
        p_vehicle_id: vehicleId, p_type: "Stolen", p_description: "Reported stolen in Galkayo (example record).", p_flag: "stolen",
      });
    }
    if (!failed) log.push({ ok: true, text: `${d.plate}: ${d.make} ${d.model}, ${d.owners.length} owner(s)` });
  }
  return log;
}

/** Gives every single-owner vehicle two earlier example owners; the current owner stays. */
export async function addExampleHistories(): Promise<ToolLog[]> {
  const { EXAMPLE_PEOPLE } = await import("@/lib/demo-data");
  const { data, error } = await supabase
    .from("vehicles")
    .select("id, plate_number, registration_date, history:ownership_history(id, transfer_date)")
    .order("created_at");
  if (error) throw error;

  const log: ToolLog[] = [];
  let next = 0;
  const shift = (iso: string, years: number, months: number) => {
    const d = new Date(`${iso}T00:00:00`);
    d.setMonth(d.getMonth() - (years * 12 + months));
    return d.toISOString().slice(0, 10);
  };

  for (const v of data ?? []) {
    const history = v.history ?? [];
    if (history.length !== 1) continue;
    const start = history[0].transfer_date < v.registration_date ? history[0].transfer_date : v.registration_date;
    const people = [EXAMPLE_PEOPLE[next++ % EXAMPLE_PEOPLE.length], EXAMPLE_PEOPLE[next++ % EXAMPLE_PEOPLE.length]];
    const ids: string[] = [];
    for (const p of people) {
      const { data: id, error: oErr } = await supabase.rpc("insert_owner", { p_owner: p });
      if (oErr || !id) break;
      ids.push(id);
    }
    if (ids.length !== 2) {
      log.push({ ok: false, text: `${v.plate_number}: could not create example owners` });
      continue;
    }
    const first = shift(start, 4, 2);
    const second = shift(start, 1, 7);
    const { error: hErr } = await supabase.from("ownership_history").insert([
      { vehicle_id: v.id, owner_id: ids[0], reason: "Initial registration", transfer_date: first },
      { vehicle_id: v.id, owner_id: ids[1], reason: "Ownership sale", transfer_date: second },
    ]);
    if (hErr) {
      log.push({ ok: false, text: `${v.plate_number}: ${hErr.message}` });
      continue;
    }
    // History rows are append-only (no UPDATE policy), so the old row keeps its
    // reason; the timeline labels any later "Initial registration" as a sale.
    await supabase.from("vehicles").update({ registration_date: first }).eq("id", v.id);
    log.push({ ok: true, text: `${v.plate_number}: + ${people[0].full_name}, ${people[1].full_name}` });
  }
  if (log.length === 0) log.push({ ok: true, text: "Every vehicle already has more than one owner." });
  return log;
}
