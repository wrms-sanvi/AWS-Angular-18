export interface validateState {
  isLoading: boolean;
  projectList?: any;
  projectOptions?: { name: string; id: any }[];
  level1List?: Record<string, Record<string, any>>; // nested object for states per project
  level2List?: Record<string, Record<string, Record<string, any>>>; // nested object for district/station per project/state
  selectedProject?: string;
  stateOptions?: { name: string; id: any }[];
  districtOptions?: { name: string; id: any }[];
  locationOptions?: { name: string; id: any }[];
  stationOptions?: { name: string; id: any }[];
  dataStatusOptions?: { name: string; id: any }[];
  recoveryActions?: any;
  reportData?: any;
  raiseRemarks?: any;
  error?: any;
}
export const initialState: validateState = {
  isLoading: false,
  projectList: null,
  recoveryActions: null,
  raiseRemarks: null,
  error: null,
  reportData: [],
};
import { ColDef } from 'ag-grid-community';
import {
  GridColumnConfig,
  GridConfig,
  InputCellRendererComponent,
} from '../../../../../shared/components/ag-grid/ag-grid/ag-grid.component';
import { VALIDATION_RULES } from '../../../../../shared/utils/shared-utility';

// Common columns for all stations
export const COMMON_COLUMNS: ColDef[] = [
  {
    headerName: 'DST',
    field: 'level2_name',
    pinned: 'left',
    headerTooltip: 'District',
    width: 100,

    maxWidth: 100,
  },
  {
    headerName: 'Block',
    field: 'level3_name',
    pinned: 'left',
    headerTooltip: 'Block',
    maxWidth: 130,
  },
  {
    headerName: 'Loc_ID',
    field: 'location_id',
    pinned: 'left',
    headerTooltip: 'Location ID',
    valueGetter: (params: any) => {
      return `${params.data?.location_id}-${params.data?.location_name}`;
    },
    maxWidth: 160,
  },
  {
    headerName: 'Date',
    field: 'date',
    pinned: 'left',
    valueFormatter: (params: any) => {
      if (params.value) {
        return new Date(params.value).toLocaleDateString();
      }
      return '';
    },
    maxWidth: 100,
  },
  {
    headerName: 'T/B',
    field: 'total_active_backup',
    pinned: 'left',
    headerTooltip: 'Total/Blank Count',
    cellRenderer: (params: any) => {
      const total = params.data?.total || 0;
      const active = params.data?.total_blank || 0;
      return `${total}/${active}`;
    },
    onCellClicked: (params: any) => {
      if (params.context?.componentParent) {
        params.context.componentParent.onTBCellClick(params);
      }
    },
    cellClass: 'cursor-pointer',
    cellStyle: { color: '#3E43A1', cursor: 'pointer' },
    maxWidth: 70,
  },
  {
    headerName: 'OC',
    field: 'original_count',
    headerTooltip: 'Original Count',
    maxWidth: 70,
  },
  {
    headerName: 'FC',
    field: 'filled_count',
    headerTooltip: 'Filled Count',
    maxWidth: 70,
  },
  {
    headerName: 'WG',
    field: 'winds_gap',
    headerTooltip: 'Winds Gap',
  },
];
export const RAIN_COLUMNS: ColDef[] = [
  {
    headerName: 'F_RF',
    field: 'final_rain',
    headerTooltip: 'Final Rainfall',
    valueGetter: (params: any) => {
      return params.data?.final_rain ?? '';
    },
    width: 100,
  },
  {
    headerName: 'B_RF',
    field: 'backup_rain',
    headerTooltip: 'Backup Rainfall',
    valueGetter: (params: any) => {
      return params.data?.backup_rain ?? '';
    },
    width: 100,
  },
];
export const TEMP_COLUMNS: ColDef[] = [
  {
    headerName: 'F_Temp',
    field: 'final_temp',
    headerTooltip: 'Final Temperature',
    valueGetter: (params: any) => {
      return params.data?.final_temp ?? '';
    },
    width: 100,
  },
  {
    headerName: 'B_Temp',
    field: 'backup_temp',
    headerTooltip: 'Backup Temperature',
    valueGetter: (params: any) => {
      return params.data?.backup_temp ?? '';
    },
    width: 100,
  },
  {
    headerName: 'F_MaxT',
    field: 'final_max_temp',
    headerTooltip: 'Final Max Temperature',
    valueGetter: (params: any) => {
      return params.data?.final_max_temp ?? '';
    },
    width: 100,
  },
  {
    headerName: 'B_MaxT',
    field: 'backup_max_temp',
    headerTooltip: 'Backup Max Temperature',
    valueGetter: (params: any) => {
      return params.data?.backup_max_temp ?? '';
    },
    width: 100,
  },
  {
    headerName: 'F_MinT',
    field: 'final_min_temp',
    headerTooltip: 'Final Min Temperature',
    valueGetter: (params: any) => {
      return params.data?.final_min_temp ?? '';
    },
    width: 100,
  },
  {
    headerName: 'B_MinT',
    field: 'backup_min_temp',
    headerTooltip: 'Backup Min Temperature',
    valueGetter: (params: any) => {
      return params.data?.backup_min_temp ?? '';
    },
    width: 100,
  },
];
// AWS Station specific columns (67c7f059000ebae1e5775ceb)
export const REM_COLUMNS: ColDef[] = [
  // Temperature Columns

  // Humidity Columns
  {
    headerName: 'F_RHM',
    field: 'final_RHM',
    headerTooltip: 'Final Relative Humidity Morning',
    valueGetter: (params: any) => {
      return params.data?.final_RHM ?? '';
    },
    width: 100,
  },
  {
    headerName: 'B_RHM',
    field: 'backup_RHM',
    headerTooltip: 'Backup Relative Humidity Morning',
    valueGetter: (params: any) => {
      return params.data?.backup_RHM ?? '';
    },
    width: 100,
  },
  {
    headerName: 'F_RHE',
    field: 'final_RHE',
    headerTooltip: 'Final Relative Humidity Evening',
    valueGetter: (params: any) => {
      return params.data?.final_RHE ?? '';
    },
    width: 100,
  },
  {
    headerName: 'B_RHE',
    field: 'backup_RHE',
    headerTooltip: 'Backup Relative Humidity Evening',
    valueGetter: (params: any) => {
      return params.data?.backup_RHE ?? '';
    },
    width: 100,
  },
  // Wind Columns
  {
    headerName: 'F_MWS',
    field: 'final_windspeed',
    headerTooltip: 'Final Wind Speed',
    valueGetter: (params: any) => {
      return params.data?.final_windspeed ?? '';
    },
    width: 100,
  },
  {
    headerName: 'B_MWS',
    field: 'backup_windspeed',
    headerTooltip: 'Backup Wind Speed',
    valueGetter: (params: any) => {
      return params.data?.backup_windspeed ?? '';
    },
    width: 100,
  },
  {
    headerName: 'F_SWD',
    field: 'final_wind_direction',
    headerTooltip: 'Final Wind Direction',
    valueGetter: (params: any) => {
      return params.data?.final_wind_direction ?? '';
    },
    width: 100,
  },
  {
    headerName: 'B_SWD',
    field: 'backup_wind_direction',
    headerTooltip: 'Backup Wind Direction',
    valueGetter: (params: any) => {
      return params.data?.backup_wind_direction ?? '';
    },
    width: 100,
  },
  {
    headerName: 'F_SWT',
    field: 'final_sws',
    headerTooltip: 'Final SWS',
    valueGetter: (params: any) => {
      return params.data?.final_sws ?? '';
    },
    width: 100,
  },
  {
    headerName: 'B_SWT',
    field: 'backup_swd',
    headerTooltip: 'Backup SWD',
    valueGetter: (params: any) => {
      return params.data?.backup_swd ?? '';
    },
    width: 100,
  },
  // Additional Wind Columns
  {
    headerName: 'F_MWSG',
    field: 'final_gust',
    headerTooltip: 'Final Wind Gust',
    valueGetter: (params: any) => {
      return params.data?.final_gust ?? '';
    },
    width: 100,
  },
  {
    headerName: 'B_MWSG',
    field: 'backup_gust',
    headerTooltip: 'Backup Wind Gust',
    valueGetter: (params: any) => {
      return params.data?.backup_gust ?? '';
    },
    width: 100,
  },
  {
    headerName: 'F_WDG',
    field: 'final_mwdg',
    headerTooltip: 'Final Wind Direction Gauge',
    valueGetter: (params: any) => {
      return params.data?.final_mwdg ?? '';
    },
    width: 100,
  },
  {
    headerName: 'B_WDG',
    field: 'backup_mwdg',
    headerTooltip: 'Backup Wind Direction Gauge',
    valueGetter: (params: any) => {
      return params.data?.backup_mwdg ?? '';
    },
    width: 100,
  },
  {
    headerName: 'F_MWTG',
    field: 'final_mwtg',
    headerTooltip: 'Final MWTG',
    valueGetter: (params: any) => {
      return params.data?.final_mwtg ?? '';
    },
    width: 100,
  },
  {
    headerName: 'B_MWTG',
    field: 'backup_mwtg',
    headerTooltip: 'Backup MWTG',
    valueGetter: (params: any) => {
      return params.data?.backup_mwtg ?? '';
    },
    width: 100,
  },
  // Atmospheric Pressure (AWS only)
  {
    headerName: 'F_AP',
    field: 'final_ap',
    headerTooltip: 'Final Atmospheric Pressure',
    valueGetter: (params: any) => {
      return params.data?.final_ap ?? '';
    },
    width: 100,
  },
  {
    headerName: 'B_AP',
    field: 'backup_ap',
    headerTooltip: 'Backup Atmospheric Pressure',
    valueGetter: (params: any) => {
      return params.data?.backup_ap ?? '';
    },
    width: 120,
  },
];

