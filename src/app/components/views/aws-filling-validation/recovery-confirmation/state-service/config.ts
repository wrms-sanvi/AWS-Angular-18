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
export const columns: ColDef[] = [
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
    headerName: 'No Of Days Pending', // Combined header name
    field: 'daysPending',
    headerTooltip: 'No Of Days Pending',
  },
  {
    headerName: 'Last Data Date', // Combined header name
    field: 'lastDataDate',
    headerTooltip: 'Last Data Date',
  },
  {
    headerName: 'Logger Replacement Date', // Combined header name
    field: 'loggerReplacementDate',
    headerTooltip: 'Logger Replacement Date',
  },
  {
    headerName: 'Action',
    field: 'action',
    headerTooltip: 'Action',
    width: 220,
    cellRenderer: (params: any) => {
      const select = document.createElement('select');
      select.className = 'form-select form-select-sm shadow-none';

      const defaultOption = document.createElement('option');
      defaultOption.value = '';
      defaultOption.textContent = '--- Select action ---';
      defaultOption.disabled = true;
      defaultOption.selected = !params.data.action;
      select.appendChild(defaultOption);
      const actionList =
        params.context.componentParent.state().actionList || [];

      actionList.forEach((action: any) => {
        const option = document.createElement('option');
        option.value = action.id;
        option.textContent = action.action;
        select.appendChild(option);
      });

      select.value = params.data.action || '';
      select.id = `actionSelect-${params.data.level1Id || params.rowIndex}`;
      select.addEventListener('change', (event) => {
        params.node.setDataValue(
          'action',
          (event.target as HTMLSelectElement).value
        );
      });
      return select;
    },
  },
  {
    field: 'remarks',
    headerName: 'Remarks',
    headerTooltip: 'Remarks',
    cellRenderer: (params: any) => {
      const input = document.createElement('input');
      input.defaultValue = '';
      input.type = 'text';
      input.disabled = !params.data.showInputField;
      input.className = 'form-control form-control-sm shadow-none';
      input.id = `remarkInput-${params.data.level1Id || params.rowIndex}`;
      input.placeholder = 'Add Remark';
      input.value = params.value || '';
      input.style.width = '100%';
      input.style.padding = '0px';
      input.addEventListener('change', (event) => {
        params.node.setDataValue(
          'remarks',
          (event.target as HTMLInputElement).value
        );
      });

      return input;
    },
  },
  {
    field: '',
    headerName: 'Approve or Not?',
    headerTooltip: 'Approve or Not?',
    width: 120,
    cellRenderer: (params: any) => {
      // if (!params.data.showApproveBtn) {
      //   return '';
      // }
      const button = document.createElement('button');
      const div = document.createElement('div');
      div.style.textAlign = 'center';

      button.innerText = 'Approve';
      button.className = 'btn border-0 shadow-none';
      button.style.paddingRight = '4px';
      button.style.paddingLeft = '4px';
      button.style.cursor = 'pointer';
      button.style.fontSize = '12px';
      button.style.color = '#fff';
      button.disabled = !params.data.showApproveBtn;
      button.style.backgroundColor = '#13BFA6';
      button.addEventListener('click', () => {
        if (params.context?.componentParent) {
          params.context.componentParent.onApproveButtonClick(params);
        }
      });
      div.appendChild(button);
      return div;
    },
  },
];
export function getGridConfig(): GridConfig {
  return {
    theme: 'alpine',
    autoHeight: true,
    Title: 'Inactive Location List Report',
    autoSizeColumns: true,
    columns: columns,
    enableColumnResizing: true,
    enableRowSelection: true,
    pagination: true,
    rowSelectionMode: 'single',
  };
}
