"use strict";

module.exports = function(parsedData, prefix) {
  const values = [];
  if (!parsedData.bms_array || !parsedData.bms_array.master) {
    return values;
  }

  const master = parsedData.bms_array.master;
  const slave = parsedData.bms_array.slave?.["0"];
  if (!slave) return values;

  // Data from WiFi module WebSocket under STATUS message
  values.push({ path: `${prefix}.date`, value: master.date });
  values.push({ path: `${prefix}.time`, value: master.time });
  values.push({ path: `${prefix}.current`, value: master.ibat });
  values.push({ path: `${prefix}.errorAddress`, value: master.erro.addr });
  values.push({ path: `${prefix}.errorConnectionState`, value: master.erro.con_st });
  values.push({ path: `${prefix}.errorMessage`, value: master.error });
  values.push({ path: `${prefix}.errorPresent`, value: master.erro.present });
  values.push({ path: `${prefix}.errorStatus`, value: master.erro.st });
  values.push({ path: `${prefix}.maxCellVoltage`, value: master.maxcell });
  values.push({ path: `${prefix}.minCellVoltage`, value: master.mincell });
  values.push({ path: `${prefix}.stateOfCharge`, value: master.soc });
  values.push({ path: `${prefix}.stateOfHealth`, value: master.soh });
  values.push({ path: `${prefix}.voltage`, value: master.vbat });
  values.push({ path: `${prefix}.bmsTemperature`, value: slave.temp_bms });
  values.push({ path: `${prefix}.slaveAddress`, value: slave.address });
  values.push({ path: `${prefix}.slaveCellCount`, value: slave.st_celic });
  values.push({ path: `${prefix}.slaveTempSensorStatus`, value: slave.st_temp });
  // Process temperature entries.
  Object.entries(slave.temp || {}).forEach(([key, value], index) => {
    values.push({ path: `${prefix}.cellTemperature${index + 1}`, value });
  });
  // Process resistance entries.
  Object.entries(slave.res || {}).forEach(([key, value], index) => {
    values.push({ path: `${prefix}.cellResistance${index + 1}`, value });
  });
  // Process voltage entries.
  Object.entries(slave.nap || {}).forEach(([key, value], index) => {
    values.push({ path: `${prefix}.cellVoltage${index + 1}`, value });
  });
  return values;
};