// Common footer columns
export const FOOTER_COLUMNS: ColDef[] = [
  {
    headerName: 'Backup count',
    field: 'total_backup',
    width: 120,
    cellRenderer: (params: any) => {
      const totalBackup = params.data.total_backup || '0';
      const totalActiveBackup = params.data.total_active_backup || '0';
      return `${totalBackup} / ${totalActiveBackup}`;
    },
    onCellClicked: (params: any) => {
      if (params.context?.componentParent) {
        params.context.componentParent.onBackupCountCellClick(params);
      }
    },
    cellClass: 'cursor-pointer',
    cellStyle: { color: '#3E43A1' },
  },
  {
    headerName: 'Actions',
    field: 'actions',
    cellRenderer: (params: any) => {
      const container = document.createElement('div');
      container.style.display = 'flex';
      container.style.alignItems = 'center';
      container.style.justifyContent = 'center'; // Center items horizontally
      container.style.gap = '6px'; // Give space between elements
      container.style.marginTop = '10px';
      // ✅ Case 1: Done statuses
      if ([2, 3, 4].includes(params.data.status)) {
        const span = document.createElement('span');
        span.innerText = 'Done';
        span.style.color = '#666';
        span.style.fontStyle = 'italic';
        span.setAttribute('data-value', 'Done');
        container.appendChild(span);
        return container;
      }
      if (params.data.status === 1) {
        const input = document.createElement('input');
        input.type = 'checkbox';
        // input.style.marginTop = '10px';
        input.disabled = !params?.data?.is_filling;
        input.checked = params?.data?.isChecked ? true : false;
        input.addEventListener('click', (event) => {
          event.stopPropagation();
          if (params.context?.componentParent) {
            params.context.componentParent.onActionCellClick(params);
          }
        });
        if (params.data.is_rejected === true) {
          const icon = document.createElement('i');
          icon.className = 'fa fa-eye'; // bootstrap repeat icon
          icon.style.cursor = 'pointer';
          icon.style.fontSize = '14px';
          icon.title = 'Refill Required';
          icon.style.color = '#567dc4';
          icon.addEventListener('click', () => {
            if (params.context?.componentParent) {
              params.context.componentParent.getRejectedData(params);
            }
          });
          container.appendChild(icon);
        }
        container.appendChild(input);
      }
      return container;
    },
    width: 100,
    getQuickFilterText: (params) => {
      if ([2, 3, 4].includes(params.data.status)) {
        return 'Done';
      }
      return '';
    },
  },
  {
    headerName: 'Maker Remarks',
    field: 'maker_remarks',
    width: 130,
    editable: true,
  },
  {
    headerName: 'Checker Remarks',
    field: 'checker_remarks',
    width: 130,
  },
  {
    headerName: 'Authorizer Remarks',
    field: 'authorizer_remarks',
    width: 130,
  },
  {
    headerName: 'Stage-data processed',
    field: 'status',
    width: 150,
    cellRenderer: (params: any) => {
      const status = params.value;
      if (status === 1) return 'Pending from maker';
      if (status === 2) return 'Pending from checker';
      if (status === 3) return 'Pending from authorizer';
      if (status === 4) return 'Completed';
      if (params.data?.is_rejected) return 'Rejected';
      return 'Unknown';
    },
  },
];

