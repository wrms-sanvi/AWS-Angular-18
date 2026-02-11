import { ToastrService } from 'ngx-toastr';
import { FieldConfig } from '../../../../shared/components/filter-form/filter-form.component';
import { LoaderService } from '../../../../shared/services/loader.service';
import { MasterService } from '../../../../shared/services/master.service';
import { ApiConstant } from '../../../../shared/ApiConstant';
import { firstValueFrom } from 'rxjs';
import { updateFilterField } from '../../../../shared/utils/shared-utility';
import { Component } from '@angular/core';
import { ColDef } from 'ag-grid-community';
import { LightgalleryModule } from 'lightgallery/angular';
import { CellActionButtonAiComponent } from '../../../../shared/components/cell-action-button-ai/cell-action-button.component';

export async function handleExistingModelChange(
  val: any,
  fields: any,
  form: any,
) {
  if (!val) {
    fields.update((currentFields: FieldConfig[]) =>
      currentFields.map((field) =>
        field.name === 'useModel'
          ? {
              ...field,
              class: `${field.class} d-none`
                .replace(/d-none\s+d-none/, 'd-none')
                .trim(),
            }
          : field,
      ),
    );
    return;
  }

  // Show useModel field when checkbox is checked
  fields.update((currentFields: FieldConfig[]) =>
    currentFields.map((field) =>
      field.name === 'useModel'
        ? {
            ...field,
            class: field.class?.replace('d-none', '').trim(),
          }
        : field,
    ),
  );
}
export async function handleTypeChange(
  val: any,
  fields: FieldConfig[],
  masterService: MasterService,
  loader: LoaderService,
  toast: ToastrService,
) {
  const payload = {
    category_id: val?.id,
    sync: ApiConstant.SUBTYPE_AI_MASTER,
  };
  loader.show();
  try {
    const res: any = await firstValueFrom(masterService.apiPostAIMgmt(payload));
    const options =
      res?.subtypeMaster?.map((item: any) => ({
        id: item.id,
        name: item.sub_category_name,
      })) || [];
    updateFilterField(fields, 'subtype', options);
  } catch (error: any) {
    toast.error(
      error?.error?.message || 'An error occurred while fetching subtypes',
    );
  } finally {
    loader.hide();
  }
}
export async function handleStateChange(
  val: any,
  fields: FieldConfig[],
  masterService: MasterService,
  loader: LoaderService,
  toast: ToastrService,
) {
  if (!val) return;
  const payload = {
    level1_id: val?.id,
    sync: ApiConstant.GET_AI_MODEL_LEVEL2,
  };
  loader.show();
  try {
    const res: any = await firstValueFrom(masterService.apiPostAIMgmt(payload));
    updateFilterField(fields, 'district', res?.Level2List);
  } catch (error: any) {
    toast.error(
      error?.error?.message || 'An error occurred while fetching AI models',
    );
  } finally {
    loader.hide();
  }
}
export const filterFields: FieldConfig[] = [
  {
    name: 'type',
    label: 'Type',
    type: 'select',
    placeholder: 'Enter type',
    class: 'col-md-2',
    options: [],
    required: true,
    emitValueChanges: true,
  },
  {
    name: 'subtype',
    label: 'Subtype',
    type: 'select',
    placeholder: 'Enter subtype',
    class: 'col-md-2',
    options: [],
  },

  {
    name: 'from',
    label: 'From',
    type: 'date',
    class: 'col-md-2',
    placeholder: 'Select start date',
    maxDate: -1,
    required: true,
  },
  {
    name: 'to',
    label: 'To',
    type: 'date',
    class: 'col-md-2',
    placeholder: 'Select end date',
    maxDate: -1,
    required: true,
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
    multiple: true,
    required: true,
  },
  {
    name: 'dateType',
    label: 'Date Type',
    type: 'select',
    placeholder: 'Select Date Type',
    class: 'col-md-2',
    options: [
      { id: 'server_date', name: 'Server Date' },
      { id: 'image_date', name: 'Image Date' },
    ],
  },
];
@Component({
  selector: 'app-image-renderer',
  standalone: true,
  imports: [LightgalleryModule],
  template: `
    @if (imageLink) {
      <lightgallery>
        <a [href]="imageLink" class="fa fa-image image-icon" title="View Image">
          <img [src]="imageLink" alt="Image" style="display: none" />
        </a>
      </lightgallery>
    }
  `,
  styles: [
    `
      .image-icon {
        font-size: 16px;
        color: #007bff;
        cursor: pointer;
        margin-top: 9px;
      }
    `,
  ],
})
export class ImageRendererComponent {
  imageLink!: string;
  id!: string;
  agInit(params: any): void {
    // console.log('Initializing ImageRendererComponent with params:', params);
    this.imageLink = params.data?.image_link;
    this.id = params.data?.id;
  }
}
export const columnsPest: ColDef[] = [
  {
    field: 'datetime',
    headerName: 'Date Time',
  },
  {
    field: 'image',
    headerName: 'Image Name',
  },
  {
    field: 'image_link',
    headerName: 'Image',
    cellStyle: { textAlign: 'center' },
    cellRenderer: ImageRendererComponent,
  },
  {
    field: 'sub_type_name',
    headerName: 'Sub Type',
  },
  {
    field: 'image_id',
    headerName: 'Image ID',
  },
  {
    field: 'ai_count',
    headerName: 'AI Count',
    valueGetter: (params: any) => {
      return params.data?.ai_count || '';
    },
  },
  {
    field: 'manual_count',
    headerName: 'Manual Count',
    valueGetter: (params: any) => {
      return params.data?.manual_count || '';
    },
  },
  {
    field: 'level2_name',
    headerName: 'District',
  },
  {
    field: 'status',
    headerName: 'Status',
    cellRenderer: (params: any) => {
      // Render status badge
      const span = document.createElement('span');
      span.style.marginTop = '9px';
      span.classList.add('badge');
      if (params.value == 1) {
        span.classList.add('bg-danger');
        span.innerText = 'Assignment';
      } else if (params.value == 2) {
        span.classList.add('bg-success');
        span.innerText = 'Approved';
      } else if (params.value == 3) {
        span.classList.add('bg-secondary');
        span.innerText = 'Saved';
      }
      return span;
    },
  },
  {
    field: 'action',
    headerName: 'Action',
    cellRenderer: CellActionButtonAiComponent,
    cellRendererParams: {
      label: 'View BBox',
      iconClass: 'fe fe-eye',
      buttonClass: 'bg-primary',
      functionName: 'viewBBox', // The method to call on componentParent
    },
  },
];
