import { Component, signal } from '@angular/core';
import { GridConfig } from '../../../../../../shared/components/ag-grid/ag-grid/ag-grid.component';
import { ColDef } from 'ag-grid-community';
import { LightgalleryModule } from 'lightgallery/angular';
import { CellActionButtonAiComponent } from '../../../../../../shared/components/cell-action-button-ai/cell-action-button.component';
import { ImageRendererComponent } from '../../shared-utility';

const columns: ColDef[] = [
  {
    field: 'modal_name',
    headerName: 'Model Name',
    headerTooltip: 'Model Name',
  },

  {
    field: 'type_name',
    headerName: 'Type',
    headerTooltip: 'Type',
  },
  {
    field: 'sub_type_name',
    headerName: 'Sub Type',
    headerTooltip: 'Sub Type',
  },
  {
    field: 'ai_model_name',
    headerName: 'AI Model',
    headerTooltip: 'AI Model',
  },
  {
    field: 'status',
    headerName: 'Status',
    headerTooltip: 'Status',

    cellRenderer: (params: any) => {
      const span = document.createElement('span');
      span.style.marginTop = '9px';
      span.classList.add('badge');
      if (params.value == 1) {
        span.classList.add('bg-warning');
        span.innerText = 'Pending';
      } else if (params.value == 2) {
        span.classList.add('bg-info');
        span.innerText = 'Training';
      } else if (params.value == 3) {
        span.classList.add('bg-success');
        span.innerText = 'Completed';
      } else if (params.value == 0) {
        span.classList.add('bg-danger');
        span.innerText = 'Failed';
      }
      return span;
    },
  },
  {
    field: 'create_date',
    headerName: 'Create Date',
    headerTooltip: 'Model Creation Date',
  },
  {
    field: 'training_start_date',
    headerName: 'Training Start Date',
    headerTooltip: 'Training Start Date',
  },
  {
    field: 'training_complete_date',
    headerName: 'Training End Date',
    headerTooltip: 'Training Completion Date',
  },
  {
    field: 'selected_model_name',
    headerName: 'Selected Model',
    headerTooltip: 'Selected Model',
  },
  {
    field: 'action',
    headerName: 'Action',
    headerTooltip: 'Actions',
    cellRenderer: CellActionButtonAiComponent,
    cellRendererParams: {
      label: 'View Detail',
      iconClass: 'fe fe-eye',
      buttonClass: 'bg-primary',
      functionName: 'viewDetail', // The method to call on componentParent
    },
  },
];

const modalColumns: ColDef[] = [
  {
    field: 'datetime',
    headerName: 'DATE TIME',
    headerTooltip: 'Date and Time',
  },
  {
    field: 'image',
    headerName: 'IMAGE',
    headerTooltip: 'Image',
    cellRenderer: ImageRendererComponent,
  },
  {
    field: 'image_name',
    headerName: 'IMAGE NAME',
    headerTooltip: 'Image Name',
  },
  {
    field: 'manual_count',
    headerName: 'MANUAL COUNT',
    headerTooltip: 'Manual Count',
  },
  {
    field: 'ai_count',
    headerName: 'AI COUNT',
    headerTooltip: 'AI Count',
  },
  {
    field: 'action',
    headerName: 'ACTION',
    headerTooltip: 'Actions',

    cellRenderer: CellActionButtonAiComponent,
    cellRendererParams: {
      label: 'View BBox',
      iconClass: 'fe fe-eye',
      buttonClass: 'bg-success',
      functionName: 'viewBBox', // The method to call on componentParent
    },
  },
];
export function getGridConfig(): GridConfig {
  return {
    theme: 'alpine',
    autoHeight: true,
    Title: 'Model List',
    autoSizeColumns: true,
    columns: columns,
    enableColumnResizing: true,
    pagination: true,
  };
}
export function getModalGridConfig(): GridConfig {
  return {
    theme: 'alpine',
    autoHeight: true,
    Title: 'Model List',
    // autoSizeColumns: true,
    columns: modalColumns,
    enableColumnResizing: true,
    pagination: true,
  };
}