// Station type IDs
export const STATION_TYPES = {
  AWS: '67c7f059000ebae1e5775ceb',
  ARG: '67c7f084000ebae1e5775cec',
  TRH: '67c7f0c6000ebae1e5775ced',
};

/**
 * Get columns based on station type
 * @param stationId Station ID
 * @returns Array of column definitions
 */
export function getColumnsByStationType(stationId: string): ColDef[] {
  let stationColumns: ColDef[] = [];

  if (stationId === STATION_TYPES.AWS) {
    stationColumns = [...TEMP_COLUMNS, ...RAIN_COLUMNS, ...REM_COLUMNS];
  } else if (stationId === STATION_TYPES.ARG) {
    stationColumns = [...RAIN_COLUMNS];
  } else if (stationId === STATION_TYPES.TRH) {
    stationColumns = [...TEMP_COLUMNS, ...REM_COLUMNS];
  }

  // Combine: common + station-specific + footer
  // return [...COMMON_COLUMNS, ...stationColumns, ...FOOTER_COLUMNS];
  return [...COMMON_COLUMNS, ...stationColumns, ...FOOTER_COLUMNS];
}

export function getGridConfig(stationId?: string) {
  return {
    theme: 'alpine',
    autoHeight: true,
    Title: 'AWS Filling Validation Report',
    autoSizeColumns: true,
    columns: stationId
      ? getColumnsByStationType(stationId)
      : [...COMMON_COLUMNS, ...FOOTER_COLUMNS],
  };
}

