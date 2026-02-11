import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import {
  FieldConfig,
  FilterFormComponent,
} from '../../../../shared/components/filter-form/filter-form.component';
import { CollapseWrapperComponent } from '../../../../shared/components/collapse-wrapper/collapse-wrapper.component';
import {
  AdvancedGridComponent,
  GridConfig,
} from '../../../../shared/components/ag-grid/ag-grid/ag-grid.component';
import { filterFields, getGridConfig } from './state-service/config';
import { FilterHandlerService } from '../../../../shared/services/filter-handler.service';
import { initialState } from './state-service/store';
import { StorageService } from '../../../../shared/services/storage.service';
import {
  getBackupGridConfig,
  getBackupPointGridConfig,
  validateState,
} from '../validate-data/state-service/store';
import { getPointGridConfigReadOnly } from '../data-validation-checker/state-service/config';
import { environment } from '../../../../../environments/environment';
import { NgxSpinnerService } from 'ngx-spinner';
import { formatFormDataForAPI } from '../data-validation-checker/state-service/store';
import { LoaderService } from '../../../../shared/services/loader.service';
import { firstValueFrom } from 'rxjs';
import { MasterService } from '../../../../shared/services/master.service';
import { ApiConstant } from '../../../../shared/ApiConstant';
import { ToastrService } from 'ngx-toastr';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import {
  fetchDataAndOpenModal,
  userId,
} from '../../../../shared/utils/shared-utility';
import {
  GridModalConfig,
  GridModalService,
} from '../../../../shared/services/grid-modal.service';
ModuleRegistry.registerModules([AllCommunityModule]);
@Component({
  selector: 'app-data-validation-authorizer',
  standalone: true,
  imports: [
    FilterFormComponent,
    CollapseWrapperComponent,
    AdvancedGridComponent,
  ],
  templateUrl: './data-validation-authorizer.component.html',
  styleUrl: './data-validation-authorizer.component.scss',
})
export class DataValidationAuthorizerComponent implements OnInit {
  submit_button = signal<string>('Get Report');
  filterFields = signal<FieldConfig[]>(filterFields);
  private filterHandler = inject(FilterHandlerService);
  private storageService = inject(StorageService);
  private spinner = inject(NgxSpinnerService);
  private loaderService = inject(LoaderService);
  private masterService = inject(MasterService);
  private gridModalService = inject(GridModalService);
  private toast = inject(ToastrService);
  @ViewChild('dynamicForm') dynamicForm!: FilterFormComponent;
  @ViewChild('accordionCollapseWrapper')
  accordionWrapper!: CollapseWrapperComponent;
  public state = signal<validateState>(initialState);

  role: string = 'Authorizer';

