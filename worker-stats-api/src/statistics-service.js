import {
  blankTotals,
  buildLookups,
  filterRecordsForStatistics,
  finalizeTotals,
  recordDate,
  recordScope,
  round,
  summarizeRecords
} from "./domain.js";

const dimensionGetters = {
  worker: (record) => recordScope(record).workerId || "unknown-worker",
  team: (record) => recordScope(record).teamId || "unknown-team",
  workshop: (record) => recordScope(record).workshopId || "unknown-workshop",
  process: (record) => recordScope(record).processId || "none",
  workType: (record) => record.workType || record.work_type || "unknown",
  shift: (record) => record.shift || "unknown",
  date: (record) => recordDate(record) || "unknown-date"
};

export const getStatisticsSummary = (data, options, user) => {
  const { period, records } = filterRecordsForStatistics(data, options, user);
  const dimensions = buildDimensions(data, records);
  return {
    period,
    scope: {
      type: options.scopeType || "factory",
      id: options.scopeId || null
    },
    totals: summarizeRecords(records),
    dimensions
  };
};

export const getStatisticsDimension = (data, options, user) => {
  const dimension = String(options.dimension || "worker");
  const getter = dimensionGetters[dimension];
  if (!getter) {
    return {
      period: null,
      dimension,
      rows: []
    };
  }

  const { period, records } = filterRecordsForStatistics(data, options, user);
  const rows = groupRecords(data, records, dimension, getter);
  return {
    period,
    dimension,
    rows
  };
};

export const getStatisticsTrend = (data, options, user) => {
  const { period, records } = filterRecordsForStatistics(data, options, user);
  const rows = groupRecords(data, records, "date", dimensionGetters.date)
    .sort((left, right) => left.key.localeCompare(right.key));
  return {
    period,
    rows
  };
};

export const getStatisticsQuality = (data, options, user) => {
  const { period, records } = filterRecordsForStatistics(data, options, user);
  const byProcess = groupRecords(data, records, "process", dimensionGetters.process)
    .sort((left, right) => right.totals.unqualifiedRate - left.totals.unqualifiedRate);
  const byWorker = groupRecords(data, records, "worker", dimensionGetters.worker)
    .sort((left, right) => right.totals.unqualifiedRate - left.totals.unqualifiedRate);
  return { period, byProcess, byWorker };
};

export const getStatisticsDowntime = (data, options, user) => {
  const { period, records } = filterRecordsForStatistics(data, options, user);
  const downtimeRecords = records.filter((record) => (record.workType || record.work_type) === "downtime");
  const byReason = new Map();
  for (const record of downtimeRecords) {
    const reason = record.downtimeReason || record.downtime_reason || "unspecified";
    if (!byReason.has(reason)) {
      byReason.set(reason, blankTotals());
    }
    const bucket = byReason.get(reason);
    bucket.recordCount += 1;
    bucket.downtimeHours += Number(record.downtimeHours || record.downtime_hours || record.workHours || 0);
    bucket.calculatedWage += Number(record.calculatedWage || record.calculated_wage || 0);
  }
  const totalHours = [...byReason.values()].reduce((sum, item) => sum + item.downtimeHours, 0);
  const rows = [...byReason.entries()].map(([reason, totals]) => {
    finalizeTotals(totals);
    return {
      reason,
      totals,
      ratio: totalHours > 0 ? round(totals.downtimeHours / totalHours, 4) : 0
    };
  });
  return { period, rows };
};

const buildDimensions = (data, records) => ({
  byWorker: groupRecords(data, records, "worker", dimensionGetters.worker),
  byTeam: groupRecords(data, records, "team", dimensionGetters.team),
  byWorkshop: groupRecords(data, records, "workshop", dimensionGetters.workshop),
  byProcess: groupRecords(data, records, "process", dimensionGetters.process),
  byWorkType: groupRecords(data, records, "workType", dimensionGetters.workType)
});

export const groupRecords = (data, records, dimension, getter) => {
  const groups = new Map();
  for (const record of records) {
    const key = getter(record);
    if (!groups.has(key)) {
      groups.set(key, { key, name: resolveDimensionName(data, dimension, key), totals: blankTotals() });
    }
    const group = groups.get(key);
    const totals = summarizeRecords([record]);
    group.totals.recordCount += totals.recordCount;
    group.totals.completedQty += totals.completedQty;
    group.totals.qualifiedQty += totals.qualifiedQty;
    group.totals.unqualifiedQty += totals.unqualifiedQty;
    group.totals.workHours += totals.workHours;
    group.totals.overtimeHours += totals.overtimeHours;
    group.totals.downtimeHours += totals.downtimeHours;
    group.totals.trainingHours += totals.trainingHours;
    group.totals.reworkQty += totals.reworkQty;
    group.totals.totalWorkload += totals.totalWorkload;
    group.totals.calculatedWage += totals.calculatedWage;
  }
  return [...groups.values()]
    .map((group) => ({ ...group, totals: finalizeTotals(group.totals) }))
    .sort((left, right) => right.totals.totalWorkload - left.totals.totalWorkload);
};

const resolveDimensionName = (data, dimension, key) => {
  const lookups = buildLookups(data);
  if (dimension === "worker") return lookups.workers.get(key)?.name || key;
  if (dimension === "team") return lookups.teams.get(key)?.name || key;
  if (dimension === "workshop") return lookups.workshops.get(key)?.name || key;
  if (dimension === "process") return lookups.processes.get(key)?.name || key;
  return key;
};
