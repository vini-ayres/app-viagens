import { generateId } from "@/utils/id";
import { nowIso } from "@/utils/dates";
import type { ChecklistItem, ItineraryItem, Trip } from "@/models";
import { listTrips } from "./tripsRepository";
import { readFlag, writeCollection, writeFlag } from "./asyncStorageClient";

const SEEDED_FLAG = "seeded";
let seedPromise: Promise<void> | null = null;

/**
 * Populates the local storage with fictitious trips on first run, so the
 * prototype has data to show without requiring manual input. Runs at most
 * once per install (and once per session even with concurrent callers), and
 * never overwrites existing user data.
 */
export function seedIfEmpty(): Promise<void> {
  seedPromise ??= runSeed();
  return seedPromise;
}

async function runSeed(): Promise<void> {
  if (await readFlag(SEEDED_FLAG)) return;

  const existingTrips = await listTrips();
  if (existingTrips.length > 0) {
    await writeFlag(SEEDED_FLAG);
    return;
  }

  const timestamp = nowIso();
  const lisboaId = generateId();
  const parisId = generateId();
  const romaId = generateId();

  const trips: Trip[] = [
    {
      id: lisboaId,
      title: "Fim de ano em Lisboa",
      destination: "Lisboa, Portugal",
      startDate: "2026-12-27",
      endDate: "2027-01-03",
      notes: "Viagem fictícia de teste do protótipo.",
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: parisId,
      title: "Paris",
      destination: "Paris, França",
      startDate: "2026-04-10",
      endDate: "2026-04-17",
      notes: "Viagem anterior fictícia, usada para compor a lista.",
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: romaId,
      title: "Roma",
      destination: "Roma, Itália",
      startDate: "2026-02-02",
      endDate: "2026-02-09",
      notes: "Viagem anterior fictícia, usada para compor a lista.",
      createdAt: timestamp,
      updatedAt: timestamp,
    },
  ];
  await writeCollection("trips", trips);

  const checklist: ChecklistItem[] = [
    { id: generateId(), tripId: lisboaId, label: "Passaporte válido", category: "documentos", isDone: true, order: 0 },
    { id: generateId(), tripId: lisboaId, label: "Seguro viagem", category: "documentos", isDone: false, order: 1 },
    { id: generateId(), tripId: lisboaId, label: "Adaptador de tomada", category: "bagagem", isDone: false, order: 2 },
    { id: generateId(), tripId: lisboaId, label: "Confirmar hospedagem", category: "antes_de_viajar", isDone: false, order: 3 },
  ];
  await writeCollection("checklist", checklist);

  const itinerary: ItineraryItem[] = [
    { id: generateId(), tripId: lisboaId, date: "2026-12-27", time: "14:00", title: "Chegada e check-in", location: "Hotel Baixa", order: 0 },
    { id: generateId(), tripId: lisboaId, date: "2026-12-28", time: "10:00", title: "Passeio pelo Castelo de São Jorge", order: 0 },
    { id: generateId(), tripId: lisboaId, date: "2026-12-31", time: "22:00", title: "Réveillon no Terreiro do Paço", order: 0 },
  ];
  await writeCollection("itinerary", itinerary);
  await writeFlag(SEEDED_FLAG);
}
