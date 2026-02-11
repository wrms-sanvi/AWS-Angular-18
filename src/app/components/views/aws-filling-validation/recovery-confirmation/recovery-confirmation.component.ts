import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import {
  FieldConfig,
  FilterFormComponent,
} from '../../../../shared/components/filter-form/filter-form.component';
import { CollapseWrapperComponent } from '../../../../shared/components/collapse-wrapper/collapse-wrapper.component';
import { filterFields, getGridConfig } from './state-service/config';
import {
  mapObjToOptions,
  toggleAccordion,
  updateFilterField,
  userId,
} from '../../../../shared/utils/shared-utility';
import { firstValueFrom } from 'rxjs';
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
import { buildPayload } from '../inactive-location-list/state-service/utils';
ModuleRegistry.registerModules([AllCommunityModule]);
@Component({
  selector: 'app-recovery-confirmation',
  standalone: true,
  imports: [
    FilterFormComponent,
    CollapseWrapperComponent,
    AdvancedGridComponent,
  ],
  templateUrl: './recovery-confirmation.component.html',
  styleUrl: './recovery-confirmation.component.scss',
})
export class RecoveryConfirmationComponent implements OnInit {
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
    recoveryData: [],
    level1List: {},
    level2List: {},
    districtOptions: [],
    blockOptions: [],
    locationOptions: [],
    actionList: [],
    loading: false,
  });
  filterFields = signal<FieldConfig[]>(filterFields);
  submit_button = signal<string>('Fetch Data');
  ngOnInit(): void {
    this.loadInitialData();
  }
  async loadInitialData() {
    const payload = {
      user_id: userId,
    };
    try {
      const list: any = await firstValueFrom(
        this.masterService.apiPost(ApiConstant.GET_PROJECT_LIST, payload),
      );
      const actionList: any = await firstValueFrom(
        this.masterService.apiPost(ApiConstant.GET_RECOVERY_ACTIONS, payload),
      );
      const projectOptions = mapObjToOptions(
        list?.projectList ?? list?.data?.projectList ?? null,
      );
      this.state.update((s) => ({
        ...s,
        level1List: list?.level1List || {},
        level2List: list?.level2List || {},
        actionList: actionList?.actionList || [],
      }));
      updateFilterField(this.filterFields, 'project', projectOptions);
    } catch (error: any) {
      this.toast.error(error?.error?.message || 'Error fetching initial data');
    }
  }

  private async handleProjectChange(value: any): Promise<void> {
    await this.filterHandler.handleProjectChangeForLocationMappings(
      value,
      this.dynamicForm,
      this.state,
      this.filterFields,
      (selectedState) => this.handleStateChange(selectedState),
    );
  }
  private async handleStateChange(value: any): Promise<void> {
    await this.filterHandler.handleStateChange(
      value,
      this.dynamicForm,
      this.state,
      this.filterFields,
    );
  }
  private async handleDistrictChange(value: any): Promise<void> {
    await this.filterHandler.handleDistrictChange(
      value,
      this.dynamicForm,
      this.state,
      this.filterFields,
    );
  }
  private async handleBlockChange(value: any): Promise<void> {
    await this.filterHandler.handleBlockChange(
      value,
      this.dynamicForm,
      this.state,
      this.filterFields,
    );
  }
  async onFilterChange(event: any): Promise<void> {
    if (!event?.controlName) return;

    const dispatch: Record<string, (val: any) => Promise<void>> = {
      project: async (val) => this.handleProjectChange(val),
      state: async (val) => this.handleStateChange(val),
      district: async (val) => this.handleDistrictChange(val),
      block: async (val) => this.handleBlockChange(val),
    };

    const handler = dispatch[event.controlName];
    if (handler) {
      await handler(event.value);
    }
  }
  onRowSelected(event: any): void {
    const selectedIndexes = event.api
      .getSelectedNodes()
      .map((node: any) => node.rowIndex);
    event.api.forEachNode((node: any) => {
      node.data.showApproveBtn = selectedIndexes.includes(node.rowIndex);
      node.data.showInputField = selectedIndexes.includes(node.rowIndex);
    });
    event.api.refreshCells({ force: true });
  }
  async onApproveButtonClick(params: any) {
    console.log('Params', params);
    if (!params.data.action || params.data.action === '') {
      this.toast.info('Please select an action before approving');
      return;
    }
    const payload: any = {
      action_id: params.data.action,
      days_pending: params.data.daysPending,
      last_data_date: params.data.lastDataDate,
      level1_id: params.data.level1Id,
      level2_id: params.data.level2Id,
      level3_id: params.data.level3Id,
      location_id: params.data.locationId,
      remark: params.data.remarks,
      user_id: userId,
      visit_date: params.data.loggerReplacementDate,
      visit_id: params.data.visitId,
    };
    try {
      const res: any = await firstValueFrom(
        this.masterService.apiPost(
          ApiConstant.SAVE_LOGGER_DATA_RECOVERY_ACTION,
          payload,
        ),
      );
      this.toast.success(res?.message || 'Action saved successfully');
    } catch (error: any) {
      this.toast.error(error?.error?.message || 'Error saving action');
    }
  }
  async onFormSubmit(event: any) {
    const payload = buildPayload(event);
    this.loaderService.show();
    try {
      const res: any = await firstValueFrom(
        this.masterService.apiPost(
          ApiConstant.RECOVERY_CONFIRMATION_DATA,
          payload,
        ),
      );
      toggleAccordion(this.accordionWrapper);
      const recoveryData = res?.visitList || [];
      this.state.update((s) => ({
        ...s,
        recoveryData: recoveryData,
      }));
      const config = getGridConfig();
      this.gridConfig.set({
        ...config,
        context: { componentParent: this },
      } as GridConfig);
      this.loaderService.hide();
    } catch (error: any) {
      this.toast.error(error?.error?.message || 'Error fetching data');
    }
  }
}