  checkedLocationIds: { [key: number]: string[] } = {};
  selectedLocationId: number | any;
  selectedLocationObjId: string | any;
  constructor() {}
  gridConfig = signal<GridConfig>({
    columns: [],
    theme: 'alpine',
    autoHeight: true,
    enableColumnResizing: true,
    context: { componentParent: this },
  });
  pointDataRowData = signal<any[]>([]);
  pointDataGridConfig = signal<GridConfig>({
    columns: [],
    theme: 'alpine',
    enableColumnResizing: true,
    autoHeight: true,
    context: { componentParent: this },
  });
  backupDataRowData = signal<any[]>([]);
  backupDataGridConfig = signal<GridConfig>({
    rowSelectionMode: 'multiple',
    enableRowSelection: true,
    columns: [],
    theme: 'alpine',
    autoHeight: true,
    context: { componentParent: this },
    enableColumnResizing: true,
  });
  backupPointDataRowData = signal<any[]>([]);
  backupPointDataGridConfig = signal<GridConfig>({
    columns: [],
    theme: 'alpine',
    autoHeight: true,
    context: { componentParent: this },
    enableColumnResizing: true,
  });
  ngOnInit(): void {
    this.setupGrid();
    this.loadInitialData();
  }
  loadInitialData(): void {
    this.spinner.show('component-spinner');
    this.state.update((s) => ({ ...s, isLoading: true, error: null }));

    this.filterHandler
      .loadInitialFilterData({
        userId: this.storageService.getItem('userId'),
        role: this.role,
        apiUrl: environment.awsApiUrl,
      })
      .then((data) => {
        // Update state and filter fields with loaded data
        this.filterHandler.updateStateWithInitialData(
          this.state,
          this.filterFields,
          data
        );
        this.spinner.hide('component-spinner');
      })
      .catch((err) => {
        // Error already handled by service
        this.state.update((s) => ({
          ...s,
          isLoading: false,
          error: 'Failed to load initial data. Please try again.',
        }));
        this.spinner.hide('component-spinner');
      });
  }
  private setupGrid(): void {
    const config = getGridConfig();
    this.gridConfig.set({
      ...config,
      context: { componentParent: this },
      rowData: this.state().reportData || [],
    } as GridConfig);
    const configPoint = getPointGridConfigReadOnly();
    this.pointDataGridConfig.set({
      ...configPoint,
      enableColumnResizing: true,
      context: { componentParent: this },
      rowData: this.pointDataRowData() || [],
    } as GridConfig);
    const configBackup = getBackupGridConfig();
    this.backupDataGridConfig.set({
      ...configBackup,
      rowSelectionMode: 'multiple',
      enableRowSelection: true,
      context: { componentParent: this },
      rowData: this.backupDataRowData() || [],
    } as GridConfig);
    const configBackupPoint = getBackupPointGridConfig();
    this.backupPointDataGridConfig.set({
      ...configBackupPoint,
      context: { componentParent: this },
      rowData: this.backupPointDataRowData() || [],
    } as GridConfig);
  }
  toggleAccordion(): void {
    const collapseWrapper = document.querySelector<HTMLElement>(
      '#accordionCollapseWrapper'
    );
    if (collapseWrapper) {
      collapseWrapper.click();
    }
  }
  async onFormSubmit(formData: any) {
    const apiPayload = formatFormDataForAPI(formData, 'Authorizer');
    try {
      this.loaderService.show();
      const res: any = await firstValueFrom(
        this.masterService.apiPost(
          ApiConstant.GET_DATA_FILLING_LIST_AUTHORIZER,
          apiPayload
        )
      );
      this.accordionWrapper.toggleCollapse();
      if (res?.dataFillingList?.length === 0) {
        this.state.update((s) => ({
          ...s,
          reportData: null,
          error: 'No data found for the selected criteria.',
        }));
        this.toast.info('No data found for the selected criteria.');
        return;
      }
      this.toggleAccordion();
      const selectedStation = formData.station?.id;
      const config = getGridConfig(selectedStation);
      this.state.update((s) => ({
        ...s,
        reportData: res?.dataFillingList,
        error: null,
      }));
      // Update grid columns based on selected station
      this.gridConfig.update(
        () =>
          ({
            ...config,
            rowData: res?.dataFillingList || [],
            context: { componentParent: this }, // ✅ Preserve context
          } as GridConfig)
      );
      console.log('Report Data', res?.dataFillingList);
      console.log('Grid Config', config);
    } catch (error) {
      this.state.update((s) => ({
        ...s,
        reportData: null,
        error: 'Failed to fetch report data. Please try again.',
      }));
    } finally {
      this.loaderService.hide();
    }
  }
  private async handleProjectChange(value: any): Promise<void> {
    await this.filterHandler.handleProjectChange(
      value,
      this.dynamicForm,
      this.state,
      this.filterFields,
      this.role,
      this.storageService,
      (selectedValue) => this.handleStateChange(selectedValue)
    );
  }