// Point List on click of total/blank count
export const POINT_DATA_BASE_COLUMNS: ColDef[] = [
  {
    field: 'SiteID',
    headerName: 'Site id',
    headerClass: 'inactivetabHad',
    headerTooltip: 'Site Id',
    width: 80,
    resizable: true,
    pinned: true,
  },
  {
    field: 'CDID',
    headerName: 'CDID',
    headerClass: 'inactivetabHad',
    headerTooltip: 'CDID',
    width: 80,
    pinned: true,
    resizable: true,
  },
  {
    field: 'IMEINo',
    headerName: 'IMEI No',
    headerClass: 'inactvetabHad',
    headerTooltip: 'IMEI No',
    width: 100,
    pinned: true,
    resizable: true,
  },
  {
    field: 'DeviceDate',
    headerName: 'Device Date',
    headerClass: 'inactivetabHad',
    headerTooltip: 'Device Date',
    width: 100,
    resizable: true,
    pinned: true,
  },
  {
    field: 'Rain',
    headerName: 'Rain',
    headerClass: 'inactivetabHad',
    headerTooltip: 'Rain',
    width: 80,
    resizable: true,

    cellRenderer: InputCellRendererComponent,
    ...VALIDATION_RULES.Rain,
  },
  // {
  //   field: 'CRain',
  //   headerName: 'CRain',
  //   headerClass: 'inactivetabHad',
  //   headerTooltip: 'CRain',
  //   width: 80,
  //
  //   cellRenderer: InputCellRendererComponent,
  //   ...VALIDATION_RULES.CRain,
  // },
];
export const POINT_DATA_TEMP_COLUMNS: GridColumnConfig[] = [
  {
    field: 'Temp',
    headerName: 'Temp',
    headerClass: 'inactivetabHad',
    headerTooltip: 'Temperature',
    width: 80,

    resizable: true,
    cellRenderer: InputCellRendererComponent,
    valueType: 'number',
    ...VALIDATION_RULES.Temp,
  },
  {
    field: 'MinTemp',
    headerName: 'MinT',
    resizable: true,
    cellRenderer: InputCellRendererComponent,
    headerClass: 'inactivetabHad',
    headerTooltip: 'Min Temperature',
    width: 80,

    ...VALIDATION_RULES.MinTemp,
  },
  {
    field: 'MaxTemp',
    headerName: 'MaxT',
    resizable: true,
    cellRenderer: InputCellRendererComponent,
    headerClass: 'inactivetabHad',
    headerTooltip: 'Max Temperature',
    width: 80,

    ...VALIDATION_RULES.MaxTemp,
  },
  {
    field: 'DMinTemp',
    headerName: 'DMinTemp',
    headerClass: 'inactivetabHad',
    headerTooltip: 'Daily Min Temperature',
    width: 80,

    resizable: true,
  },
  {
    field: 'DMaxTemp',
    headerName: 'DMaxTemp',
    headerClass: 'inactivetabHad',
    headerTooltip: 'Daily Max Temperature',
    width: 80,

    resizable: true,
  },
];
export const POINT_DATA_REM_COLUMNS: ColDef[] = [
  {
    field: 'Moisture',
    headerName: 'Moisture',
    headerClass: 'inactivetabHad',
    headerTooltip: 'Moisture',
    filter: true,
    width: 95,

    cellRenderer: InputCellRendererComponent,
    ...VALIDATION_RULES.Moisture,
  },

  {
    field: 'MinMoisture',
    headerName: 'MinM',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Minimum Moisture',

    filter: true,
    width: 80,

    cellRenderer: InputCellRendererComponent,
    ...VALIDATION_RULES.MinMoisture,
  },
  {
    field: 'MaxMoisture',
    headerName: 'MaxM',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Max Moisture',

    filter: true,
    width: 80,

    cellRenderer: InputCellRendererComponent,
    ...VALIDATION_RULES.MaxMoisture,
  },

  {
    field: 'WindSpeed',
    headerName: 'WS',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Wind Speed',

    filter: true,
    width: 80,

    cellRenderer: InputCellRendererComponent,
    ...VALIDATION_RULES.WindSpeed,
  },

  {
    field: 'WindDirection',
    headerName: 'WD',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Wind Direction',

    filter: true,

    cellRenderer: InputCellRendererComponent,
    ...VALIDATION_RULES.WindDirection,
  },

  {
    field: 'Gust',
    headerName: 'Gust',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Gust',

    filter: true,

    cellRenderer: InputCellRendererComponent,
    ...VALIDATION_RULES.Gust,
  },
  {
    field: 'MWDG',
    headerName: 'MWDG',

    headerClass: 'inactivetabHad',
    headerTooltip: 'MWDG',

    filter: true,

    cellRenderer: InputCellRendererComponent,
    ...VALIDATION_RULES.MWDG,
  },
  {
    field: 'MWTG',
    headerName: 'MWTG',

    headerClass: 'inactivetabHad',
    headerTooltip: 'MWTG',

    filter: true,
    cellRenderer: InputCellRendererComponent,
  },

  {
    field: 'SWD',
    headerName: 'SWD',

    headerClass: 'inactivetabHad',
    headerTooltip: 'SWD',

    filter: true,

    cellRenderer: InputCellRendererComponent,
    ...VALIDATION_RULES.SWD,
  },
  {
    field: 'SWS',
    headerName: 'SWS',

    headerClass: 'inactivetabHad',
    headerTooltip: 'SWS',

    filter: true,

    cellRenderer: InputCellRendererComponent,
    ...VALIDATION_RULES.SWS,
  },
];
export const POINT_DATA_END_COLUMNS: ColDef[] = [
  {
    field: 'PanelVoltage',
    headerName: 'PV',
    headerTooltip: 'Panel Voltage',

    cellRenderer: InputCellRendererComponent,
    ...VALIDATION_RULES.PanelVoltage,
  },
  {
    field: 'SgnSt',
    headerName: 'Signal Strength',
    headerTooltip: 'Signal Strength',

    width: 90,
    // cellRenderer: InputCellRendererComponent,
  },
  // {
  //   field: 'AP',
  //   headerName: 'AP',
  //   headerTooltip: 'Signal Strength',
  //   width: 90,
  //
  //   // cellRenderer: InputCellRendererComponent,
  // },
  {
    field: 'BatteryVoltage',
    headerName: 'BV',
    headerTooltip: 'Battery Voltage',
    width: 80,

    // cellRenderer: InputCellRendererComponent,
  },

  {
    field: 'source',
    headerName: 'Source',
    headerTooltip: 'Source',

    width: 80,
  },
  {
    field: 'status',
    headerName: 'Status',
    headerTooltip: 'Status',

    width: 80,
  },
  {
    field: 'LogDate',
    headerName: 'Log Date',
    headerTooltip: 'Log Date',
    width: 150,
  },

  {
    field: 'create_date',
    headerName: 'Create date',
    width: 150,
  },
];
export function getColumnsByStationTypePoint(stationId: string): ColDef[] {
  let stationColumns: ColDef[] = [];

  if (stationId === STATION_TYPES.AWS) {
    stationColumns = [...POINT_DATA_TEMP_COLUMNS, ...POINT_DATA_REM_COLUMNS];
  } else if (stationId === STATION_TYPES.ARG) {
    stationColumns = [];
  } else if (stationId === STATION_TYPES.TRH) {
    stationColumns = [...POINT_DATA_TEMP_COLUMNS];
  }

  // Combine: common + station-specific + footer
  return [
    ...POINT_DATA_BASE_COLUMNS,
    ...stationColumns,
    ...POINT_DATA_END_COLUMNS,
  ];
}
export function getPointGridConfig(stationId?: string): GridConfig {
  return {
    theme: 'alpine',
    autoHeight: true,
    Title: 'AWS Filling Validation Report',
    autoSizeColumns: true,
    enableColumnResizing: true,
    columns: stationId
      ? getColumnsByStationTypePoint(stationId)
      : COMMON_COLUMNS,
  };
}

