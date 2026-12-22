import { vehicleKind, type VehicleKind } from "@/lib/vehicle-art";

// Freely licensed Wikimedia Commons photos (resized). Most licences require
// attribution, which the /credits page shows: keep each entry's credit with its file.
export type PhotoCredit = { src: string; author: string; license: string; licenseUrl: string | null; source: string };
export type ModelPhoto = PhotoCredit & { caption: string; make: RegExp; model: RegExp };

export const MODEL_PHOTOS: ModelPhoto[] = [
  {
    src: "/vehicles/toyota-land-cruiser.webp", caption: "Toyota Land Cruiser 200 (2018)", make: /toyota/i, model: /^land ?cruiser(?!.*(prado|\b7\d\b|\b[1348]0\b|100|300))/i,
    author: "Throwawayacc222", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en", source: "https://commons.wikimedia.org/wiki/File:2018_Toyota_Land_Cruiser_200_Executive_Lounge_white_front.jpg",
  },
  {
    src: "/vehicles/toyota-hilux.webp", caption: "Toyota Hilux (2017)", make: /toyota/i, model: /hilux/i,
    author: "Vauxford", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", source: "https://commons.wikimedia.org/wiki/File:2017_Toyota_Hilux_Invincible_X_D-4D_4WD_2.4_Front.jpg",
  },
  {
    src: "/vehicles/toyota-noah.webp", caption: "Toyota Noah (2010)", make: /toyota/i, model: /\bnoah\b/i,
    author: "TTTNIS", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en", source: "https://commons.wikimedia.org/wiki/File:2010_Toyota_Noah.jpg",
  },
  {
    src: "/vehicles/toyota-corolla.webp", caption: "Toyota Corolla (2011)", make: /toyota/i, model: /corolla(?!.*(cross|fielder|axio|verso|rumion))/i,
    author: "Elise240SX", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", source: "https://commons.wikimedia.org/wiki/File:2011_Toyota_Corolla_Base_in_Super_White,_Front_Left,_08-06-2022.jpg",
  },
  {
    src: "/vehicles/toyota-vitz.webp", caption: "Toyota Vitz / Yaris (2008)", make: /toyota/i, model: /\bvitz\b/i,
    author: "RL GNZLZ from Chile", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", source: "https://commons.wikimedia.org/wiki/File:Toyota_Yaris_Sport_2008_(31056860982).jpg",
  },
  {
    src: "/vehicles/toyota-probox.webp", caption: "Toyota Probox (2018)", make: /toyota/i, model: /probox/i,
    author: "Mr.choppers", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", source: "https://commons.wikimedia.org/wiki/File:2018_Toyota_Probox_Van_DX_Comfort_in_White,_front_right.jpg",
  },
  {
    src: "/vehicles/toyota-hiace.webp", caption: "Toyota HiAce (2017)", make: /toyota/i, model: /hi-?ace/i,
    author: "EurovisionNim", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", source: "https://commons.wikimedia.org/wiki/File:2017_Toyota_HiAce_(TRH201R)_LWB_van_(2018-10-01)_01.jpg",
  },
  {
    src: "/vehicles/nissan-patrol.webp", caption: "Nissan Patrol (2020)", make: /nissan/i, model: /patrol/i,
    author: "Ethan Llamas", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", source: "https://commons.wikimedia.org/wiki/File:2020_Nissan_Patrol_Royale_LE_V8_in_Obsidian_Black,_06-02-2024.jpg",
  },
  {
    src: "/vehicles/suzuki-escudo.webp", caption: "Suzuki Escudo / Grand Vitara (2012)", make: /suzuki/i, model: /escudo|grand vitara/i,
    author: "MercurySable99", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", source: "https://commons.wikimedia.org/wiki/File:2012_Suzuki_Grand_Vitara_Limited,_front_right,_09-12-2026.jpg",
  },
  {
    src: "/vehicles/isuzu-forward.webp", caption: "Isuzu Forward", make: /isuzu/i, model: /forward/i,
    author: "Comyu", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/", source: "https://commons.wikimedia.org/wiki/File:Forward_PKG-FRR.jpg",
  },
  {
    src: "/vehicles/mitsubishi-canter.webp", caption: "Mitsubishi Fuso Canter", make: /mitsubishi|fuso/i, model: /canter/i,
    author: "TTTNIS", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en", source: "https://commons.wikimedia.org/wiki/File:8th_generation_Mitsubishi_Fuso_Canter.jpg",
  },
];

// Only for types that look alike across makes. An unknown car or pickup keeps the
// illustration, because a photo of another model would contradict the record.
export const TYPE_PHOTOS: Partial<Record<VehicleKind, PhotoCredit>> = {
  bus: {
    src: "/vehicles/bus.webp",
    author: "OSX", license: "Public domain", licenseUrl: null, source: "https://commons.wikimedia.org/wiki/File:2001-2007_Toyota_Coaster_bus_01.jpg",
  },
  fuelTanker: {
    src: "/vehicles/fuel-tanker.webp",
    author: "Horacio Cambeiro", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", source: "https://commons.wikimedia.org/wiki/File:Cami%C3%B3n_cisterna_de_YPF_en_la_Ruta_Nacional_12_en_Capiov%C3%AD_(Argentina).jpg",
  },
  waterTanker: {
    src: "/vehicles/water-tanker.webp",
    author: "TaurusEmerald", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", source: "https://commons.wikimedia.org/wiki/File:Antioch_Speedway_Water_Truck.jpg",
  },
  trailer: {
    src: "/vehicles/trailer.webp",
    author: "Rundvald", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", source: "https://commons.wikimedia.org/wiki/File:Chereau-semi-remorque-Plancoet-byRundvald-Oki-Wiki.jpg",
  },
  tractor: {
    src: "/vehicles/tractor.webp",
    author: "JoachimKohler-HB", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", source: "https://commons.wikimedia.org/wiki/File:Massey-Ferguson_MF_240.jpg",
  },
  construction: {
    src: "/vehicles/construction.webp",
    author: "HГq", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", source: "https://commons.wikimedia.org/wiki/File:2025_08_24_Caterpillar-Kettenbagger.jpg",
  },
  ambulance: {
    src: "/vehicles/ambulance.webp",
    author: "Manrat Thiusthas", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", source: "https://commons.wikimedia.org/wiki/File:Royal_Thai_Army,_Toyota_Hiace_ambulance..jpg",
  },
  motorcycle: {
    src: "/vehicles/motorcycle.webp",
    author: "Urbancowboy89", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", source: "https://commons.wikimedia.org/wiki/File:Honda_CG125_ES4.jpg",
  },
  bajaj: {
    src: "/vehicles/bajaj.webp",
    author: "J. Miers", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", source: "https://commons.wikimedia.org/wiki/File:Auto-rickshaw.JPG",
  },
};

export type VehicleReference = { src: string; caption: string | null };

/** Reference photo for a vehicle, or null when no photo truthfully matches it. */
export function referencePhoto(type?: string | null, make?: string | null, model?: string | null): VehicleReference | null {
  // Specialised bodies win over the chassis: a HiAce ambulance is shown as an ambulance.
  const special = TYPE_PHOTOS[vehicleKind(type, null)];
  const isBus = vehicleKind(type, null) === "bus";
  if (special && !isBus) return { src: special.src, caption: null };
  const name = (model ?? "").trim();
  const match = name && MODEL_PHOTOS.find((p) => p.model.test(name) && (!make?.trim() || p.make.test(make)));
  if (match) return { src: match.src, caption: match.caption };
  return special ? { src: special.src, caption: null } : null;
}
