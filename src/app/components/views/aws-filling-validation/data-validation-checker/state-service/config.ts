import { ColDef } from 'ag-grid-community';
import { FieldConfig } from '../../../../../shared/components/filter-form/filter-form.component';
import {
  COMMON_COLUMNS,
  RAIN_COLUMNS,
  REM_COLUMNS,
  STATION_TYPES,
  TEMP_COLUMNS,
} from '../../validate-data/state-service/store';
import { GridConfig } from '../../../../../shared/services/grid-modal.service';
export const filterFields: FieldConfig[] = [
  {
    name: 'project',
    label: 'Project/User',
    type: 'select',
    placeholder: 'Select project/user',
    class: 'col-md-2',
    options: [],
    required: true,
    emitValueChanges: true,
  },
  {
    name: 'station',
    label: 'Station Type',
    type: 'select',
    placeholder: 'Select station type',
    class: 'col-md-2',
    options: [],
    required: true,
  },
  // {
  //   name: 'data',
  //   label: 'Data Status',
  //   type: 'select',
  //   placeholder: 'Select data status',
  //   class: 'col-md-2',
  //   options: [],
  //   required: true,
  //   multiple: true,
  // },
  {
    name: 'state',
    label: 'State',
    type: 'select',
    placeholder: 'Select state',
    class: 'col-md-2',
    options: [],
    required: true,
    emitValueChanges: true,
  },
  {
    name: 'district',
    label: 'District',
    type: 'select',
    placeholder: 'Select District',
    class: 'col-md-2',
    options: [],
    emitValueChanges: true,
    multiple: true,
  },
  {
    name: 'block',
    label: 'Block',
    type: 'select',
    placeholder: 'Select block',
    class: 'col-md-2',
    options: [],
    emitValueChanges: true,
    multiple: true,
  },
  {
    name: 'location',
    label: 'Location',
    type: 'select',
    placeholder: 'Select location',
    class: 'col-md-2',
    options: [],
    emitValueChanges: true,
    multiple: true,
  },
  {
    name: 'from',
    label: 'Date From',
    type: 'date',
    class: 'col-md-2',
    placeholder: 'Select start date',
    maxDate: -1,
    required: true,
  },
  {
    name: 'to',
    label: 'Date To',
    type: 'date',
    class: 'col-md-2',
    placeholder: 'Select end date',
    maxDate: -1,
    required: true,
  },
];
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
      container.style.marginTop = '5px';
      // ✅ Case 1: Done statuses
      if (params.data.status > 2) {
        const span = document.createElement('span');
        span.innerText = 'Done';
        span.style.color = '#666';
        span.style.fontStyle = 'italic';
        span.setAttribute('data-value', 'Done');
        container.appendChild(span);
        return container;
      }
      if (params.data.status === 2) {
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.checked = params?.data?.isChecked ? true : false;
        // input.disabled = params?.data?.is_rejected ? true : false;
        // input.title = params?.data?.is_rejected ? 'Data has been rejected' : '';
        input.addEventListener('click', (event) => {
          event.stopPropagation();
          if (params.context?.componentParent) {
            params.context.componentParent.onActionCellClick(params);
          }
        });
        container.appendChild(input);
      }
      return container;
    },
    width: 100,
    getQuickFilterText: (params) => {
      if ([3, 4].includes(params.data.status)) {
        return 'Done';
      }
      return '';
    },
  },
  {
    headerName: 'Checker Remarks',
    field: 'checker_remarks',
    width: 100,
    cellRenderer: (params: any) => {
      if (params.data.status === 2) {
        const input = document.createElement('input');
        input.type = 'text';
        input.value = params.value || '';
        input.style.width = '90%';
        input.style.borderRadius = '4px';
        input.style.height = '30px';
        input.style.borderColor = '#b0c6e8';
        input.style.padding = '5px';
        input.style.borderWidth = '.1px';
        input.style.marginTop = '3px';
        input.addEventListener('input', (event) => {
          event.stopPropagation();
          params.data.checker_remarks = (
            event.target as HTMLInputElement
          ).value;
        });
        return input;
      }
      return params.value ? params.value : '';
    },
  },
  {
    headerName: 'Maker Remarks',
    field: 'maker_remarks',
    width: 130,
    editable: true,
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
// Point data columns for checker (read-only, without InputCellRendererComponent)
export const POINT_DATA_BASE_COLUMNS_READONLY: ColDef[] = [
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

    // No cellRenderer - read-only display only
  },
];