// Backup Modal
const BASE_COLUMNS_BACKUP = [
  {
    headerName: 'SN',
    field: 'id',
    width: 90,

    headerClass: 'inactivetabHad',
    headerTooltip: 'Serial No',

    cellRenderer: (params: any) => {
      return params.node.rowIndex + 1;
    },
  },
  {
    field: 'location_id',
    headerName: 'LocId',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Location Id',

    filter: true,
    width: 120,
    cellRenderer: (params: any) => {
      if (params.data.source === 'web' && !params.value) {
        return `<input type="text" class="editable-cell-input" value="${
          params.value || ''
        }" />`;
      }
      return params.value || '';
    },
  },
  {
    field: 'date',
    headerName: 'Date',
    headerClass: 'inactivetabHad',
    headerTooltip: 'Device Date',

    filter: true,
    width: 120,
    cellRenderer: (params: any) => {
      return params.value || '';
    },
  },
  {
    field: 'distance',
    headerName: 'Dist',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Distance',

    filter: true,
    // width: 250,
    minwidth: 80,
    width: 120,
  },
  {
    field: 'data_count',
    headerName: 'DC',
    cellStyle: {
      cursor: 'pointer', // Add pointer cursor to indicate clickable
      color: '#0d6efd', // Add link color (optional)
    },
    headerClass: 'inactivetabHad',
    headerTooltip: 'Data Count',
    filter: true,

    width: 120,
    onCellClicked: (params: any) => {
      if (params.context?.componentParent) {
        params.context.componentParent.onDataCountCellClick(params);
      }
    },
  },
];
const TEMP_COLUMNS_BACKUP = [
  {
    field: 'average_temp',
    headerName: 'AT',

    headerClass: 'inactivetabHad',
    headerTooltip: 'A_Temp',

    filter: true,
    width: 70,
  },
  {
    field: 'min_temp',
    headerName: 'MinT',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Min Temperature',

    filter: true,
    width: 70,
  },
  {
    field: 'max_temp',
    headerName: 'MaxT',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Max Temperature',

    filter: true,
    width: 70,
  },
  {
    field: 'Dmin_temp',
    headerName: 'DMinT',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Daily Min Temperature',

    filter: true,
    width: 70,
  },
  {
    field: 'Dmax_temp',
    headerName: 'DMaxT',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Daily Max Temperature',

    filter: true,
    width: 80,
  },
];
const ARG_COL_BACKUP = [
  {
    field: 'rain',
    headerName: 'RF',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Rain',

    filter: true,
    width: 120,
  },
];
const AP_COL_BACKUP = [
  {
    field: 'AP',
    headerName: 'AP',

    headerClass: 'inactivetabHad',
    headerTooltip: 'AP',

    filter: true,
    width: 120,
  },
];
const AWS_COL_BACKUP = [
  {
    field: 'rain',
    headerName: 'RF',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Rain',

    filter: true,
    width: 70,
  },
  {
    field: 'rhm',
    headerName: 'RHM',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Relative Humidity Morning',

    filter: true,
    width: 80,
  },
  {
    field: 'rhe',
    headerName: 'RHE',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Relative Humidity Evening',

    filter: true,
    width: 80,
  },
  {
    field: 'wind_speed',
    headerName: 'WS',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Wind Speed',

    filter: true,
    width: 80,
  },
  {
    field: 'wind_direction',
    headerName: 'WD',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Wind Direction',

    filter: true,
    width: 80,
  },
];
export function getColumnsByStationTypeBackup(stationId: string): ColDef[] {
  let stationColumns: ColDef[] = [];

  if (stationId === STATION_TYPES.AWS) {
    stationColumns = [...TEMP_COLUMNS_BACKUP, ...AWS_COL_BACKUP];
  } else if (stationId === STATION_TYPES.ARG) {
    stationColumns = [...ARG_COL_BACKUP, ...AP_COL_BACKUP];
  } else if (stationId === STATION_TYPES.TRH) {
    stationColumns = [...TEMP_COLUMNS_BACKUP, ...ARG_COL_BACKUP];
  }

  // Combine: common + station-specific + footer
  return [...BASE_COLUMNS_BACKUP, ...stationColumns];
}
export function getBackupGridConfig(stationId?: string): GridConfig {
  return {
    theme: 'alpine',
    autoHeight: true,
    Title: 'AWS Filling Validation Report',
    autoSizeColumns: true,
    enableColumnResizing: true,
    columns: stationId
      ? getColumnsByStationTypeBackup(stationId)
      : COMMON_COLUMNS,
  };
}

