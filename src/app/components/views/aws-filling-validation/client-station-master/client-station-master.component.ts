import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import {
  FieldConfig,
  FilterFormComponent,
} from '../../../../shared/components/filter-form/filter-form.component';
import { CollapseWrapperComponent } from '../../../../shared/components/collapse-wrapper/collapse-wrapper.component';
import {
  filterFields,
  getGridConfig,
  buildPayload,
  assignmentFormFields,
  fileField,
} from './state-service/config';
import {
  mapObjToOptions,
  toggleAccordion,
  updateFilterField,
  userId,
} from '../../../../shared/utils/shared-utility';
import { firstValueFrom, forkJoin, Observable } from 'rxjs';
import { MasterService } from '../../../../shared/services/master.service';
import { ApiConstant } from '../../../../shared/ApiConstant';
import { LoaderService } from '../../../../shared/services/loader.service';
import { ToastrService } from 'ngx-toastr';
import {
  AdvancedGridComponent,
  GridConfig,
} from '../../../../shared/components/ag-grid/ag-grid/ag-grid.component';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import { FilterHandlerService } from '../../../../shared/services/filter-handler.service';
import { UniversalModalService } from '../../../../shared/services/universal-modal.service';
import { FormModalComponent } from './state-service/utils';
ModuleRegistry.registerModules([AllCommunityModule]);
@Component({
  selector: 'app-client-station-master',
  standalone: true,
  imports: [
    FilterFormComponent,
    CollapseWrapperComponent,
    AdvancedGridComponent,
  ],
  templateUrl: './client-station-master.component.html',
  styleUrl: './client-station-master.component.scss',
})
export class ClientStationMasterComponent implements OnInit {
  private universalModalService = inject(UniversalModalService);
  public masterService = inject(MasterService);
  public loaderService = inject(LoaderService);
  public toast = inject(ToastrService);
  private filterHandler = inject(FilterHandlerService);
  @ViewChild('accordionCollapseWrapper')
  accordionWrapper!: CollapseWrapperComponent;
  @ViewChild('dynamicForm')
  dynamicForm!: FilterFormComponent;
  gridConfig = signal<GridConfig>({
    columns: [],
    theme: 'alpine',
    autoHeight: true,
    enableColumnResizing: true,
    context: { componentParent: this },
  });
  state = signal<any>({
    siteIdData: [],
    level1List: {},
    level2List: {},
    districtOptions: [],
    blockOptions: [],
    locationOptions: [],
    actionList: [],
    loading: false,
  });
  filterFields = signal<FieldConfig[]>(filterFields);
  assignmentFormFields = signal<FieldConfig[]>(assignmentFormFields);
  fileFields = signal<FieldConfig[]>(fileField);
  submit_button = signal<string>('Fetch Data');
  ngOnInit(): void {
    this.loadInitialData();
    this.setUpGrid();
  }
  async setUpGrid() {
    const config = getGridConfig();
    this.gridConfig.set({
      ...config,
      context: { componentParent: this },
    } as GridConfig);
  }
  async loadInitialData() {
    const payload = {
      user_id: userId,
    };
    try {
      const list: any = await firstValueFrom(
        this.masterService.apiPost(ApiConstant.GET_PROJECT_LIST, payload),
      );
      const projectOptions = mapObjToOptions(
        list?.projectList ?? list?.data?.projectList ?? null,
      );
      this.state.update((s) => ({
        ...s,
        projectOptions: projectOptions,
        level1List: list?.level1List || {},
        level2List: list?.level2List || {},
      }));
      updateFilterField(this.filterFields, 'project', projectOptions);
    } catch (error: any) {
      this.toast.error(error?.error?.message || 'Error fetching initial data');
    }
  }
  async onFormSubmit(event: any) {
    const payload = buildPayload(event);

    this.loaderService.show();
    toggleAccordion(this.accordionWrapper);
    try {
      const res: any = await firstValueFrom(
        this.masterService.apiPost(
          ApiConstant.GET_CLIENT_STATION_SITE_ID,
          payload,
        ),
      );
      const siteIdData = res?.siteIdList || [];
      this.state.update((s) => ({
        ...s,
        siteIdData: siteIdData,
      }));

      this.loaderService.hide();
    } catch (error: any) {
      toggleAccordion(this.accordionWrapper);
      this.toast.error(error?.error?.message || 'Error fetching data');
    }
  }
  private async handleProjectChange(
    value: any,
    fields?: any,
    form?: any,
  ): Promise<void> {
    const fieldsToUse =
      fields() && fields().length > 0 ? fields : this.filterFields;
    await this.filterHandler.handleProjectChangeForLocationMappings(
      value,
      form ? form : this.dynamicForm,
      this.state,
      fieldsToUse,
      (selectedState) =>
        this.handleStateChange(selectedState, fieldsToUse, form),
    );
  }
  private async handleStateChange(
    value: any,
    fields?: any,
    form?: any,
  ): Promise<void> {
    const fieldsToUse =
      fields() && fields().length > 0 ? fields : this.filterFields;
    await this.filterHandler.handleStateChange(
      value,
      form ? form : this.dynamicForm,
      this.state,
      fieldsToUse,
    );
  }
  private async handleDistrictChange(
    value: any,
    fields?: any,
    form?: any,
  ): Promise<void> {
    const fieldsToUse =
      fields() && fields().length > 0 ? fields : this.filterFields;
    await this.filterHandler.handleDistrictChange(
      value,
      form ? form : this.dynamicForm,
      this.state,
      fieldsToUse,
    );
  }
  async onFilterChange(event: any, fields?: any, form?: any): Promise<void> {
    if (!event?.controlName) return;
    const fieldsToUse =
      fields && fields().length > 0 ? fields : this.filterFields;
    const dispatch: Record<string, (val: any) => Promise<void>> = {
      project: async (val) => this.handleProjectChange(val, fieldsToUse, form),
      state: async (val) => this.handleStateChange(val, fieldsToUse, form),
      district: async (val) =>
        this.handleDistrictChange(val, fieldsToUse, form),
    };

    const handler = dispatch[event.controlName];
    if (handler) {
      await handler(event.value);
    }
  }

