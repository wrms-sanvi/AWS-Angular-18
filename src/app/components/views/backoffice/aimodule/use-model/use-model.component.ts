import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import {
  FieldConfig,
  FilterFormComponent,
} from '../../../../../shared/components/filter-form/filter-form.component';
import { CollapseWrapperComponent } from '../../../../../shared/components/collapse-wrapper/collapse-wrapper.component';
import {
  AdvancedGridComponent,
  GridConfig,
} from '../../../../../shared/components/ag-grid/ag-grid/ag-grid.component';
import { getGridConfig, modalFields } from './state-service/config';
import { MasterService } from '../../../../../shared/services/master.service';
import { LoaderService } from '../../../../../shared/services/loader.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiConstant } from '../../../../../shared/ApiConstant';
import {
  generateSyncPayload,
  toggleAccordion,
  updateFilterField,
  handleResponseToast,
} from '../../../../../shared/utils/shared-utility';
import { firstValueFrom, forkJoin, Observable } from 'rxjs';
import { buildPayload } from './state-service/utils';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import { UniversalModalService } from '../../../../../shared/services/universal-modal.service';
import { FormModalComponent } from '../../../aws-filling-validation/client-station-master/state-service/utils';
import {
  filterFields,
  handleStateChange,
  handleTypeChange,
} from '../shared-utility';
ModuleRegistry.registerModules([AllCommunityModule]);
@Component({
  selector: 'app-use-model',
  standalone: true,
  imports: [
    FilterFormComponent,
    CollapseWrapperComponent,
    AdvancedGridComponent,
  ],
  templateUrl: './use-model.component.html',
  styleUrl: './use-model.component.scss',
})
export class UseModelComponent implements OnInit {
  constructor() {}
  filterFields = signal<FieldConfig[]>(filterFields);
  modalFields = signal<FieldConfig[]>(modalFields);
  submit_button = signal<string>('Search');
  private masterService = inject(MasterService);
  private universalModalService = inject(UniversalModalService);
  private loader = inject(LoaderService);
  private router = inject(Router);
  private toast = inject(ToastrService);