// Backup Point
export const BACKUP_POINT_BASE_COLUMNS = [
  {
    field: 'location_id',
    headerName: 'Location Id',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Location Id',

    width: 135,
    cellRenderer: (params: any) => {
      if (params.data.source === 'web' && !params.value) {
        return `<input type="text" class="editable-cell-input" value="${
          params.value || ''
        }" />`;
      }
      return params.value || '';
    },
  },
  {
    field: 'IMEINo',
    headerName: 'IMEI No',

    headerClass: 'inactivetabHad',
    headerTooltip: 'IMEI No',

    width: 150,
    cellClass: 'textAlignment',
  },
  {
    field: 'DeviceDate',
    headerName: 'Device Date',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Device Date',

    width: 200,
    cellClass: 'textAlignment',
  },
  {
    field: 'LogDate',
    headerName: 'Log Date',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Log Date',

    width: 180,
  },
  {
    field: 'create_date',
    headerName: 'Create date',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Create date',

    width: 180,
  },
  {
    field: 'source',
    headerName: 'Source',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Source',

    width: 80,

    cellClass: 'textAlignment',
  },
  {
    field: 'status',
    headerName: 'Status',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Status',

    width: 90,

    cellClass: 'textAlignment',
  },
];
export const BACKUP_POINT_RAIN_COLUMNS = [
  {
    field: 'Rain',
    headerName: 'Rain',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Rain',

    width: 120,

    cellClass: 'textAlignment',
  },
  {
    field: 'CRain',
    headerName: 'CRain',

    headerClass: 'inactivetabHad',
    headerTooltip: 'CRain',

    width: 120,

    cellClass: 'textAlignment',
  },
];
export const BACKUP_POINT_TEMP_COLUMNS = [
  {
    field: 'Temp',
    headerName: 'Temperature',

    headerClass: 'inactivetabHad',
    width: 120,
  },
  {
    field: 'MinTemp',
    headerName: 'MinTemp',

    headerClass: 'inactivetabHad',
    sortable: true,
    headerTooltip: 'Minimum Temperature',
    filter: true,
    width: 100,
    valueFormatter: (params: any) => params.value || '',
  },
  {
    field: 'MaxTemp',
    headerName: 'Max Temp',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Maximum Temperature',

    width: 100,
    valueFormatter: (params: any) => params.value || '',
  },
  {
    field: 'DMinTemp',
    headerName: 'DMinTemp',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Daily Minimum Temperature',

    width: 120,
    valueFormatter: (params: any) => params.value || '',
  },
  {
    field: 'DMaxTemp',
    headerName: 'DMaxTemp',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Daily Maximum Temperature',

    width: 120,
    valueFormatter: (params: any) => params.value || '',
  },
  {
    field: 'Moisture',
    headerName: 'Moisture',

    headerClass: 'inactivetabHad',

    width: 120,
    valueFormatter: (params: any) => params.value || '',
  },
  {
    field: 'MinMoisture',
    headerName: 'Min Moisture',

    headerClass: 'inactivetabHad',

    width: 120,
    valueFormatter: (params: any) => params.value || '',
  },
  {
    field: 'MaxMoisture',
    headerName: 'Max Moisture',

    headerClass: 'inactivetabHad',

    width: 120,
    valueFormatter: (params: any) => params.value || '',
  },
  {
    field: 'WindSpeed',
    headerName: 'Wind Speed',

    headerClass: 'inactivetabHad',

    width: 120,
    valueFormatter: (params: any) => params.value || '',
  },
  {
    field: 'WindDirection',
    headerName: 'Wind Direction',

    headerClass: 'inactivetabHad',

    width: 120,
    valueFormatter: (params: any) => params.value || '',
  },
  {
    field: 'PanelVoltage',
    headerName: 'Panel Voltage',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Panel Voltage',

    width: 135,

    cellClass: 'textAlignment',
  },
  {
    field: 'Gust',
    headerName: 'Gust',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Gust',

    width: 135,

    cellClass: 'textAlignment',
  },
  {
    field: 'MWTG',
    headerName: 'MWTG',

    headerClass: 'inactivetabHad',
    headerTooltip: 'MWTG',

    width: 135,

    cellClass: 'textAlignment',
  },
  {
    field: 'SWS',
    headerName: 'SWS',

    headerClass: 'inactivetabHad',
    headerTooltip: 'SWS',

    width: 135,

    cellClass: 'textAlignment',
  },
  {
    field: 'SWD',
    headerName: 'SWD',

    headerClass: 'inactivetabHad',
    headerTooltip: 'SWD',

    width: 135,

    cellClass: 'textAlignment',
  },
];
export const BACKUP_POINT_FOOTER_COLUMNS = [
  {
    field: 'BatteryVoltage',
    headerName: 'Battery Voltage',
    headerClass: 'inactivetabHad',
    headerTooltip: 'Battery Voltage',
    valueFormatter: (params: any) => params.data.BatteryVoltage || '',
    width: 135,
    cellClass: 'textAlignment',
  },
  {
    field: 'PanelVoltage',
    headerName: 'Panel Voltage',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Panel Voltage',

    width: 135,

    cellClass: 'textAlignment',
  },
];
export const BACKUP_POINT_AP_COLUMNS = [
  {
    field: 'AP',
    headerName: 'AP',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Rain',

    width: 120,

    cellClass: 'textAlignment',
  },
];
export function getColumnsByStationTypeBackupPoint(
  stationId: string
): ColDef[] {
  let stationColumns: ColDef[] = [];

  if (stationId === STATION_TYPES.AWS) {
    stationColumns = [...BACKUP_POINT_TEMP_COLUMNS, ...BACKUP_POINT_AP_COLUMNS];
  } else if (
    stationId === STATION_TYPES.ARG ||
    stationId === STATION_TYPES.TRH
  ) {
    stationColumns = [...BACKUP_POINT_RAIN_COLUMNS];
  }

  // Combine: common + station-specific + footer
  return [
    ...BACKUP_POINT_BASE_COLUMNS,
    ...stationColumns,
    ...BACKUP_POINT_FOOTER_COLUMNS,
  ];
}
export function getBackupPointGridConfig(stationId?: string): GridConfig {
  return {
    theme: 'alpine',
    autoHeight: true,
    Title: 'Point Data Report',
    autoSizeColumns: true,
    enableColumnResizing: true,
    columns: stationId
      ? getColumnsByStationTypeBackupPoint(stationId)
      : COMMON_COLUMNS,
  };
}
export const CONFIRMATION_COLUMNS: ColDef[] = [
  {
    field: 'date',
    headerName: 'Date',
    sortable: true,
    filter: true,
    width: 120,
  },
  {
    field: 'location_name',
    headerName: 'Location Name',
    sortable: true,
    filter: true,
    width: 180,
  },
  {
    field: 'remarks',
    headerName: 'Remarks',
    sortable: true,
    filter: true,
    width: 110,
    cellRenderer: (params: any) => {
      const input = document.createElement('input');
      input.defaultValue = '';
      input.type = 'text';
      //input.disabled = !params.data.showInputField;
      input.className = 'form-control form-control-sm shadow-none';
      input.id = `remarkInput-${params.data.level1Id || params.rowIndex}`;
      input.placeholder = 'Add Remark';
      input.value = params.value || '';
      input.style.width = '100%';
      input.style.padding = '0px';
      input.addEventListener('change', (event) => {
        event.stopPropagation();
        if (params.node && params.node.setDataValue) {
          params.node.setDataValue(
            'remarks',
            (event.target as HTMLInputElement).value
          );
        }
      });

      // Handle keyboard events explicitly
      input.addEventListener('keydown', (event) => {
        event.stopPropagation();
      });

      // Prevent cell navigation on input focus
      input.addEventListener('focus', (event) => {
        event.stopPropagation();
      });
      return input;
    },
  },
  {
    field: `backup_location_1`,
    headerName: `Backup Location 1`,
    sortable: true,
    filter: true,
    width: 150,
  },
  {
    field: `backup_location_2`,
    headerName: `Backup Location 2`,
    sortable: true,
    filter: true,
    width: 150,
  },
  {
    field: `backup_location_3`,
    headerName: `Backup Location 3`,
    sortable: true,
    filter: true,
    width: 150,
  },
];
export function getConfirmationGridConfig(): GridConfig {
  return {
    theme: 'alpine',
    autoHeight: true,
    Title: 'Point Data Report',
    autoSizeColumns: true,
    enableColumnResizing: true,
    columns: CONFIRMATION_COLUMNS,
  };
}
// Fill Gap Grid Columns
export const FILL_GAP_BASE_COLUMNS: ColDef[] = [
  {
    headerName: 'S.No',
    cellClass: 'textAlignment',
    pinned: 'left',
    cellRenderer: (params: any) => {
      return params.node.rowIndex + 1;
    },
    width: 50,
    // cellStyle: (params: any) => {
    //   if (params.data.IMEINo === '') {
    //     return { backgroundColor: '#ebe8e8' }; // Light gray for blank IMEI No rows
    //   }
    //   return { backgroundColor: 'transparent' };
    // },
  },
  {
    field: 'DeviceDate',
    headerName: 'Device Date',
    headerTooltip: 'Device Date',
    pinned: 'left',
    width: 130,
    cellClass: 'textAlignment',
    valueGetter: (params: any) => {
      return params.data.DeviceDate;
    },
  },
  {
    field: 'IMEINo',
    headerName: 'IMEI No',
    headerClass: 'inactivetabHad',
    headerTooltip: 'IMEI No',
    sortable: true,
    filter: true,
    pinned: 'left',
    width: 90,
    cellClass: 'textAlignment',
  },
  {
    field: 'SiteID',
    headerName: 'Site Id',
    headerClass: 'inactivetabHad',
    headerTooltip: 'Site Id',
    sortable: true,
    filter: true,
    pinned: 'left',
    width: 70,
    cellClass: 'textAlignment',
  },
];

