import { FieldConfig } from '../../../../../../shared/components/filter-form/filter-form.component';
import { ColDef } from 'ag-grid-community';
import {
  COMMON_COLUMNS_IMEI,
  INGEN_SPECIFIC_COLUMNS,
  TEMP_COLUMNS_IMEI,
  WINDS_REPLICA_SPECIFIC_COLUMNS,
  WINDS_SPECIFIC_COLUMNS,
  MOISTURE_COLUMNS_IMEI,
  WIND_COLUMNS_IMEI,
  RAIN_COLUMNS_IMEI,
  POWER_COLUMNS_IMEI,
  DATE_STATUS_COLUMNS_IMEI,
} from '../../single-imei/state-service/config';
export const filterFields: FieldConfig[] = [
  {
    name: 'from',
    label: 'Date From',
    type: 'date',
    class: 'col-md-2',
    placeholder: 'Select start date',
    maxDate: 1,
    required: true,
  },
  {
    name: 'to',
    label: 'Date To',
    type: 'date',
    class: 'col-md-2',
    placeholder: 'Select end date',
    maxDate: 1,
    required: true,
  },
  {
    name: 'registered_imei',
    label: 'Registered IMEI',
    type: 'select',
    placeholder: 'Select registered IMEI',
    class: 'col-md-2 relative',
    options: [],
    // required: true,
    multiple: true,
    optional: true,
  },
  {
    name: 'unregistered_imei',
    label: 'Unregistered IMEI',
    type: 'text',
    placeholder: 'Enter unregistered IMEI',
    class: 'col-md-2',
    // required: true,
  },
  {
    name: 'type',
    label: 'Type',
    type: 'select',
    placeholder: 'Select type',
    class: 'col-md-2',
    options: [],
    required: true,
  },
];
// const COMMON_COLUMNS: ColDef[] = [
//   {
//     field: 'IMEINo',
//     headerName: 'IMEI No',
//     headerTooltip: 'Device IMEI Number',
//     width: 100,
//   },
//   {
//     field: 'DeviceDate',
//     headerName: 'Device Date',
//     headerTooltip: 'Device Date and Time',
//     width: 100,
//   },
// ];

// // ============ COMMON TEMPERATURE COLUMNS (Shared across types) ============
// const TEMP_COLUMNS: ColDef[] = [
//   {
//     field: 'Temp',
//     headerName: 'Temp',
//     headerTooltip: 'Temperature',
//     width: 100,
//   },
//   {
//     field: 'MinTemp',
//     headerName: 'MinTemp',
//     headerTooltip: 'Minimum Temperature',
//     width: 100,
//   },
//   {
//     field: 'MaxTemp',
//     headerName: 'MaxTemp',
//     headerTooltip: 'Maximum Temperature',
//     width: 100,
//   },
//   {
//     field: 'DMinTemp',
//     headerName: 'DMinTemp',
//     headerTooltip: 'Daily Minimum Temperature',
//     width: 100,
//   },
//   {
//     field: 'DMaxTemp',
//     headerName: 'DMaxTemp',
//     headerTooltip: 'Daily Maximum Temperature',
//     width: 100,
//   },
// ];

// // ============ COMMON MOISTURE COLUMNS (Shared across types) ============
// const MOISTURE_COLUMNS: ColDef[] = [
//   {
//     field: 'Moisture',
//     headerName: 'Moisture',
//     headerTooltip: 'Moisture ',
//     width: 100,
//   },
//   {
//     field: 'MinMoisture',
//     headerName: 'MinMoisture',
//     headerTooltip: 'Minimum Moisture',
//     width: 100,
//   },
//   {
//     field: 'MaxMoisture',
//     headerName: 'MaxMoisture',
//     headerTooltip: 'Maximum Moisture',
//     width: 100,
//   },
// ];