  @ViewChild('dynamicForm')
  dynamicForm!: FilterFormComponent;
  @ViewChild('accordionCollapseWrapper')
  accordionWrapper!: CollapseWrapperComponent;
  state = signal<any>({
    modelImageList: [],
    selectedImage: [],
  });
  gridConfig = signal<GridConfig>({
    columns: [],
    theme: 'alpine',
    autoHeight: true,
    enableColumnResizing: true,
    context: { componentParent: this },
  });
  ngOnInit(): void {
    this.setUpGrid();
    this.loadInitialData();
  }
  async setUpGrid() {
    const config = getGridConfig();
    this.gridConfig.set({
      ...config,
      context: { componentParent: this },
    } as GridConfig);
  }
  loadInitialData(): void {
    this.loader.show();
    try {
      const useModelMaster = generateSyncPayload(ApiConstant.USE_MODEL_MASTER);

      const typeSync = generateSyncPayload(ApiConstant.GET_AI_MODEL_TYPE);
      const level1 = generateSyncPayload(ApiConstant.GET_AI_MODEL_LEVEL1);
      forkJoin([
        this.masterService.apiPostAIMgmt(typeSync),
        this.masterService.apiPostAIMgmt(level1),
        this.masterService.apiPostAIMgmt(useModelMaster),
      ]).subscribe({
        next: (responses: any[]) => {
          // Process responses here
          const [typeData, level1Data, useModelData] = responses;
          this.state.update((currentState) => ({
            ...currentState,
            useModelOptions: useModelData?.useModelMaster
              ? useModelData.useModelMaster.map((item: any) => ({
                  id: item.id,
                  name: item.modal_name,
                }))
              : [],
          }));
          // Update component state or signals as needed
          updateFilterField(
            this.filterFields,
            'type',
            typeData?.typeMaster || [],
          );

          updateFilterField(
            this.filterFields,
            'state',
            (level1Data?.Level1List || []).sort(
              (
                a: { id: string; name: string },
                b: { id: string; name: string },
              ) => (a.name || '').localeCompare(b.name || ''),
            ),
          );
        },
        error: (error: any) => {},
      });
    } catch (error: any) {
      this.toast.error(
        error?.error?.message || 'An error occurred while loading data',
      );
    } finally {
      this.loader.hide();
    }
  }
  async onFormSubmit(event: any): Promise<void> {
    const payload = buildPayload(event);
    this.loader.show();
    try {
      const res: any = await firstValueFrom(
        this.masterService.apiPostAIMgmt(payload),
      );
      if (res?.image_list?.length === 0 || !res?.image_list) {
        this.toast.info(res.message || 'No data found for the given criteria');
        this.state.update((state) => ({
          ...state,
          modelImageList: [],
        }));
        this.gridConfig.update((state) => {
          return {
            ...state,
            rowData: [],
          };
        });
        return;
      }
      this.state.update((currentState) => ({
        ...currentState,
        modelImageList: res?.image_list || [],
      }));
      this.gridConfig.update((currentConfig) => ({
        ...currentConfig,
        context: { componentParent: this },
      }));
      handleResponseToast(
        res,
        this.toast,
        'An error occurred while fetching data',
      );
      toggleAccordion(this.accordionWrapper);
    } catch (error: any) {
      this.toast.error(
        error?.error?.message || 'An error occurred while fetching data',
      );
    } finally {
      this.loader.hide();
    }
  }
  async onFilterChange(event: any, fields?: any, form?: any): Promise<void> {
    if (!event?.controlName) return;
    const fieldsToUse =
      fields && fields().length > 0 ? fields : this.filterFields;
    const dispatch: Record<string, (val: any) => Promise<void>> = {
      type: async (val) =>
        handleTypeChange(
          val,
          fieldsToUse,
          this.masterService,
          this.loader,
          this.toast,
        ),
      state: async (val) =>
        handleStateChange(
          val,
          fieldsToUse,
          this.masterService,
          this.loader,
          this.toast,
        ),
    };

    const handler = dispatch[event.controlName];
    if (handler) {
      await handler(event.value);
    }
  }
  onGridSelection(event: any): void {
    const selectedImageIds = event.map((item: any) => item.image_id) || [];
    this.state.update((currentState) => ({
      ...currentState,
      selectedImage: selectedImageIds,
    }));
  }
  viewBBox(params: any): void {
    if (params?.data?.id) {
      this.router.navigate([]).then(() => {
        window.open('/backoffice/bboxdetail/' + params.data.id, '_blank');
      });
    }
  }
  async openSaveModelDialog(
    section: 'form' | 'file',
    isEdit: Boolean = true,
    populateData?: any,
  ) {
    let fieldsSignal: any,
      initialData: any,
      title,
      mode = 'form',
      linkToCopy = '',
      buttonName;
    let btnClass = 'mt-cus';

    switch (section) {
      case 'form':
        buttonName = 'Run';
        title = `Run Model`;
        updateFilterField(
          this.modalFields,
          'modal',
          this.state().useModelOptions,
        );
        fieldsSignal = this.modalFields; // Pass the signal itself, not the value
        break;

      default:
        return;
    }

    try {
      await this.universalModalService.open(FormModalComponent, {
        title,
        fieldsSignal, // Pass the signal reference
        initialData,
        size: 'md',
        mode,
        linkToCopy,
        buttonName,
        btnClass,
        onSave: (formData: any) =>
          this.modalAPICall(section, formData, isEdit, populateData),
      });
    } catch (error) {}
  }
  private async modalAPICall(
    section: string,
    data: any,
    edit?: Boolean,
    populateData?: any,
  ): Promise<void> {
    let apiCalls$: Observable<any>[] = [];
    switch (section) {
      case 'form':
        const type = this.dynamicForm.form.get('type')?.value?.id || '';
        const sub_type = this.dynamicForm.form.get('subtype')?.value?.id || '';
        var object = {
          sync: ApiConstant.ADD_USE_MODEL,
          model_id: data.modal?.id,
          type,
          sub_type,
          image_ids:
            this.state().selectedImage?.map((id: any) => id.toString()) || [],
          remark: data.remark,
          user_id: localStorage.getItem('userId'),
        };
        apiCalls$.push(this.masterService.apiPostAIMgmt(object));
        break;
      default:
        throw new Error('Invalid profile section');
    }
    try {
      if (apiCalls$.length === 0) {
        return Promise.resolve();
      }
      const result: any = await firstValueFrom(forkJoin(apiCalls$));
      if (result[0].status === 'success') this.toast.success(result[0].message);
      else this.toast.error(result[0].message || 'An error occurred');
    } catch (error: any) {
      this.toast.error(error?.error?.message);
      throw error;
    }
  }
}