  async openModal(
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
        title = `Add`;
        updateFilterField(
          this.assignmentFormFields,
          'project',
          this.state().projectOptions,
        );
        fieldsSignal = this.assignmentFormFields; // Pass the signal itself, not the value
        break;

      case 'file':
        buttonName = 'Upload';
        fieldsSignal = this.fileFields; // Pass the signal itself
        title = `Bulk Upload in CSV Format`;
        btnClass = 'mt-2';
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
          this.onFilterChange(
            data.event,
            section === 'form' ? this.assignmentFormFields : this.fileFields,
            data.form,
          );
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
        const dataToSend = {
          site_id: data.station,
          CDID: data.device,
          project_id: data.project?.id || data.project,
          location_id: Array.isArray(data.location)
            ? data.location.map((l: any) => l.id || l)
            : [data.location?.id || data.location],
        };
        apiCalls$.push(
          this.masterService.post(ApiConstant.ADD_CLIENT_SITE, dataToSend),
        );
        break;

      case 'file':
        const formData = new FormData();
        formData.append('file', data?.file_upload);

        console.log('Form Data to submit:', data);
        apiCalls$.push(
          this.masterService.post(ApiConstant.ADD_CLIENT_SITE_FILE, formData),
        );
        break;

      default:
        throw new Error('Invalid profile section');
    }
    try {
      if (apiCalls$.length === 0) {
        return Promise.resolve();
      }
      const result = await firstValueFrom(forkJoin(apiCalls$));
      this.toast.success(result[0].message);
    } catch (error: any) {
      this.toast.error(error?.error?.message);
      throw error;
    }
  }
}