  private async handleStateChange(value: any): Promise<void> {
    await this.filterHandler.handleStateChange(
      value,
      this.dynamicForm,
      this.state,
      this.filterFields
    );
  }
  private async handleDistrictChange(value: any): Promise<void> {
    await this.filterHandler.handleDistrictChange(
      value,
      this.dynamicForm,
      this.state,
      this.filterFields
    );
  }

  private async handleBlockChange(value: any): Promise<void> {
    await this.filterHandler.handleBlockChange(
      value,
      this.dynamicForm,
      this.state,
      this.filterFields
    );
  }

  private async handleStationChange(value: any): Promise<void> {
    this.filterHandler.handleStationChange(value, [
      this.gridConfig,
      this.pointDataGridConfig,
      this.backupDataGridConfig,
      this.backupPointDataGridConfig,
    ]);
  }
  async onFilterChange(event: any): Promise<void> {
    if (!event?.controlName) return;
    console.log('Control name', event?.controlName);
    const dispatch: Record<string, (val: any) => Promise<void>> = {
      project: async (val) => this.handleProjectChange(val),
      state: async (val) => this.handleStateChange(val),
      district: async (val) => this.handleDistrictChange(val),
      block: async (val) => this.handleBlockChange(val),
      station: async (val) => this.handleStationChange(val),
    };
    const handler = dispatch[event.controlName];
    if (handler) {
      await handler(event.value);
    }
  }
  async onActionCellClick(params: any) {
    debugger;
    const selected = params?.data;
    params.data.isChecked = params.data.isChecked == true ? false : true;

    if (!selected?.location_id || !selected?.date) {
      return;
    }

    const selectedLocationId = selected.location_id;
    this.selectedLocationId = selectedLocationId;
    this.selectedLocationObjId = selected.location_obj_id;
    const selectedDate = new Date(selected.date);

    // Get existing location_id keys
    const existingLocationIds = Object.keys(this.checkedLocationIds).map((id) =>
      Number(id)
    );

    // Handle unchecking
    if (!params.data.isChecked) {
      if (this.checkedLocationIds[selectedLocationId]) {
        const index = this.checkedLocationIds[selectedLocationId].indexOf(
          selected.fid
        );
        if (index > -1) {
          this.checkedLocationIds[selectedLocationId].splice(index, 1);
        }

        // If array is empty, remove the location_id key entirely
        if (this.checkedLocationIds[selectedLocationId].length === 0) {
          delete this.checkedLocationIds[selectedLocationId];
        }
      }
      return;
    }

    // Handle checking - validate if location_id is different
    const isNewLocationId =
      existingLocationIds.length > 0 &&
      !existingLocationIds.includes(selectedLocationId);

    if (isNewLocationId) {
      this.toast.info(
        `The selected item belongs to a different location ID and cannot be selected.`,
        'Selection Warning'
      );
      params.data.isChecked = false; // Uncheck the item
      const reportData = this.state().reportData || [];
      const rowIndex = reportData.findIndex(
        (row: any) =>
          row.fid === selected.fid && row.location_id === selectedLocationId
      );
      if (rowIndex > -1) {
        reportData[rowIndex].isChecked = false;
      }

      // Update state with reverted data
      this.state.update((s) => ({
        ...s,
        reportData: [...reportData],
      }));
      return;
    }

    // Add the selected ID to the checkedLocationIds
    if (!this.checkedLocationIds[selectedLocationId]) {
      this.checkedLocationIds[selectedLocationId] = [];
    }

    if (!this.checkedLocationIds[selectedLocationId].includes(selected.fid)) {
      this.checkedLocationIds[selectedLocationId].push(selected.fid);
    }

    // Find all records with the same location_id
    const reportData = this.state().reportData || [];

    const earlierDatesForLocation = reportData
      .filter((row: any) => {
        const rowDate = new Date(row.date);
        debugger;
        return (
          row.location_id === selectedLocationId &&
          rowDate < selectedDate &&
          !this.checkedLocationIds[selectedLocationId]?.includes(row.fid) &&
          ![4].includes(params.data.status)
        );
      })
      .map((row: any) => row.date)
      .sort();

    if (earlierDatesForLocation.length > 0) {
      this.toast.info(
        `There are unselected earlier dates (${earlierDatesForLocation.join(
          ', '
        )}) for this location.${selectedLocationId}`,
        'Date Selection Warning'
      );
    }
  }
  private buildAcceptDataArray(): any[] {
    const filltemp: any[] = [];
    const reportData = this.state().reportData || [];
    Object.entries(this.checkedLocationIds).forEach(
      ([locationId, fids]: [string, any]) => {
        const locationIdNum = Number(locationId);
        fids.forEach((fid: string) => {
          const matchingRecord = reportData.find(
            (row: any) => row.fid === fid && row.location_id === locationIdNum
          );
          if (matchingRecord) {
            const acceptEntry: any = {
              gap_id: matchingRecord.fid,
              date: new Date(matchingRecord.date).toISOString().split('T')[0], // Format as YYYY-MM-DD
            };
            if (
              matchingRecord.authorizer_remarks &&
              matchingRecord.authorizer_remarks.trim()
            ) {
              acceptEntry.remark = matchingRecord.authorizer_remarks.trim();
            }
            filltemp.push(acceptEntry);
          }
        });
      }
    );
    return filltemp;
  }
  private async saveAuthorizerDecision(
    action: 'accept' | 'reject',
    dataArray: any[]
  ): Promise<void> {
    try {
      this.loaderService.show();

      // Determine API endpoint and payload key based on action
      const apiEndpoint =
        action === 'accept'
          ? ApiConstant.AUTHORIZER_ACCEPT_DATA_ENDPOINT
          : ApiConstant.AUTHORIZER_REJECT_DATA_ENDPOINT;

      const dataKey = action === 'accept' ? 'accept_data' : 'reject_data';

      const projectId = this.dynamicForm.form.get('project')?.value?.id;

      const payload = {
        user_id: userId,
        role: 'Authorizer',
        project_id: projectId,
        location_id: this.selectedLocationId,
        location_obj_id: this.selectedLocationObjId,
        [dataKey]: dataArray, // Dynamic key based on action
      };

      console.log(`${action.toUpperCase()} Data Payload`, payload);
      return;
      const response: any = await firstValueFrom(
        this.masterService.apiPost(apiEndpoint, payload)
      );

      if (response?.success) {
        const message =
          action === 'accept'
            ? 'Data accepted successfully!'
            : 'Data rejected successfully!';
        const title = action === 'accept' ? 'Accepted' : 'Rejected';

        this.toast.success(message, title);

        // Reset selections after successful save
        this.resetAcceptanceData();

        // Refresh the grid
        const formData = this.dynamicForm.form.value;
        await this.onFormSubmit(formData);
      } else {
        const errorMsg = response?.message || `Failed to ${action} data.`;
        this.toast.error(errorMsg, 'Error');
      }
    } catch (error: any) {
      const errorMessage =
        error?.error?.message ||
        error?.message ||
        `Failed to ${action} data. Please try again.`;

      this.toast.error(errorMessage, 'Error');
      console.error(`${action.toUpperCase()} Data Error:`, error);
    } finally {
      this.loaderService.hide();
    }
  }
  acceptData(): void {
    if (Object.keys(this.checkedLocationIds).length === 0) {
      this.toast.warning(
        'Please select at least one record to accept.',
        'Warning'
      );
      return;
    }

    // Build the accept_data array
    const filltemp = this.buildAcceptDataArray();

    // Validate: Check if data was successfully built
    if (filltemp.length === 0) {
      this.toast.error(
        'No valid data found for the selected records.',
        'Error'
      );
      return;
    }

    // Call common method with 'accept' action
    this.saveAuthorizerDecision('accept', filltemp);
  }
  rejectData(): void {
    // Validate: Check if any locations are selected
    if (Object.keys(this.checkedLocationIds).length === 0) {
      this.toast.warning(
        'Please select at least one record to reject.',
        'Warning'
      );
      return;
    }

    // Build the reject_data array
    const filltemp = this.buildAcceptDataArray();

    // Validate: Check if data was successfully built
    if (filltemp.length === 0) {
      this.toast.error(
        'No valid data found for the selected records.',
        'Error'
      );
      return;
    }

    // Call common method with 'reject' action
    this.saveAuthorizerDecision('reject', filltemp);
  }
  private resetAcceptanceData(): void {
    this.checkedLocationIds = {};
    this.selectedLocationId = null;
    this.selectedLocationObjId = null;

    // Reset isChecked flag on all rows
    this.state.update((s) => ({
      ...s,
      reportData: (s.reportData || []).map((row: any) => ({
        ...row,
        isChecked: false,
      })),
    }));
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
  async onBackupCountCellClick(params: any) {
    const stationId = this.dynamicForm.form.get('station')?.value?.id;
    const isARG = stationId === '67c7f084000ebae1e5775cec';

    await fetchDataAndOpenModal(
      {
        title: `Backup List Data Report`,
        apiEndpoint: ApiConstant.BACKUP_LIST,
        payload: {
          date: [params?.data?.date],
          location_id: params?.data?.location_obj_id,
          station_type: stationId,
          user_id: userId,
        },
        gridConfigSignal: this.backupDataGridConfig,
        rowDataSignal: this.backupDataRowData,
        responseDataKey: 'backupList',

        gridConfigFn: getBackupGridConfig,
        showRemarksList: false,
        showBtn: false,
        autoSizeColumns: !isARG,
        additionalContext: {
          componentParent: this,
          currentFid: params?.data?.fid,
        },
      },
      this.masterService,
      this.loaderService,
      this.toast,
      (options) => this.openGridModal(options)
    );
  }
  async onTBCellClick(params: any) {
    const stationId = this.dynamicForm.form.get('station')?.value?.id;

    await fetchDataAndOpenModal(
      {
        title: `Point Data Report - [Original Count: ${params?.data?.total}]`,
        apiEndpoint: ApiConstant.GET_AWS_FILLING_VALIDATION_POINT_DATA,
        payload: {
          date: params?.data?.date,
          location_id: params?.data?.location_id,
          location_obj_id: params?.data?.location_obj_id,
          station_type: stationId,
          user_id: userId,
        },
        gridConfigSignal: this.pointDataGridConfig,
        rowDataSignal: this.pointDataRowData,
        responseDataKey: 'pointDataList',
        gridConfigFn: getPointGridConfigReadOnly,
        showRemarksList: false,
        showBtn: false,
      },
      this.masterService,
      this.loaderService,
      this.toast,
      (options) => this.openGridModal(options)
    );
  }

  async onDataCountCellClick(params: any) {
    const stationId = this.dynamicForm.form.get('station')?.value?.id;

    await fetchDataAndOpenModal(
      {
        title: `Point List Data Report`,
        apiEndpoint: ApiConstant.GET_AWS_FILLING_VALIDATION_BACKUP_POINT_DATA,
        payload: {
          user_id: userId,
          location_id: params?.data?.location_id,
          location_obj_id: params?.data?.location_obj_id,
          date: params?.data?.date,
          station_type: stationId,
        },
        gridConfigSignal: this.backupPointDataGridConfig,
        rowDataSignal: this.backupPointDataRowData,
        responseDataKey: 'pointDataList',
        gridConfigFn: getBackupPointGridConfig,
        showRemarksList: false,
        showBtn: false,
        emptyCheckKey: params?.data?.data_count?.toString(),
        emptyMessage: 'No backup data available for the selected entry.',
      },
      this.masterService,
      this.loaderService,
      this.toast,
      (options) => this.openGridModal(options)
    );
  }
}
