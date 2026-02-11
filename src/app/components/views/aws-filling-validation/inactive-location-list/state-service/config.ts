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
export const columns: ColDef[] = [
  {
    field: 'sr',
    headerName: 'Sl. No.',
    headerClass: 'sticky-header',
    headerTooltip: 'Serial Number',
    valueGetter: (params: any) => params.node.rowIndex + 1,
    width: 70,
    maxWidth: 70,
  },
  {
    field: 'level1Name',
    headerName: 'State',
    headerTooltip: 'State',
  },
  {
    field: 'level2Name',
    headerName: 'District',
    headerTooltip: 'District',
  },
  {
    field: 'level3Name',
    headerName: 'Block',
    headerTooltip: 'Block',
  },
  {
    headerName: 'Location (ID & Name)', // Combined header name
    field: 'locationName', // Still use locationId as the base field
    headerTooltip: 'Location (ID & Name)',
    valueGetter: (params) => {
      const locationId = params.data.locationId || '';
      const locationName = params.data.locationName || '';
      return `${locationId} - ${locationName}`; // Combine ID and Name
    },
    maxWidth: 100,
  },
  {
    field: 'daysPending',
    headerName: 'Days Pending',
    cellStyle: { cursor: 'pointer' },
    headerTooltip: 'No Of Days Pending',
    onCellClicked: (params: any) => {
      const type = 1;
      if (params.context?.componentParent) {
        params.context.componentParent.getGapDetails(params, type);
      }
    },
    maxWidth: 100,
  },

  {
    field: 'fullMissingDays',
    headerName: 'Gaps Full days',
    cellStyle: {
      cursor: 'pointer',
    },
    headerTooltip: 'No of Days - Gaps Full days',
    width: 120,
    onCellClicked: (params: any) => {
      const type = 2;
      if (params.context?.componentParent) {
        params.context.componentParent.getGapDetails(params, type);
      }
    },
    maxWidth: 100,
  },

  {
    field: 'partialMissingDays',
    headerName: 'Gaps partial days',
    cellStyle: {
      cursor: 'pointer',
    },
    headerTooltip: 'No of Days_ Gaps partial days',
    onCellClicked: (params: any) => {
      const type = 3;
      if (params.context?.componentParent) {
        params.context.componentParent.getGapDetails(params, type);
      }
    },
    maxWidth: 100,
  },
  {
    field: 'lastDataDate',
    headerName: 'Last Date Data',
    headerTooltip: 'Last Date Data',
  },
  {
    field: 'startDataDate',
    headerName: 'Start Date Data',
    headerTooltip: 'Start Date Data',
  },
  {
    field: 'ingen_gap',
    headerName: 'Ingen Gap',
    headerTooltip: 'Ingen Gap',
  },
  {
    field: 'is_visit_need',
    headerName: 'is Visit Need',
    headerTooltip: 'is Visit Need',
  },
  {
    field: 'lastVisitDate',
    headerName: 'Last Visit Date',
    headerTooltip: 'Last Visit Date',
  },
  {
    field: 'loggerReplaced',
    headerName: 'Logger Replaced?',
    headerTooltip: 'Is Logger Replaced? (Yes/No)',
  },
  {
    field: 'dataRecoveredDate',
    headerName: 'Logger Data Recover',
    headerTooltip: 'Logger Data Recover DateTime',
  },
  {
    field: 'isDataRecovered',
    headerName: 'Data recovered?',
    headerTooltip: 'Is data recovered during the logger testing (Yes/No)',
  },
  {
    field: 'visitStatus',
    headerName: 'Visit Status',
    headerTooltip: 'Visit Status',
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
export const gapDetailColumns: ColDef[] = [
  {
    field: 'Date',
    headerName: 'Date',

    headerTooltip: 'Date',
    sortable: true,
    filter: true,
  },
  {
    field: 'Gap Type',
    headerName: 'GapType',

    headerTooltip: 'GapType',
    sortable: true,
    filter: true,
  },
  {
    field: 'Total (Ingen)',
    headerName: 'Total(Ingen)',

    headerTooltip: 'Total(Ingen)',
    sortable: true,
    filter: true,
  },
  {
    field: 'Total (Winds)',
    headerName: 'Total(Winds)',

    headerTooltip: 'Total(Winds)',
    sortable: true,
    filter: true,
  },
];