// // ============ COMMON WIND COLUMNS (Shared across types) ============
// const WIND_COLUMNS: ColDef[] = [
//   {
//     field: 'WindSpeed',
//     headerName: 'WindSpeed',
//     headerTooltip: 'WindSpeed',
//     width: 100,
//   },
//   {
//     field: 'WindDirection',
//     headerName: 'WindDirection',
//     headerTooltip: 'WindDirection',
//     width: 100,
//   },
//   {
//     field: 'Gust',
//     headerName: 'Gust',
//     headerTooltip: 'Gust',
//     width: 100,
//   },
//   {
//     field: 'MWDG',
//     headerName: 'MWDG',
//     headerTooltip: 'MWDG',
//     width: 100,
//   },
//   {
//     field: 'MWTG',
//     headerName: 'MWTG',
//     headerTooltip: 'MWTG',
//     width: 100,
//   },
//   {
//     field: 'SWS',
//     headerName: 'SWS',
//     headerTooltip: 'SWS',
//     width: 100,
//   },
//   {
//     field: 'SWD',
//     headerName: 'SWD',
//     headerTooltip: 'SWD',
//     width: 100,
//   },
// ];

// // ============ COMMON RAIN COLUMNS (Shared across types) ============
// const RAIN_COLUMNS: ColDef[] = [
//   {
//     field: 'Rain',
//     headerName: 'Rain',
//     headerTooltip: 'Rain',
//     width: 100,
//   },
//   {
//     field: 'CRain',
//     headerName: 'CRain',
//     headerTooltip: 'CRain',
//     width: 100,
//   },
// ];

// // ============ COMMON BATTERY & POWER COLUMNS (Shared across types) ============
// const POWER_COLUMNS: ColDef[] = [
//   {
//     field: 'BatteryVoltage',
//     headerName: 'BatteryVoltage',
//     headerTooltip: 'BatteryVoltage',
//     width: 100,
//   },
//   {
//     field: 'PanelVoltage',
//     headerName: 'PanelVoltage',
//     headerTooltip: 'PanelVoltage',
//     width: 100,
//   },
// ];

// // ============ COMMON DATE & STATUS COLUMNS (Shared across types) ============
// const DATE_STATUS_COLUMNS: ColDef[] = [
//   {
//     field: 'LogDate',
//     headerName: 'LogDate',
//     headerTooltip: 'LogDate',
//     width: 100,
//   },
//   // {
//   //   field: 'create_date',
//   //   headerName: 'create_date',
//   //   headerTooltip: 'create_date',
//   //   width: 100,
//   //
//   // },
//   {
//     field: 'status',
//     headerName: 'Status',
//     headerTooltip: 'Status',
//     width: 100,
//   },
//   // {
//   //   field: 'SgnSt',
//   //   headerName: 'SgnSt',
//   //   headerTooltip: 'Signal Strength',
//   //   width: 100,
//   //
//   // },
//   // {
//   //   field: 'Tilt_sensor',
//   //   headerName: 'Til Sensor',
//   //   headerTooltip: 'Tilt Sensor',
//   //   width: 100,
//   //
//   // },
// ];

