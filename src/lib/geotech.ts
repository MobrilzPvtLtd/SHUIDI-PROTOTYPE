export type TestCondition = "UNSATURATED" | "SATURATED";

export interface StepReading {
  stepNumber: number;
  volumeLiters: number;
  cumulativeTimeSec: number;
  lapTimeSec: number;
  percolationMs: number;
  infiltrationMmh: number;
  isMinimum: boolean;
}

export interface TestConfiguration {
  tubeDiameterMm: number;
  tubeRadiusM: number;
  tubeAreaSqm: number;
  waterTempC: number;
  viscosityRt: number;
  stepCount: number;
  volumePerStepL: number;
  stepIncrementsL?: number[];
}

export interface FieldTestRecord {
  id: string;
  testCode: string;
  projectName: string;
  clientName: string;
  testDate: string;
  address: string;
  gpsLat: string;
  gpsLng: string;
  gpsAccuracyM: number | null;
  testDepthM: number;
  soilBottomDepthM: number | null;
  notes: string;
  status: "COMPLETED" | "DRAFT";
  config: TestConfiguration;
  unsaturatedSteps: StepReading[];
  saturatedSteps: StepReading[];
  minUnsaturatedMmh: number | null;
  minSaturatedMmh: number | null;
  updatedAt: string;
}

export interface LicenseProfile {
  deviceId: string;
  activationKey: string;
  firmName: string;
  firmEmail?: string;
  firmPhone?: string;
  licenseType: "ANNUAL" | "PERPETUAL";
  expiryDate: string;
  status: "ACTIVE" | "EXPIRED" | "UNLICENSED";
  taxId: string;
  accreditation: string;
  customLogoText: string;
  customLogoDataUrl?: string;
}

/** Converts Celsius to Fahrenheit for display when °F is selected. */
export function celsiusToFahrenheit(tempC: number): number {
  return Number(((tempC * 9) / 5 + 32).toFixed(1));
}

/** Converts Fahrenheit to Celsius for the Rt viscosity formula. */
export function fahrenheitToCelsius(tempF: number): number {
  return Number((((tempF - 32) * 5) / 9).toFixed(2));
}

/** Converts millimeters to inches for display/input. */
export function mmToInches(mm: number): number {
  return Number((mm / 25.4).toFixed(2));
}

/** Converts inches to millimeters for internal SI geometry. */
export function inchesToMm(inches: number): number {
  return Number((inches * 25.4).toFixed(2));
}

/** Converts meters to feet for display/input. */
export function metersToFeet(meters: number): number {
  return Number((meters / 0.3048).toFixed(2));
}

/** Converts feet to meters for internal SI storage. */
export function feetToMeters(feet: number): number {
  return Number((feet * 0.3048).toFixed(3));
}

/** Computes cumulative liters poured up to a 1-based step number. */
export function getCumulativeVolumeForStep(
  config: Pick<TestConfiguration, "volumePerStepL" | "stepIncrementsL">,
  stepNumber: number
): number {
  if (config.stepIncrementsL && config.stepIncrementsL.length >= stepNumber) {
    let total = 0;
    for (let i = 0; i < stepNumber; i++) {
      total += config.stepIncrementsL[i];
    }
    return Number(total.toFixed(4));
  }
  return Number((stepNumber * config.volumePerStepL).toFixed(4));
}

/**
 * Exact Excel formula: =(2.2902*(POWER(0.9842,T)))/(POWER(T,0.1702))
 */
export function computeRt(tempC: number): number {
  const safeT = Math.max(1, Math.min(50, tempC));
  return (2.2902 * Math.pow(0.9842, safeT)) / Math.pow(safeT, 0.1702);
}

/**
 * Note: Excel uses 3.14 * POWER(r, 2)
 */
export function computeTubeArea(radiusM: number): number {
  return 3.14 * Math.pow(radiusM, 2);
}

/**
 * Exact Excel formula: =((V/1000)/(t * 3.14 * POWER(r,2))) * Rt
 */
export function computeStepMetrics(
  stepNumber: number,
  volumeLiters: number,
  cumulativeTimeSec: number,
  prevCumulativeTimeSec: number,
  radiusM: number,
  rt: number
): StepReading {
  const safeTime = Math.max(1, cumulativeTimeSec);
  const lapTimeSec = Math.max(0, safeTime - prevCumulativeTimeSec);
  const area = computeTubeArea(radiusM);
  const percolationMs = ((volumeLiters / 1000) / (safeTime * area)) * rt;
  const infiltrationMmh = percolationMs * 3600000;

  return {
    stepNumber,
    volumeLiters,
    cumulativeTimeSec: safeTime,
    lapTimeSec,
    percolationMs,
    infiltrationMmh,
    isMinimum: false,
  };
}

