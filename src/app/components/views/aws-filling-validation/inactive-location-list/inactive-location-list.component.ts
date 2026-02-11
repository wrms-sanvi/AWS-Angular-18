import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { FilterFormComponent } from '../../../../shared/components/filter-form/filter-form.component';
import { CollapseWrapperComponent } from '../../../../shared/components/collapse-wrapper/collapse-wrapper.component';
import {
  filterFields,
  gapDetailColumns,
  getGridConfig,
} from './state-service/config';
import {
  mapObjToOptions,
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
import { FilterHandlerService } from '../../../../shared/services/filter-handler.service';
import { buildPayload } from './state-service/utils';
import {
  GridModalConfig,
  GridModalService,
} from '../../../../shared/services/grid-modal.service';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
ModuleRegistry.registerModules([AllCommunityModule]);
@Component({
  selector: 'app-inactive-location-list',
  standalone: true,
  imports: [
    FilterFormComponent,
    CollapseWrapperComponent,
    AdvancedGridComponent,
  ],
  templateUrl: './inactive-location-list.component.html',
  styleUrl: './inactive-location-list.component.scss',
})
export class InactiveLocationListComponent implements OnInit {
  public masterService = inject(MasterService);
  public loaderService = inject(LoaderService);
  public toast = inject(ToastrService);
  private filterHandler = inject(FilterHandlerService);
  private gridModalService = inject(GridModalService);
  @ViewChild('accordionCollapseWrapper')
  accordionWrapper!: CollapseWrapperComponent;
  ngOnInit(): void {
    // Initialization logic here
    this.loadInitialData();
  }
  filterFields = signal(filterFields);
  submit_button = signal<string>('Fetch Data');
  state = signal<any>({
    inActiveLocationData: [],
    level1List: {},
    level2List: {},
    districtOptions: [],
    blockOptions: [],
    locationOptions: [],
    loading: false,
  });
  gridConfig = signal<GridConfig>({
    columns: [],
    theme: 'alpine',
    autoHeight: true,
    enableColumnResizing: true,
    context: { componentParent: this },
  });
  @ViewChild('dynamicForm') dynamicForm!: FilterFormComponent;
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
        level1List: list?.level1List || {},
        level2List: list?.level2List || {},
      }));
      updateFilterField(this.filterFields, 'project', projectOptions);
    } catch (error: any) {
      this.toast.error(error?.error?.message || 'Error fetching initial data');
    }
  }
  setupGrid() {
    const config = getGridConfig();
    this.gridConfig.set({
      ...config,
      context: { componentParent: this },
    } as GridConfig);
  }
  async onFormSubmit(event: any) {
    const data: any = buildPayload(event);
    try {
      this.loaderService.show();
      const res: any = await firstValueFrom(
        this.masterService.apiPost(
          ApiConstant.GET_INACTIVE_LOCATION_REPORT,
          data,
        ),
      );
      if (!res?.inActiveLocationList?.length) {
        this.toast.info('No data found for the selected project');
        this.loaderService.hide();
        return;
      }
      this.accordionWrapper.toggleCollapse();
      this.state.update((s) => ({
        ...s,
        inActiveLocationData: res?.inActiveLocationList || [],
        error: null,
      }));
      this.setupGrid();
    } catch (error: any) {
      this.toast.error(error?.error?.message || 'Error fetching data');
    } finally {
      this.loaderService.hide();
    }
  }
  async getGapDetails(params: any, type: string) {
    const data = {
      mongoid: params.data.object_id,
      type: type,
      user_id: userId,
    };
    try {
      this.loaderService.show();
      const res: any = await firstValueFrom(
        this.masterService.apiPost(ApiConstant.GET_GAP_DETAILS, data),
      );
      if (!res?.data?.length) {
        this.toast.info('No gap details found for the selected location');
        this.loaderService.hide();
        return;
      }
      // Open a modal or new component to show gap details
      await this.openGridModal({
        title: 'Gap Details',
        config: {
          columns: gapDetailColumns,
          theme: 'alpine',
          autoHeight: true,
        },
        rowDataSignal: signal(res?.data || []),
        showBtn: false,
        size: 'lg',
        showRemarksList: false,
      });
      this.toast.success('Gap details fetched successfully');
    } catch (error: any) {
      // this.toast.error(error?.error?.message || 'Error fetching gap details');
    } finally {
      this.loaderService.hide();
    }
  }
  private async openGridModal(options: GridModalConfig) {
    await this.gridModalService.openGridModal({
      title: options.title,
      config: options.config,
      rowDataSignal: options.rowDataSignal,
      showRemarksList: options.showRemarksList ?? true,
      showBtn: options.showBtn ?? true,
      isBtnDisabled: options.isBtnDisabled ?? false,
      size: options.size ?? 'xl',
      btnName: options.btnName ?? 'Save',
      onSaveCallback: options.onSaveCallback,
      remarkList: this.state().raiseRemarks?.remarkList || [],
    });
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
}