// // ============ TYPE 1: INGEN SPECIFIC COLUMNS ============
// const INGEN_SPECIFIC_COLUMNS: ColDef[] = [
//   {
//     field: 'Sno',
//     headerName: 'S No',
//     headerTooltip: 'Serial Number',
//     width: 100,
//   },
//   {
//     field: 'SType',
//     headerName: 'SType',
//     headerTooltip: 'Serial Type',
//     width: 100,
//   },
//   {
//     field: 'FirmwareVersion',
//     headerName: 'Firmware',
//     headerTooltip: 'Firmware Version',
//     width: 100,
//   },
//   {
//     field: 'DataValid',
//     headerName: 'DataValid',
//     headerTooltip: 'DataValid',
//     width: 100,
//   },
//   {
//     field: 'Lat',
//     headerName: 'Lat',
//     headerTooltip: 'Latitude',
//     width: 100,
//   },
//   {
//     field: 'LatDir',
//     headerName: 'LatDir',
//     headerTooltip: 'Latitude Direction',
//     width: 100,
//   },
//   {
//     field: 'Lgt',
//     headerName: 'Longitude',
//     headerTooltip: 'Longitude Location',
//     width: 100,
//   },
//   {
//     field: 'LgtDir',
//     headerName: 'LgtDir',
//     headerTooltip: 'Longitude Direction',
//     width: 100,
//   },
//   {
//     field: 'Altitude',
//     headerName: 'Altitude',
//     headerTooltip: 'Altitude',
//     width: 100,
//   },
//   {
//     field: 'Sunshine',
//     headerName: 'Sunshine',
//     headerTooltip: 'Sunshine',
//     width: 100,
//   },
//   {
//     field: 'WaterTemp',
//     headerName: 'WaterTemp',
//     headerTooltip: 'WaterTemp',
//     width: 100,
//   },
//   {
//     field: 'GlassTemp',
//     headerName: 'GlassTemp',
//     headerTooltip: 'GlassTemp',
//     width: 100,
//   },
//   {
//     field: 'WaterLevelTimeCnt',
//     headerName: 'WaterLevelTimeCnt',
//     headerTooltip: 'WaterLevelTimeCnt',
//     width: 100,
//   },
//   {
//     field: 'AtmosphericPressure',
//     headerName: 'AtmosphericPressure',
//     headerTooltip: 'AtmosphericPressure',
//     width: 100,
//   },
//   {
//     field: 'SecBatteryVoltage',
//     headerName: 'SecBatteryVoltage',
//     headerTooltip: 'SecBatteryVoltage',
//     width: 100,
//   },
//   {
//     field: 'SupplyVoltage',
//     headerName: 'SupplyVoltage',
//     headerTooltip: 'SupplyVoltage',
//     width: 100,
//   },
//   {
//     field: 'Frequency',
//     headerName: 'Frequency',
//     headerTooltip: 'Frequency',
//     width: 100,
//   },
//   {
//     field: 'MsgMode',
//     headerName: 'MsgMode',
//     headerTooltip: 'MsgMode',
//     width: 100,
//   },
//   {
//     field: 'SurfaceTemp',
//     headerName: 'SurfaceTemp',
//     headerTooltip: 'SurfaceTemp',
//     width: 100,
//   },
//   {
//     field: 'SolarRadiation',
//     headerName: 'SolarRadiation',
//     headerTooltip: 'SolarRadiation',
//     width: 100,
//   },
//   {
//     field: 'BucketConnected',
//     headerName: 'BucketConnected',
//     headerTooltip: 'BucketConnected',
//     width: 100,
//   },
//   {
//     field: 'Wind1',
//     headerName: 'Wind1',
//     headerTooltip: 'Wind1 ',
//     width: 100,
//   },
//   {
//     field: 'SoilMoisture',
//     headerName: 'SoilMoisture',
//     headerTooltip: 'SoilMoisture',
//     width: 100,
//   },
//   {
//     field: 'SoilMoisture1',
//     headerName: 'SoilMoisture1',
//     headerTooltip: 'SoilMoisture1',
//     width: 100,
//   },
//   {
//     field: 'SoilMoisture2',
//     headerName: 'SoilMoisture2',
//     headerTooltip: 'SoilMoisture2',
//     width: 100,
//   },
//   {
//     field: 'SoilMoisture3',
//     headerName: 'SoilMoisture3',
//     headerTooltip: 'SoilMoisture3',
//     width: 100,
//   },
//   {
//     field: 'SoilMoisture4',
//     headerName: 'SoilMoisture4',
//     headerTooltip: 'SoilMoisture4',
//     width: 100,
//   },
//   {
//     field: 'SoilTemperature',
//     headerName: 'SoilTemperature',
//     headerTooltip: 'SoilTemperature',
//     width: 100,
//   },
//   {
//     field: 'SoilTemperature1',
//     headerName: 'SoilTemperature1',
//     headerTooltip: 'SoilTemperature1',
//     width: 100,
//   },
//   {
//     field: 'SoilTemperature2',
//     headerName: 'SoilTemperature2',
//     headerTooltip: 'SoilTemperature2',
//     width: 100,
//   },
//   {
//     field: 'SoilTemperature3',
//     headerName: 'SoilTemperature3',
//     headerTooltip: 'SoilTemperature3',
//     width: 100,
//   },
//   {
//     field: 'SoilTemperature4',
//     headerName: 'SoilTemperature4',
//     headerTooltip: 'SoilTemperature4',
//     width: 100,
//   },
//   {
//     field: 'LeafWetness',
//     headerName: 'LeafWetness',
//     headerTooltip: 'LeafWetness',
//     width: 100,
//   },
//   {
//     field: 'PhoneNo',
//     headerName: 'PhoneNo',
//     headerTooltip: 'PhoneNo',
//     width: 100,
//   },
//   {
//     field: 'EvapRate',
//     headerName: 'EvapRate',
//     headerTooltip: 'EvapRate',
//     width: 100,
//   },
//   {
//     field: 'Server',
//     headerName: 'Server',
//     headerTooltip: 'Server',
//     width: 100,
//   },
//   {
//     field: 'RainSensorFail',
//     headerName: 'RainSensorFail',
//     headerTooltip: 'RainSensorFail',
//     width: 100,
//   },
//   {
//     field: 'CPUTime',
//     headerName: 'CPUTime',
//     headerTooltip: 'CPUTime',
//     width: 100,
//   },
//   {
//     field: 'Receiver',
//     headerName: 'Receiver',
//     headerTooltip: 'Receiver',
//     width: 100,
//   },
//   {
//     field: 'SIM',
//     headerName: 'SIM',
//     headerTooltip: 'SIM',
//     width: 100,
//   },
//   {
//     field: 'Temp2',
//     headerName: 'Temp2',
//     headerTooltip: 'Temp2',
//     width: 100,
//   },
//   {
//     field: 'MinTemp2',
//     headerName: 'MinTemp2',
//     headerTooltip: 'MinTemp2',
//     width: 100,
//   },
//   {
//     field: 'MaxTemp2',
//     headerName: 'MaxTemp2',
//     headerTooltip: 'MaxTemp2',
//     width: 100,
//   },
//   {
//     field: 'Moisture2',
//     headerName: 'Moisture2',
//     headerTooltip: 'Moisture2',
//     width: 100,
//   },
//   {
//     field: 'MinMoisture2',
//     headerName: 'MinMoisture2',
//     headerTooltip: 'MinMoisture2',
//     width: 100,
//   },
//   {
//     field: 'MaxMoisture2',
//     headerName: 'MaxMoisture2',
//     headerTooltip: 'MaxMoisture2',
//     width: 100,
//   },
//   {
//     field: 'DP',
//     headerName: 'DP',
//     headerTooltip: 'DP',
//     width: 100,
//   },
//   {
//     field: 'DWLR',
//     headerName: 'DWLR',
//     headerTooltip: 'DWLR',
//     width: 100,
//   },
//   {
//     field: 'AWLR1',
//     headerName: 'AWLR1',
//     headerTooltip: 'AWLR1',
//     width: 100,
//   },
//   {
//     field: 'AWLR2',
//     headerName: 'AWLR2',
//     headerTooltip: 'AWLR2',
//     width: 100,
//   },
//   {
//     field: 'AWLR3',
//     headerName: 'AWLR3',
//     headerTooltip: 'AWLR3',
//     width: 100,
//   },
// ];