export const POINT_DATA_TEMP_COLUMNS_READONLY: ColDef[] = [
  {
    field: 'Temp',
    headerName: 'Temp',
    headerClass: 'inactivetabHad',
    headerTooltip: 'Temperature',
    width: 80,

    resizable: true,
    // No cellRenderer
  },
  {
    field: 'MinTemp',
    headerName: 'MinT',
    resizable: true,
    headerClass: 'inactivetabHad',
    headerTooltip: 'Min Temperature',
    width: 80,

    // No cellRenderer
  },
  {
    field: 'MaxTemp',
    headerName: 'MaxT',
    resizable: true,
    headerClass: 'inactivetabHad',
    headerTooltip: 'Max Temperature',
    width: 80,

    // No cellRenderer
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

export const POINT_DATA_REM_COLUMNS_READONLY: ColDef[] = [
  {
    field: 'Moisture',
    headerName: 'Moisture',
    headerClass: 'inactivetabHad',
    headerTooltip: 'Moisture',
    filter: true,
    width: 95,

    // No cellRenderer
  },
  {
    field: 'MinMoisture',
    headerName: 'MinM',
    headerClass: 'inactivetabHad',
    headerTooltip: 'Minimum Moisture',
    filter: true,
    width: 80,

    // No cellRenderer
  },
  {
    field: 'MaxMoisture',
    headerName: 'MaxM',
    headerClass: 'inactivetabHad',
    headerTooltip: 'Max Moisture',
    filter: true,
    width: 80,

    // No cellRenderer
  },
  {
    field: 'WindSpeed',
    headerName: 'WS',
    headerClass: 'inactivetabHad',
    headerTooltip: 'Wind Speed',
    filter: true,
    width: 80,

    // No cellRenderer
  },
  {
    field: 'WindDirection',
    headerName: 'WD',
    headerClass: 'inactivetabHad',
    headerTooltip: 'Wind Direction',
    filter: true,

    // No cellRenderer
  },
  {
    field: 'Gust',
    headerName: 'Gust',
    headerClass: 'inactivetabHad',
    headerTooltip: 'Gust',
    filter: true,

    // No cellRenderer
  },
  {
    field: 'MWDG',
    headerName: 'MWDG',
    headerClass: 'inactivetabHad',
    headerTooltip: 'MWDG',
    filter: true,
  },
  {
    field: 'MWTG',
    headerName: 'MWTG',
    headerClass: 'inactivetabHad',
    headerTooltip: 'MWTG',
    filter: true,
  },
  {
    field: 'SWD',
    headerName: 'SWD',
    headerClass: 'inactivetabHad',
    headerTooltip: 'SWD',
    filter: true,

    // No cellRenderer
  },
  {
    field: 'SWS',
    headerName: 'SWS',
    headerClass: 'inactivetabHad',
    headerTooltip: 'SWS',
    filter: true,

    // No cellRenderer
  },
];

export const POINT_DATA_END_COLUMNS_READONLY: ColDef[] = [
  {
    field: 'PanelVoltage',
    headerName: 'PV',
    headerTooltip: 'Panel Voltage',
  },
  {
    field: 'SgnSt',
    headerName: 'Signal Strength',
    headerTooltip: 'Signal Strength',
  },
  {
    field: 'BatteryVoltage',
    headerName: 'BV',
    headerTooltip: 'Battery Voltage',
    valueGetter: (params: any) => {
      return params.data?.BatteryVoltage || '';
    },
  },
  {
    field: 'source',
    headerName: 'Source',
    headerTooltip: 'Source',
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
// Function to get point data columns by station type (read-only)
export function getColumnsByStationTypePointReadOnly(
  stationId: string
): ColDef[] {
  let stationColumns: ColDef[] = [];

  if (stationId === STATION_TYPES.AWS) {
    stationColumns = [
      ...POINT_DATA_TEMP_COLUMNS_READONLY,
      ...POINT_DATA_REM_COLUMNS_READONLY,
    ];
  } else if (stationId === STATION_TYPES.ARG) {
    stationColumns = [];
  } else if (stationId === STATION_TYPES.TRH) {
    stationColumns = [...POINT_DATA_TEMP_COLUMNS_READONLY];
  }

  // Combine: common + station-specific + footer
  return [
    ...POINT_DATA_BASE_COLUMNS_READONLY,
    ...stationColumns,
    ...POINT_DATA_END_COLUMNS_READONLY,
  ];
}

// Function to get point grid config (read-only)
export function getPointGridConfigReadOnly(stationId?: string): GridConfig {
  return {
    theme: 'alpine',
    enableColumnResizing: true,
    autoHeight: true,
    columns: stationId
      ? getColumnsByStationTypePointReadOnly(stationId)
      : POINT_DATA_BASE_COLUMNS_READONLY,
  };
}
