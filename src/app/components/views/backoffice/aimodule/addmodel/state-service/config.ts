import { FieldConfig } from '../../../../../../shared/components/filter-form/filter-form.component';

import { GridConfig } from '../../../../../../shared/components/ag-grid/ag-grid/ag-grid.component';
import { columnsPest } from '../../shared-utility';
export const modalFields: FieldConfig[] = [
  {
    name: 'modal',
    label: 'Model',
    type: 'text',
    placeholder: 'Enter model name',
    class: 'col-md-6',
    required: true,
  },
  {
    name: 'aimodal',
    label: 'AI Model',
    type: 'select',
    placeholder: 'Enter AI model',
    class: 'col-md-6',
    options: [],
    required: true,
  },
  {
    name: 'existingModel',
    label: 'Existing Model',
    type: 'checkbox',
    placeholder: 'Select Existing Model',
    class: 'col-md-6',
    options: [],
    emitValueChanges: true,
    checkboxLabel: 'Yes',
  },
  {
    name: 'useModel',
    label: 'Use Model',
    type: 'select',
    placeholder: 'Select model',
    class: 'col-md-6 d-none',
    options: [],
  },
];

export function getGridConfig(): GridConfig {
  return {
    theme: 'alpine',
    autoHeight: true,
    Title: 'Model Image List',
    autoSizeColumns: true,
    columns: columnsPest,
    enableColumnResizing: true,
    pagination: true,
    rowSelectionMode: 'multiple',
    enableRowSelection: true,
  };
}
