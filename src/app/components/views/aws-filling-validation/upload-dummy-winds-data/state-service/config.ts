import { FieldConfig } from '../../../../../shared/components/filter-form/filter-form.component';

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
  {
    name: 'data_frequency',
    label: 'Data Frequency',
    type: 'select',
    placeholder: 'Select data frequency',
    class: 'col-md-2',
    options: [
      { name: '--Select--', id: '' },
      { name: '15Min', id: '15' },
      { name: '60Min', id: '60' },
    ],
    required: true,
  },
  {
    name: 'server_type',
    label: 'Server Type',
    type: 'select',
    placeholder: 'Select server type',
    class: 'col-md-2',
    options: [
      {
        name: '--Select--',
        id: '',
      },
      {
        name: 'Winds',
        id: 1,
      },
      {
        name: 'Winds Replica',
        id: 2,
      },
      {
        name: 'Ingen',
        id: 3,
      },
    ],
    required: true,
  },
  {
    name: 'file',
    label: 'File Upload',
    type: 'file-upload',
    accept: '.xlsx,.xls,.csv',
    uploadText: 'Upload file',
    class: 'col-md-2',
    uploadMode: 'file',
    required: true,
  },
];
const columns: any[] = [
  {
    field: 'id',
    headerName: 'Id',
    headerClass: 'sticky-header',
    headerTooltip: 'Id',
    sortable: true,
    filter: true,
    width: 250,
  },
  {
    field: 'user_id',
    headerName: 'User Id',
    headerClass: 'sticky-header',
    headerTooltip: 'User Id',
    sortable: true,
    filter: true,
    width: 110,
  },
  {
    field: 'project_id',
    headerName: 'Project Id',
    headerClass: 'sticky-header',
    headerTooltip: 'Project Id',
    sortable: true,
    filter: true,
    width: 250,
  },
  {
    field: 'request_status',
    headerName: 'Status',
    headerClass: 'sticky-header',
    headerTooltip: 'Request Status',
    sortable: true,
    filter: true,
    width: 120,
    cellRenderer: (params: any) => {
      const statusMap: any = {
        1: 'Pending',
        2: 'Processing',
        3: 'Completed',
      };
      return statusMap[params.value] || 'Unknown';
    },
  },
  {
    field: 'create_date',
    headerName: 'Create Date',
    headerClass: 'sticky-header',
    headerTooltip: 'Create Date',
    sortable: true,
    filter: true,
  },
  {
    field: 'url',
    headerName: 'URL',
    headerClass: 'sticky-header',
    headerTooltip: 'URL',
    sortable: true,
    filter: true,
    width: 550,
  },
];
export function getGridConfig() {
  return {
    theme: 'alpine',
    autoHeight: true,
    Title: 'Inactive Location List Report',
    autoSizeColumns: true,
    columns: columns,
  };
}