export const FILL_GAP_RAIN_COLUMNS: ColDef[] = [
  {
    field: 'Rain',
    headerName: 'Rain',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Rain',
    sortable: true,
    filter: true,
    width: 90,

    cellClass: 'textAlignment',
    cellRendererSelector: (params: any) => {
      debugger;
      if (params.data?.IMEINo === '') {
        return undefined; // Show as read-only text
      }
      return {
        component: InputCellRendererComponent,
      };
    },
    ...VALIDATION_RULES.Rain,
  },
];

export const FILL_GAP_TEMP_COLUMNS: ColDef[] = [
  {
    field: 'Temp',
    headerName: 'Temp',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Temperature',
    sortable: true,
    filter: true,
    width: 90,

    cellClass: 'textAlignment',
    cellRendererSelector: (params: any) => {
      debugger;
      if (params.data?.IMEINo === '') {
        return undefined; // Show as read-only text
      }
      return {
        component: InputCellRendererComponent,
      };
    },
    ...VALIDATION_RULES.Temp,
  },
  {
    field: 'MinTemp',
    headerName: 'MinTemp',

    headerClass: 'inactivetabHad',
    headerTooltip: 'MinTemp',
    sortable: true,
    filter: true,
    width: 90,

    cellClass: 'textAlignment',
    cellRendererSelector: (params: any) => {
      debugger;
      if (params.data?.IMEINo === '') {
        return undefined; // Show as read-only text
      }
      return {
        component: InputCellRendererComponent,
      };
    },
    ...VALIDATION_RULES.MinTemp,
  },
  {
    field: 'MaxTemp',
    headerName: 'MaxTemp',

    headerClass: 'inactivetabHad',
    headerTooltip: 'MaxTemp',
    sortable: true,
    filter: true,
    width: 90,

    cellClass: 'textAlignment',
    cellRendererSelector: (params: any) => {
      debugger;
      if (params.data?.IMEINo === '') {
        return undefined; // Show as read-only text
      }
      return {
        component: InputCellRendererComponent,
      };
    },
    ...VALIDATION_RULES.MaxTemp,
  },
];

export const FILL_GAP_AWS_COLUMNS: ColDef[] = [
  {
    field: 'Moisture',
    headerName: 'Moisture',
    headerClass: 'inactivetabHad',
    headerTooltip: 'Moisture',
    sortable: true,
    filter: true,

    cellClass: 'textAlignment',
    width: 90,
    cellRendererSelector: (params: any) => {
      debugger;
      if (params.data?.IMEINo === '') {
        return undefined; // Show as read-only text
      }
      return {
        component: InputCellRendererComponent,
      };
    },
    ...VALIDATION_RULES.Moisture,
  },
  {
    field: 'MinMoisture',
    headerName: 'Min Moisture',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Min Moisture',
    sortable: true,
    filter: true,
    width: 120,

    cellClass: 'textAlignment',
    cellRendererSelector: (params: any) => {
      debugger;
      if (params.data?.IMEINo === '') {
        return undefined; // Show as read-only text
      }
      return {
        component: InputCellRendererComponent,
      };
    },
    ...VALIDATION_RULES.MinMoisture,
  },
  {
    field: 'MaxMoisture',
    headerName: 'Max Moisture',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Max Moisture',
    sortable: true,
    filter: true,
    width: 120,

    cellClass: 'textAlignment',
    cellRendererSelector: (params: any) => {
      debugger;
      if (params.data?.IMEINo === '') {
        return undefined; // Show as read-only text
      }
      return {
        component: InputCellRendererComponent,
      };
    },
    ...VALIDATION_RULES.MaxMoisture,
  },
  {
    field: 'WindSpeed',
    headerName: 'Wind Speed',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Wind Speed',
    sortable: true,
    filter: true,
    width: 110,

    cellClass: 'textAlignment',
    cellRendererSelector: (params: any) => {
      debugger;
      if (params.data?.IMEINo === '') {
        return undefined; // Show as read-only text
      }
      return {
        component: InputCellRendererComponent,
      };
    },
    ...VALIDATION_RULES.WindSpeed,
  },
  {
    field: 'WindDirection',
    headerName: 'WindDirection',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Wind Direction',
    sortable: true,
    filter: true,
    width: 120,

    cellClass: 'textAlignment',
    cellRendererSelector: (params: any) => {
      debugger;
      if (params.data?.IMEINo === '') {
        return undefined; // Show as read-only text
      }
      return {
        component: InputCellRendererComponent,
      };
    },
    ...VALIDATION_RULES.WindDirection,
  },
  {
    field: 'Gust',
    headerName: 'Gust',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Gust',
    sortable: true,
    filter: true,
    width: 90,

    cellClass: 'textAlignment',
    cellRendererSelector: (params: any) => {
      debugger;
      if (params.data?.IMEINo === '') {
        return undefined; // Show as read-only text
      }
      return {
        component: InputCellRendererComponent,
      };
    },
    ...VALIDATION_RULES.Gust,
  },
  {
    field: 'MWDG',
    headerName: 'MWDG',

    headerClass: 'inactivetabHad',
    headerTooltip: 'MWDG',
    sortable: true,
    filter: true,
    width: 130,

    cellClass: 'textAlignment',
    cellRendererSelector: (params: any) => {
      debugger;
      if (params.data?.IMEINo === '') {
        return undefined; // Show as read-only text
      }
      return {
        component: InputCellRendererComponent,
      };
    },
    ...VALIDATION_RULES.MWDG,
  },
  {
    field: 'MWTG',
    headerName: 'MWTG',
    headerClass: 'inactivetabHad',
    headerTooltip: 'MWTG',
    sortable: true,
    filter: true,
    width: 130,

    cellClass: 'textAlignment',
    // MWTG has custom datetime validation, will need special handling in component
    cellRendererSelector: (params: any) => {
      debugger;
      if (params.data?.IMEINo === '') {
        return undefined; // Show as read-only text
      }
      return {
        component: InputCellRendererComponent,
      };
    },
    ...VALIDATION_RULES.MWTG,
  },
  {
    field: 'SWS',
    headerName: 'SWS',
    headerClass: 'inactivetabHad',
    headerTooltip: 'SWS',
    sortable: true,
    filter: true,
    width: 90,

    cellClass: 'textAlignment',
    cellRendererSelector: (params: any) => {
      debugger;
      if (params.data?.IMEINo === '') {
        return undefined; // Show as read-only text
      }
      return {
        component: InputCellRendererComponent,
      };
    },
    ...VALIDATION_RULES.SWS,
  },
  {
    field: 'SWD',
    headerName: 'SWD',
    headerClass: 'inactivetabHad',
    headerTooltip: 'SWD',
    sortable: true,
    filter: true,
    width: 90,

    cellClass: 'textAlignment',
    cellRendererSelector: (params: any) => {
      debugger;
      if (params.data?.IMEINo === '') {
        return undefined; // Show as read-only text
      }
      return {
        component: InputCellRendererComponent,
      };
    },
    ...VALIDATION_RULES.SWD,
  },
  {
    field: 'AtmosphericPressure',
    headerName: 'AP',
    headerClass: 'inactivetabHad',
    headerTooltip: 'Atmospheric Pressure',
    sortable: true,
    filter: true,
    width: 90,

    cellClass: 'textAlignment',
    cellRendererSelector: (params: any) => {
      debugger;
      if (params.data?.IMEINo === '') {
        return undefined; // Show as read-only text
      }
      return {
        component: InputCellRendererComponent,
      };
    },
  },
];

