import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import {
  FieldConfig,
  FilterFormComponent,
} from '../../../../../shared/components/filter-form/filter-form.component';
import { getGridConfig, modalFields } from './state-service/config';
import { CollapseWrapperComponent } from '../../../../../shared/components/collapse-wrapper/collapse-wrapper.component';
import {
  AdvancedGridComponent,
  GridConfig,
} from '../../../../../shared/components/ag-grid/ag-grid/ag-grid.component';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import { firstValueFrom, forkJoin, Observable } from 'rxjs';
import { ApiConstant } from '../../../../../shared/ApiConstant';
import { MasterService } from '../../../../../shared/services/master.service';
import { buildPayload } from './state-service/utils';
import {
  generateSyncPayload,
  handleResponseToast,
  toggleAccordion,
  updateFilterField,
} from '../../../../../shared/utils/shared-utility';
import { LoaderService } from '../../../../../shared/services/loader.service';
import { ToastrService } from 'ngx-toastr';
import { UniversalModalService } from '../../../../../shared/services/universal-modal.service';
import { FormModalComponent } from '../../../aws-filling-validation/client-station-master/state-service/utils';
import {
  handleTypeChange,
  handleExistingModelChange,
  handleStateChange,
  filterFields,
} from '../shared-utility';
ModuleRegistry.registerModules([AllCommunityModule]);
@Component({
  selector: 'app-addmodel',
  standalone: true,
  imports: [
    FilterFormComponent,
    CollapseWrapperComponent,
    AdvancedGridComponent,
  ],
  templateUrl: './addmodel.component.html',
  styleUrl: './addmodel.component.scss',
})
export class AddmodelComponent implements OnInit {
  filterFields = signal<FieldConfig[]>(filterFields);
  modalFields = signal<FieldConfig[]>(modalFields);
  submit_button = signal<string>('Search');
  private masterService = inject(MasterService);
  private loader = inject(LoaderService);
  private router = inject(Router);
  private toast = inject(ToastrService);
  private universalModalService = inject(UniversalModalService);
  @ViewChild('dynamicForm')
  dynamicForm!: FilterFormComponent;
  @ViewChild('accordionCollapseWrapper')
  accordionWrapper!: CollapseWrapperComponent;
  state = signal<any>({
    modelImageList: [],
    aiModelOptions: [],
    useModelOptions: [],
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
      const typeSync = generateSyncPayload(ApiConstant.GET_AI_MODEL_TYPE);
      const level1 = generateSyncPayload(ApiConstant.GET_AI_MODEL_LEVEL1);
      const aiModelMaster = generateSyncPayload(ApiConstant.AI_MODEL_MASTER);
      const useModelMaster = generateSyncPayload(ApiConstant.USE_MODEL_MASTER);
      forkJoin([
        this.masterService.apiPostAIMgmt(typeSync),
        this.masterService.apiPostAIMgmt(level1),
        this.masterService.apiPostAIMgmt(aiModelMaster),
        this.masterService.apiPostAIMgmt(useModelMaster),
      ]).subscribe({
        next: (responses: any[]) => {
          const [typeData, level1Data, aiModelData, useModelData] = responses;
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
          this.state.update((currentState) => ({
            ...currentState,
            aiModelOptions: aiModelData?.modelList
              ? aiModelData.modelList.map((item: any) => ({
                  id: item.id,
                  name: item.modal,
                }))
              : [],
          }));
          this.state.update((currentState) => ({
            ...currentState,
            useModelOptions: useModelData?.useModelMaster
              ? useModelData.useModelMaster.map((item: any) => ({
                  id: item.id,
                  name: item.modal_name,
                }))
              : [],
          }));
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
        this.toast.info('No data found for the given criteria');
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
      existingModel: async (val) =>
        handleExistingModelChange(val, fieldsToUse, form),
    };

    const handler = dispatch[event.controlName];
    if (handler) {
      await handler(event.value);
    }
  }
  viewBBox(params: any): void {
    if (params?.data?.id) {
      this.router.navigate([]).then(() => {
        window.open('/backoffice/bboxdetail/' + params.data.id, '_blank');
      });
    }
  }
  onGridSelection(event: any): void {
    const selectedImageIds = event.map((item: any) => item.image_id) || [];
    this.state.update((currentState) => ({
      ...currentState,
      selectedImage: selectedImageIds,
    }));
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
        buttonName = 'Save';
        title = `Save Model`;
        updateFilterField(
          this.modalFields,
          'aimodal',
          this.state().aiModelOptions,
        );
        updateFilterField(
          this.modalFields,
          'useModel',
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
        onChange: (data: any) => {
          this.onFilterChange(data.event, fieldsSignal, data.form);
        },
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
        const dataToSend: any = {
          type,
          sub_type,
          ai_modal: data.aimodal?.id,
          image_ids: this.state().selectedImage,
          sync: ApiConstant.ADD_MODEL,
        };
        if (data.existingModel) {
          dataToSend['use_model_id'] = data.useModel?.id;
        }
        if (data.modal && !data.existingModel) {
          dataToSend['modal_name'] = data.modal;
        }
        apiCalls$.push(this.masterService.apiPostAIMgmt(dataToSend));
        break;
      default:
        throw new Error('Invalid profile section');
    }
    try {
      if (apiCalls$.length === 0) {
        return Promise.resolve();
      }
      const result: any = await firstValueFrom(forkJoin(apiCalls$));
      if (result.status === 'success') this.toast.success(result[0].message);
      else this.toast.error(result[0].message || 'An error occurred');
    } catch (error: any) {
      this.toast.error(error?.error?.message);
      throw error;
    }
  }
}
