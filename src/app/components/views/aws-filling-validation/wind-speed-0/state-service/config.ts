import { FieldConfig } from '../../../../../shared/components/filter-form/filter-form.component';
import { ColDef } from 'ag-grid-community';
import { GridConfig } from '../../../../../shared/components/ag-grid/ag-grid/ag-grid.component';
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
];
const columns: ColDef[] = [
  {
    field: 'state',
    headerName: 'State',
  },
  {
    field: 'district',
    headerName: 'District',
  },
  {
    field: 'block',
    headerName: 'Block',
  },
  {
    field: 'locationId',
    headerName: 'Loc(ID)',
  },
  {
    field: 'noDaysPending',
    headerName: 'No of days Pending',
  },
  {
    field: 'date',
    headerName: 'Date',
  },
  {
    field: 'lastVisitDate',
    headerName: 'Last visit date',
  },
];
export function getGridConfig(): GridConfig {
  return {
    theme: 'alpine',
    autoHeight: true,
    Title: 'Inactive Location List Report',
    columns: columns,
    autoSizeColumns: true,
    enableColumnResizing: true,
    pagination: true,
  };
}
