import { FieldConfig } from '../../../../../../shared/components/filter-form/filter-form.component';
import { GridConfig } from '../../../../../../shared/components/ag-grid/ag-grid/ag-grid.component';
import { columnsPest } from '../../shared-utility';

export const modalFields: FieldConfig[] = [
  {
    name: 'modal',
    label: 'Model',
    type: 'select',
    placeholder: 'Select model',
    class: 'col-md-12',
    required: true,
    options: [],
  },
  {
    name: 'remark',
    label: 'Remark',
    type: 'textarea',
    placeholder: 'Enter remark',
    class: 'col-md-12',
    required: true,
  },
];
export function getGridConfig(): GridConfig {
  return {
    theme: 'alpine',
    autoHeight: true,
    Title: 'Model Image List',
    columns: columnsPest,
    enableColumnResizing: true,
    pagination: true,
    rowSelectionMode: 'multiple',
    enableRowSelection: true,
  };
}