// // ============ TYPE 2: WINDS SPECIFIC COLUMNS ============
// const WINDS_SPECIFIC_COLUMNS: ColDef[] = [
//   // {
//   //   field: 'SiteID',
//   //   headerName: 'SiteID',
//   //   headerTooltip: 'SiteID',
//   //   width: 100,
//   // },
//   {
//     field: 'FirmwareVersion',
//     headerName: 'Firmware',
//     headerTooltip: 'Firmware Version',
//     width: 150,
//   },
//   {
//     field: 'Lat',
//     headerName: 'Lat',
//     headerTooltip: 'Latitude',
//     width: 100,
//   },
//   {
//     field: 'LatDir',
//     headerName: 'LatDir',
//     headerTooltip: 'Latitude Direction',
//     width: 100,
//   },
//   {
//     field: 'Lgt',
//     headerName: 'Longitude',
//     headerTooltip: 'Longitude Location',
//     width: 100,
//   },
//   {
//     field: 'LgtDir',
//     headerName: 'LgtDir',
//     headerTooltip: 'Longitude Direction',
//     width: 100,
//   },
//   {
//     field: 'AtmosphericPressure',
//     headerName: 'AP',
//     headerTooltip: 'Atmospheric Pressure',
//     width: 100,
//   },
//   {
//     field: 'source',
//     headerName: 'source',
//     headerTooltip: 'source',
//     width: 100,
//   },
// ];