export const FILL_GAP_FOOTER_COLUMNS: ColDef[] = [
  {
    field: 'PanelVoltage',
    headerName: 'PV',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Panel Voltage',
    sortable: true,
    filter: true,
    width: 90,

    cellClass: 'textAlignment',
    cellRendererSelector: (params: any) => {
      debugger;
      if (params.data?.IMEINo === '') {
        return undefined; // Show as read-only text
      }
      return {
        component: InputCellRendererComponent,
      };
    },
    ...VALIDATION_RULES.PanelVoltage,
  },
  {
    field: 'BatteryVoltage',
    headerName: 'BV',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Battery Voltage',
    sortable: true,
    filter: true,
    width: 100,

    cellClass: 'textAlignment',
  },
  {
    field: 'SgnSt',
    headerName: 'Sig_Stren',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Signal Strength',
    sortable: true,
    filter: true,
    width: 100,

    cellClass: 'textAlignment',
  },
  {
    field: 'source',
    headerName: 'Source',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Source',
    sortable: true,
    filter: true,
    width: 85,

    cellClass: 'textAlignment',
  },
  {
    field: 'Lat',
    headerName: 'Lat',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Lat',
    sortable: true,
    filter: true,
    width: 100,
    cellClass: 'textAlignment',
  },
  {
    field: 'Lgt',
    headerName: 'Lgt',

    headerClass: 'inactivetabHad',
    headerTooltip: 'Lgt',
    sortable: true,
    filter: true,
    width: 100,
    cellClass: 'textAlignment',
  },
];

// ARG specific base columns (has CDID field)
export const FILL_GAP_ARG_BASE_COLUMNS: ColDef[] = [
  ...FILL_GAP_BASE_COLUMNS,
  {
    field: 'CDID',
    headerName: 'CDID',

    headerClass: 'inactivetabHad',
    headerTooltip: 'CDID',
    sortable: true,
    filter: true,
    width: 90,
    cellClass: 'textAlignment',
  },
];

/**
 * Get fill gap columns based on station type
 * @param stationId Station ID
 * @returns Array of column definitions
 */
export function getColumnsByStationTypeFillGap(stationId: string): ColDef[] {
  let baseColumns: ColDef[] = FILL_GAP_BASE_COLUMNS;
  let stationColumns: ColDef[] = [];

  if (stationId === STATION_TYPES.AWS) {
    // AWS: Base + Rain + Temp + AWS-specific columns + Footer
    stationColumns = [
      ...FILL_GAP_RAIN_COLUMNS,
      ...FILL_GAP_TEMP_COLUMNS,
      ...FILL_GAP_AWS_COLUMNS,
    ];
  } else if (stationId === STATION_TYPES.ARG) {
    // ARG: ARG Base (with CDID) + Rain + Footer
    stationColumns = [...FILL_GAP_RAIN_COLUMNS];
  } else if (stationId === STATION_TYPES.TRH) {
    // TRH (ARG with Temp): Base + Rain + Temp + Footer
    stationColumns = [...FILL_GAP_RAIN_COLUMNS, ...FILL_GAP_TEMP_COLUMNS];
  }

  return [...baseColumns, ...stationColumns, ...FILL_GAP_FOOTER_COLUMNS];
}

/**
 * Get fill gap grid configuration
 * @param stationId Station ID
 * @returns Grid configuration
 */
export function getFillGapGridConfig(stationId?: string): GridConfig {
  return {
    theme: 'alpine',
    autoHeight: true,
    Title: 'Fill Gap Data',
    autoSizeColumns: true,
    enableColumnResizing: true,
    columns: stationId
      ? getColumnsByStationTypeFillGap(stationId)
      : [...FILL_GAP_BASE_COLUMNS, ...FILL_GAP_FOOTER_COLUMNS],
  };
}
export const requiredFieldsByStation: { [key: string]: string[] } = {
  '67c7f059000ebae1e5775ceb': [
    // AWS
    'Rain',
    'Temp',
    'MinTemp',
    'MaxTemp',
    'Moisture',
    'MinMoisture',
    'MaxMoisture',
    'WindSpeed',
    'WindDirection',
    'PanelVoltage',
    'BatteryVoltage',
    'Gust',
    'MWDG',
    'MWTG',
    'SWS',
    'SWD',
  ],
  '67c7f084000ebae1e5775cec': [
    // ARG
    'Rain',
    'PanelVoltage',
    'BatteryVoltage',
  ],
  '67c7f0c6000ebae1e5775ced': [
    // ARG Temperature (TRH)
    'Rain',
    'Temp',
    'MinTemp',
    'MaxTemp',
    'PanelVoltage',
    'BatteryVoltage',
  ],
};
