import { FieldConfig } from '../../../../../shared/components/filter-form/filter-form.component';
import { ColDef } from 'ag-grid-community';
export const filterFields: FieldConfig[] = [
  {
    name: 'project',
    label: 'Project/User',
    type: 'select',
    placeholder: 'Select project/user',
    class: 'col-md-2',
    options: [],
    required: true,
  },
];
export const columns: ColDef[] = [
  {
    field: 'date',
    headerName: 'Start Date',
    sortable: true,
    filter: true,
    width: 100,
  },
  {
    field: 'level1_name',
    headerName: 'State',
    sortable: true,
    filter: true,
    width: 100,
  },
  {
    field: 'level2_name',
    headerName: 'District',
    sortable: true,
    filter: true,
    width: 120,
  },
  {
    field: 'level3_name',
    headerName: 'Block',
    sortable: true,
    filter: true,
    width: 120,
  },
  {
    field: 'location_name',
    headerName: 'Location',
    sortable: true,
    filter: true,
    width: 120,
  },
  {
    field: 'old_imei_no',
    headerName: 'Old IMEI',
    sortable: true,
    filter: true,
    width: 150,
  },
  {
    field: 'new_imei_no',
    headerName: 'New IMEI',
    sortable: true,
    filter: true,
    width: 150,
  },
  {
    field: 'mapping_site_id',
    headerName: 'Mapping SiteID',
    sortable: true,
    filter: true,
    width: 130,
  },
  {
    field: 'mapping_cdid',
    headerName: 'Mapping CDID',
    sortable: true,
    filter: true,
    width: 130,
  },
  {
    field: 'data_site_id',
    headerName: 'Data SiteID',
    sortable: true,
    filter: true,
    width: 120,
  },
  {
    field: 'data_cdid',
    headerName: 'Data CDID',
    sortable: true,
    filter: true,
    width: 120,
  },
];
export function getGridConfig() {
  return {
    theme: 'alpine',
    autoHeight: true,
    Title: 'Site Mismatch Report',
    autoSizeColumns: true,
    columns: columns,
  };
}