// // ============ TYPE 3: WINDS REPLICA SPECIFIC COLUMNS ============
// const WINDS_REPLICA_SPECIFIC_COLUMNS: ColDef[] = [
//   {
//     field: 'FirmwareVersion',
//     headerName: 'Firmware',
//     headerTooltip: 'Firmware Version',
//     width: 150,
//   },
//   {
//     field: 'Lat',
//     headerName: 'Lat',
//     headerTooltip: 'Latitude',
//     width: 100,
//   },
//   {
//     field: 'LatDir',
//     headerName: 'LatDir',
//     headerTooltip: 'Latitude Direction',
//     width: 100,
//   },
//   {
//     field: 'Lgt',
//     headerName: 'Longitude',
//     headerTooltip: 'Longitude Location',
//     width: 100,
//   },
//   {
//     field: 'LgtDir',
//     headerName: 'LgtDir',
//     headerTooltip: 'Longitude Direction',
//     width: 100,
//   },
//   {
//     field: 'station_pressure',
//     headerName: 'SP',
//     headerTooltip: 'Station Pressure',
//     width: 100,
//   },
//   {
//     field: 'PROVIDER_ID',
//     headerName: 'PROVIDERID',
//     headerTooltip: 'PROVIDER ID',
//     width: 100,
//   },
//   {
//     field: 'STATION_ID',
//     headerName: 'STATIONID',
//     headerTooltip: 'STATION ID',
//     width: 100,
//   },
//   {
//     field: 'Device_ID',
//     headerName: 'DeviceID',
//     headerTooltip: 'Device ID',
//     width: 100,
//   },
//   {
//     field: 'DeviceDateGMT',
//     headerName: 'DeviceDateGMT',
//     headerTooltip: 'Device Date GMT',
//     width: 100,
//   },
//   {
//     field: 'mean_sea_level_pressure',
//     headerName: 'MSLP',
//     headerTooltip: 'Mean Sea Level Pressure',
//     width: 100,
//   },
//   {
//     field: 'Snowfall',
//     headerName: 'Snowfall',
//     headerTooltip: 'Snowfall',
//     width: 100,
//   },
//   {
//     field: 'Snowfall_Cumulative',
//     headerName: 'Snowfall_Cumulative',
//     headerTooltip: 'Snowfall Cumulative',
//     width: 100,
//   },
// ];
function getColumnsAccordingToType(type?: number): ColDef[] {
  let typeSpecificColumns: ColDef[] = [];

  switch (type) {
    case 1:
      // Type 1: INGEN = common + temp + moisture + wind + rain + power + specific + date/status
      typeSpecificColumns = [...INGEN_SPECIFIC_COLUMNS];
      break;
    case 2:
      // Type 2: WINDS = common + temp + moisture + wind + rain + power + specific + date/status
      typeSpecificColumns = [...WINDS_SPECIFIC_COLUMNS];
      break;
    case 3:
      // Type 3: WINDS REPLICA = common + temp + moisture + wind + rain + power + specific + date/status
      typeSpecificColumns = [...WINDS_REPLICA_SPECIFIC_COLUMNS];
      break;
    default:
      return [];
  }

  // Combine: common + type-specific columns
  return [
    ...COMMON_COLUMNS_IMEI,
    ...typeSpecificColumns,
    ...TEMP_COLUMNS_IMEI,
    ...MOISTURE_COLUMNS_IMEI,
    ...WIND_COLUMNS_IMEI,
    ...RAIN_COLUMNS_IMEI,
    ...POWER_COLUMNS_IMEI,
    ...DATE_STATUS_COLUMNS_IMEI,
  ];
}
export function getGridConfig(type?: number) {
  return {
    theme: 'alpine',
    autoHeight: true,
    Title: 'Inactive Location List Report',
    autoSizeColumns: true,
    columns: type ? getColumnsAccordingToType(type) : [],
  };
}
