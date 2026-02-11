import { ColDef } from 'ag-grid-community';
import {
  COMMON_COLUMNS,
  RAIN_COLUMNS,
  REM_COLUMNS,
  STATION_TYPES,
  TEMP_COLUMNS,
} from '../../validate-data/state-service/store';
import { FieldConfig } from '../../../../../shared/components/filter-form/filter-form.component';
export const FOOTER_COLUMNS: ColDef<any>[] = [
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
      if (params.data.status === 4) {
        const span = document.createElement('span');
        span.innerText = 'Done';
        span.style.color = '#666';
        span.style.fontStyle = 'italic';
        span.setAttribute('data-value', 'Done');
        return span;
      }
      if (params.data.status === 3) {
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
    getQuickFilterText: (params: any) => {
      if (params.data.status > 3) {
        return 'Done';
      }
      return '';
    },
  },
  {
    headerName: 'Authorizer Remarks',
    field: 'authorizer_remarks',
    resizable: true,
    cellRenderer: (params: any) => {
      if (params.data.status === 3) {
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
          params.data.authorizer_remarks = (
            event.target as HTMLInputElement
          ).value;
        });
        return input;
      } else {
        return params.value ? params.value : '';
      }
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
