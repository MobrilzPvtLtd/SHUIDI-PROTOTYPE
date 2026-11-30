import data from './benchmark-data.json';
import { computeRt, computeStepMetrics, computeTubeArea, recalculateAndFlagMinimum, type FieldTestRecord } from './geotech';
export function validationBenchmarks(): FieldTestRecord[] {
  return data.map(item => {
    const rt = computeRt(item.waterTempC);
    const build = (rows: typeof item.unsaturated) => recalculateAndFlagMinimum(rows.map((s, i) => computeStepMetrics(i + 1, s.volumeLiters, s.cumulativeTimeSec, i ? rows[i - 1].cumulativeTimeSec : 0, item.tubeRadiusM, rt)), item.tubeRadiusM, rt);
    const dry = build(item.unsaturated), wet = build(item.saturated);
    return {
      id: item.id, testCode: item.testCode, projectName: item.projectName, clientName: item.clientName,
      testDate: item.testDate, testDepthM: item.testDepthM, soilBottomDepthM: null,
      address: '', gpsLat: '', gpsLng: '', gpsAccuracyM: null,
      notes: `${item.provenance.workbook} | ${item.provenance.sheet} | ${item.provenance.unsaturatedRange} / ${item.provenance.saturatedRange}`,
      status: 'COMPLETED', config: { tubeDiameterMm: item.tubeRadiusM * 2000, tubeRadiusM: item.tubeRadiusM, tubeAreaSqm: computeTubeArea(item.tubeRadiusM), waterTempC: item.waterTempC, viscosityRt: rt, stepCount: item.unsaturated.length, volumePerStepL: 1 },
      unsaturatedSteps: dry.updatedSteps, saturatedSteps: wet.updatedSteps, minUnsaturatedMmh: dry.minMmh, minSaturatedMmh: wet.minMmh, updatedAt: new Date().toISOString(),
    };
  });
}
