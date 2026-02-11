import { GridConfig } from '../../../../../../shared/components/ag-grid/ag-grid/ag-grid.component';
import { FieldConfig } from '../../../../../../shared/components/filter-form/filter-form.component';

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
import { ColDef } from 'ag-grid-community';
const COLUMNS: ColDef[] = [
  {
    field: 'IMEI_no',
    headerName: 'IMEI No',
    headerTooltip: 'Device IMEI Number',
  },
  {
    field: 'date',
    headerName: 'Date',
    headerTooltip: 'Date',
  },
  {
    field: 'packet_count',
    headerName: 'Packet Count',
    headerTooltip: 'Packet Count',
  },
  {
    field: 'total_rain',
    headerName: 'Total Rain',
    headerTooltip: 'Total Rain',
  },
];

export function getGridConfig(type?: number): GridConfig {
  return {
    theme: 'alpine',
    autoHeight: true,
    Title: 'Inactive Location List Report',
    // autoSizeColumns: true,
    columns: COLUMNS,
    fitColumnsOnGridReady: true,
  };
}
