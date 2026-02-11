import { FieldConfig } from '../../../../../shared/components/filter-form/filter-form.component';
import { ColDef } from 'ag-grid-community';
import { GridConfig } from '../../../../../shared/components/ag-grid/ag-grid/ag-grid.component';
import { userId } from '../../../../../shared/utils/shared-utility';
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
    field: 'projectName',
    headerName: 'Project/User',
    headerTooltip: 'Project/User',
  },
  {
    field: 'level1_name',
    headerName: 'State',
    headerTooltip: 'State',
  },
  {
    field: 'level2_name',
    headerName: 'District',
    headerTooltip: 'District',
  },
  {
    field: 'level3_name',
    headerName: 'Block',
    headerTooltip: 'Block',
  },
  {
    headerName: 'Location (ID & Name)', // Combined header name
    field: 'locationId', // Still use locationId as the base field

    headerTooltip: 'Location (ID & Name)',

    valueGetter: (params) => {
      const locationId = params.data.locationId || '';
      const locationName = params.data.locationName || '';
      return `${locationId} - ${locationName}`; // Combine ID and Name
    },
    width: 250, // Adjusted width to fit combined text
  },
  {
    headerName: 'Site ID', // Combined header name
    field: 'site_id',
    headerTooltip: 'Site ID',
  },
  {
    headerName: 'Device ID', // Combined header name
    field: 'CDID',
    headerTooltip: 'Device ID',
  },
  {
    headerName: 'Type', // Combined header name
    field: 'type',
    headerTooltip: 'Type',
  },
];
export function getGridConfig(): GridConfig {
  return {
    theme: 'alpine',
    autoHeight: true,
    Title: 'Location Mappings Report',
    // autoSizeColumns: true,
    columns: columns,
    enableColumnResizing: true,
    pagination: true,
  };
}
export function buildPayload(event: any): any {
  const data: any = { project_id: event.project?.id, user_id: userId };

  if (event.state?.id) {
    data.level1_id = [parseInt(event.state.id)];
  }
  if (
    event.district &&
    Array.isArray(event.district) &&
    event.district.length > 0
  ) {
    data.level2_id = event.district.map((item: any) => parseInt(item.id));
  }
  if (event.block && Array.isArray(event.block) && event.block.length > 0) {
    data.level3_id = event.block.map((item: any) => parseInt(item.id));
  }
  if (
    event.location &&
    Array.isArray(event.location) &&
    event.location.length > 0
  ) {
    data.location_id = event.location.map((item: any) => String(item.id));
  }
  return data;
}
// ...existing code...