export function recalculateAndFlagMinimum(
  steps: StepReading[],
  radiusM: number,
  rt: number
): { updatedSteps: StepReading[]; minMmh: number | null } {
  if (steps.length === 0) {
    return { updatedSteps: [], minMmh: null };
  }

  let prevTime = 0;
  let minVal = Infinity;

  const computed = steps.map((s) => {
    const item = computeStepMetrics(
      s.stepNumber,
      s.volumeLiters,
      s.cumulativeTimeSec,
      prevTime,
      radiusM,
      rt
    );
    prevTime = item.cumulativeTimeSec;
    if (item.infiltrationMmh < minVal) {
      minVal = item.infiltrationMmh;
    }
    return item;
  });

  const flagged = computed.map((s) => ({
    ...s,
    isMinimum: Math.abs(s.infiltrationMmh - minVal) < 1e-6,
  }));

  return { updatedSteps: flagged, minMmh: minVal === Infinity ? null : minVal };
}

function buildSeedSteps(timesSec: number[], radiusM: number, rt: number): StepReading[] {
  const raw: StepReading[] = timesSec.map((t, idx) => ({
    stepNumber: idx + 1,
    volumeLiters: idx + 1,
    cumulativeTimeSec: t,
    lapTimeSec: 0,
    percolationMs: 0,
    infiltrationMmh: 0,
    isMinimum: false,
  }));
  return recalculateAndFlagMinimum(raw, radiusM, rt).updatedSteps;
}

const seedRt = computeRt(17);
const seedDrySteps = buildSeedSteps([9, 30, 55, 75, 100, 120, 143, 158, 180, 205], 0.1475, seedRt);
const seedWetSteps = buildSeedSteps([22, 40, 60, 88, 114, 145, 173, 203, 230, 260], 0.1475, seedRt);

export const INITIAL_SEED_RECORDS: FieldTestRecord[] = [
  {
    id: "example-01",
    testCode: "EXAMPLE 01",
    projectName: "Sample Site A (Demo)",
    clientName: "Sample Client (Anonymized)",
    testDate: "2026-12-01",
    address: "Via Example 10, Demo City",
    gpsLat: "45.39351",
    gpsLng: "9.67967",
    gpsAccuracyM: 3,
    testDepthM: 2.2,
    soilBottomDepthM: 1.5,
    notes: "Anonymized completed reference example (silty sand with medium gravel).",
    status: "COMPLETED",
    config: {
      tubeDiameterMm: 295,
      tubeRadiusM: 0.1475,
      tubeAreaSqm: computeTubeArea(0.1475),
      waterTempC: 17,
      viscosityRt: seedRt,
      stepCount: 10,
      volumePerStepL: 1,
    },
    unsaturatedSteps: seedDrySteps,
    saturatedSteps: seedWetSteps,
    minUnsaturatedMmh: Math.min(...seedDrySteps.map((s) => s.infiltrationMmh)),
    minSaturatedMmh: Math.min(...seedWetSteps.map((s) => s.infiltrationMmh)),
    updatedAt: "2026-12-01T10:30:00Z",
  },
  {
    id: "example-02",
    testCode: "EXAMPLE 02",
    projectName: "Sample Site B (Draft Demo)",
    clientName: "Sample Client B (Anonymized)",
    testDate: "2026-12-01",
    address: "Via Demo 24, Sample Town",
    gpsLat: "45.40120",
    gpsLng: "9.68540",
    gpsAccuracyM: 4,
    testDepthM: 3.0,
    soilBottomDepthM: 2.1,
    notes: "Anonymized draft example showing partial Dry Soil run ready to resume.",
    status: "DRAFT",
    config: {
      tubeDiameterMm: 295,
      tubeRadiusM: 0.1475,
      tubeAreaSqm: computeTubeArea(0.1475),
      waterTempC: 15,
      viscosityRt: computeRt(15),
      stepCount: 5,
      volumePerStepL: 1,
    },
    unsaturatedSteps: seedDrySteps.slice(0, 3),
    saturatedSteps: [],
    minUnsaturatedMmh: Math.min(...seedDrySteps.slice(0, 3).map((s) => s.infiltrationMmh)),
    minSaturatedMmh: null,
    updatedAt: "2026-12-01T11:15:00Z",
  },
];
