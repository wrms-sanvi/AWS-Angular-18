import {
  Component,
  inject,
  OnInit,
  signal,
  TemplateRef,
  viewChild,
  ViewChild,
} from '@angular/core';
import { FilterFormComponent } from '../../../../shared/components/filter-form/filter-form.component';
import { CollapseWrapperComponent } from '../../../../shared/components/collapse-wrapper/collapse-wrapper.component';
import {
  ARGrequiredPointFields,
  ARGTemprequiredPointFields,
  AWSrequiredPointFields,
  filterFields,
  formatFormDataForAPI,
  handleBackupSelectionSave,
} from './state-service/utils';
import {
  getGridConfig,
  getPointGridConfig,
  initialState,
  validateState,
  getBackupGridConfig,
  getBackupPointGridConfig,
  getConfirmationGridConfig,
  getFillGapGridConfig,
  requiredFieldsByStation,
} from './state-service/store';
import { StorageService } from '../../../../shared/services/storage.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { MasterService } from '../../../../shared/services/master.service';
import { environment } from '../../../../../environments/environment';
import { firstValueFrom } from 'rxjs';
import {
  masterLocationList,
  userId,
} from '../../../../shared/utils/shared-utility';
import { ApiConstant } from '../../../../shared/ApiConstant';
import { LoaderService } from '../../../../shared/services/loader.service';
import {
  AdvancedGridComponent,
  GridConfig,
} from '../../../../shared/components/ag-grid/ag-grid/ag-grid.component';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import { ToastrService } from 'ngx-toastr';
import { FilterHandlerService } from '../../../../shared/services/filter-handler.service';
import {
  GridModalConfig,
  GridModalService,
} from '../../../../shared/services/grid-modal.service';

ModuleRegistry.registerModules([AllCommunityModule]);
@Component({
  selector: 'app-validate-data',
  standalone: true,
  imports: [
    FilterFormComponent,
    CollapseWrapperComponent,
    AdvancedGridComponent,
  ],
  templateUrl: './validate-data.component.html',
  styleUrl: './validate-data.component.scss',
})
export class ValidateDataComponent implements OnInit {
  submit_button = signal('Get Report');
  private storageService = inject(StorageService);
  private spinner = inject(NgxSpinnerService);
  private loaderService = inject(LoaderService);
  protected masterService = inject(MasterService);
  private gridModalService = inject(GridModalService);
  private filterHandler = inject(FilterHandlerService);
  private toast = inject(ToastrService);
  filterFields = signal(filterFields);
  role: string = 'Maker';
  @ViewChild('dynamicForm') dynamicForm!: FilterFormComponent;
  @ViewChild('accordionCollapseWrapper')
  accordionWrapper!: CollapseWrapperComponent;
  modalGrid = viewChild<TemplateRef<any>>('modalGrid');
  public state = signal<validateState>(initialState);
  checkedBackupIds: { [key: string]: string[] } = {};
  gridApi: any;
  modalGridConfig = signal<GridConfig | null>(null);
  modalRowData = signal<any[]>([]);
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
  confirmationGridConfig = signal<GridConfig>({
    columns: [],
    theme: 'alpine',
    autoHeight: true,
    context: { componentParent: this },
    enableColumnResizing: true,
  });
  fillGapRowData = signal<any[]>([]);
  fillGapGridConfig = signal<GridConfig>({
    columns: [],
    theme: 'alpine',
    autoHeight: true,
    context: { componentParent: this },
    enableColumnResizing: true,
  });
  confirmationRowData = signal<any[]>([]);
  rejectedRowData = signal<any[]>([]);
  ngOnInit(): void {
    this.loadInitialData();
    this.setupGrid();
  }
  constructor() {}

  private setupGrid(): void {
    const config = getGridConfig();
    this.gridConfig.set({
      ...config,
      context: { componentParent: this },
      rowData: this.state().reportData || [],
    } as GridConfig);
    const configPoint = getPointGridConfig();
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
    const configConfirmation = getConfirmationGridConfig();
    this.confirmationGridConfig.set({
      ...configConfirmation,
      context: { componentParent: this },
      rowData: this.confirmationRowData() || [],
    } as GridConfig);
    const fillGapConfig = getFillGapGridConfig();
    this.fillGapGridConfig.set({
      ...fillGapConfig,
      context: { componentParent: this },
      rowData: [],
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
    const apiPayload = formatFormDataForAPI(formData);
    try {
      this.loaderService.show();
      const res: any = await firstValueFrom(
        this.masterService.apiPost(
          ApiConstant.GET_AWS_FILLING_VALIDATION_REPORT,
          apiPayload
        )
      );
      this.accordionWrapper.toggleCollapse();
      const selectedStation = formData.station?.id;
      const config = getGridConfig(selectedStation);

      // Update grid columns based on selected station
      this.gridConfig.update(
        (currentConfig) =>
          ({
            ...config,
            rowData: res?.dataFillingList || [],
            context: { componentParent: this }, // ✅ Preserve context
          } as GridConfig)
      );
      this.state.update((s) => ({
        ...s,
        reportData: res?.dataFillingList,
        error: null,
      }));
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
  async onTBCellClick(params: any) {
    const stationId = this.dynamicForm.form.get('station')?.value?.id;
    const config = getPointGridConfig(stationId);
    const isChecked = params?.data?.isChecked;
    try {
      const payload: any = {
        date: params?.data?.date,
        location_id: params?.data?.location_id,
        location_obj_id: params?.data?.location_obj_id,
        station_type: stationId,
        user_id: userId,
      };
      this.loaderService.show();
      const res: any = await firstValueFrom(
        this.masterService.apiPost(
          ApiConstant.GET_AWS_FILLING_VALIDATION_POINT_DATA,
          payload
        )
      );
      this.pointDataGridConfig.update(
        () =>
          ({
            ...config,
            rowData: res?.pointDataList || [],
            context: { componentParent: this }, // ✅ Preserve context
          } as GridConfig)
      );
      this.pointDataRowData.set(res?.pointDataList || []);
      this.openGridModal({
        title: `Point Data Report - [Original Count: ${params?.data?.total}]`,
        config: this.pointDataGridConfig(),
        rowDataSignal: this.pointDataRowData,
        showRemarksList: true,
        showBtn: true,
        isBtnDisabled: !params?.data?.isChecked,
        onSaveCallback: async (data: any) => {
          console.log('Saving point data:', data);
          return await this.savePointDataToAPI(data, stationId, {
            location_id: params?.data?.location_id,
            location_obj_id: params?.data?.location_obj_id,
            fid: params?.data?.fid,
          });
        },
      });
    } catch (error: any) {
      this.toast.error(
        error?.error?.message ||
          'Failed to fetch point data. Please try again.',
        'Error'
      );
    } finally {
      this.loaderService.hide();
    }
  }

  async onBackupCountCellClick(params: any) {
    const stationId = this.dynamicForm.form.get('station')?.value?.id;
    const payload: any = {
      date: [params?.data?.date],
      location_id: params?.data?.location_obj_id,
      station_type: stationId,
      user_id: userId,
    };
    const config = getBackupGridConfig(stationId);
    const isARG = stationId === '67c7f084000ebae1e5775cec';
    try {
      this.loaderService.show();
      const res: any = await firstValueFrom(
        this.masterService.apiPost(ApiConstant.BACKUP_LIST, payload)
      );
      // Store selected backup IDs for this fid
      const currentFid = params?.data?.fid;
      const selectedBackupIds = this.checkedBackupIds[currentFid] || [];

      this.backupDataGridConfig.update(
        () =>
          ({
            ...config,
            fitColumnsOnGridReady: true,
            enableRowSelection: true,
            rowSelectionMode: 'multiple',
            autoSizeColumns: isARG ? false : true,
            rowData: res?.backupList || [],
            context: {
              componentParent: this,
              currentFid: currentFid,
              selectedBackupIds: selectedBackupIds,
              onGridReady: (api: any) => {
                this.gridApi = api;
              },
              onFirstDataRendered: (event: any) => {
                const api = event.api;
                if (selectedBackupIds.length > 0) {
                  api.forEachNode((node: any) => {
                    if (
                      node.data &&
                      selectedBackupIds.includes(node.data.location_obj_id)
                    ) {
                      node.setSelected(true);
                    }
                  });
                }
              },
            },
            isRowSelectable: (rowNode: any) => {
              return rowNode.data?.data_count != 0;
            },
          } as GridConfig)
      );
      this.backupDataRowData.set(res?.backupList || []);

      this.openGridModal({
        title: `Backup List Data Report`,
        config: this.backupDataGridConfig(),
        rowDataSignal: this.backupDataRowData,
        showRemarksList: false,
        showBtn: true,
        onSaveCallback: async (data: any) => {
          return await this.handleBackupListDataReportResult(
            data,
            params?.data?.location_obj_id,
            params?.data?.fid,
            params?.data?.date
          );
        },
      });
      this.loaderService.hide();
    } catch (error: any) {
      this.toast.error(
        error?.error?.message ||
          'Failed to fetch backup data. Please try again.',
        'Error'
      );
    }
  }
  checkedLocationIds: { [key: number]: string[] } = {};
  async onActionCellClick(params: any) {
    const selected = params?.data;
    params.data.isChecked = params.data.isChecked == true ? false : true;

    if (!selected?.location_id || !selected?.date) {
      return;
    }

    const selectedLocationId = selected.location_id;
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
        return (
          row.location_id === selectedLocationId &&
          rowDate < selectedDate &&
          !row.is_filling &&
          !this.checkedLocationIds[selectedLocationId]?.includes(row.fid) &&
          ![2, 3, 4].includes(params.data.status)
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
  async onDataCountCellClick(params: any) {
    const stationId = this.dynamicForm.form.get('station')?.value?.id;
    const config = getBackupPointGridConfig(stationId);
    if (params?.data?.data_count == 0) {
      this.toast.info(
        'No backup data available for the selected entry.',
        'Information'
      );
      return;
    }
    try {
      const payload: any = {
        user_id: userId,
        location_id: params?.data?.location_id,
        location_obj_id: params?.data?.location_obj_id,
        date: params?.data?.date,
        station_type: stationId,
      };
      this.loaderService.show();
      const res: any = await firstValueFrom(
        this.masterService.apiPost(
          ApiConstant.GET_AWS_FILLING_VALIDATION_BACKUP_POINT_DATA,
          payload
        )
      );
      this.backupPointDataGridConfig.update(
        () =>
          ({
            ...config,
            rowData: res?.pointDataList || [],
            context: { componentParent: this },
          } as GridConfig)
      );
      this.backupPointDataRowData.set(res?.pointDataList || []);
      this.openGridModal({
        title: `Point List Data Report`,
        config: this.backupPointDataGridConfig(),
        rowDataSignal: this.backupPointDataRowData,
        showRemarksList: false,
        showBtn: false,
      });
    } catch (error: any) {
      this.toast.error(
        error?.error?.message ||
          'Failed to fetch point data. Please try again.',
        'Error'
      );
    } finally {
      this.loaderService.hide();
    }
  }
  async getRejectedData(params: any) {
    const stationId = this.dynamicForm.form.get('station')?.value?.id;
    const projectId = this.dynamicForm.form.get('project')?.value?.id;
    try {
      const payload = {
        user_id: userId,
        location_id: params.data?.location_obj_id.toString(),
        date: params.data?.date,
        station_type: stationId,
        role: 'Maker',
        project_id: projectId,
      };
      const isARG = stationId === '67c7f084000ebae1e5775cec';
      const config = getBackupGridConfig(stationId);
      console.log('Payload for rejected data:', payload);
      const res: any = await firstValueFrom(
        this.masterService.apiPost(
          ApiConstant.GET_AWS_FILLING_VALIDATION_REJECTED_DATA,
          payload
        )
      );
      if (res.rejectDataList.length === 0) {
        this.toast.info(
          'No rejected data available for the selected entry.',
          'Information'
        );
        return;
      }
      this.pointDataGridConfig.update(
        () =>
          ({
            ...config,
            fitColumnsOnGridReady: true,
            autoSizeColumns: isARG ? false : true,
            rowData: res?.rejectDataList || [],
            context: { componentParent: this },
          } as GridConfig)
      );

      this.rejectedRowData.set(res?.rejectDataList || []);
      this.openGridModal({
        title: `Rejected Data Report`,
        config: this.pointDataGridConfig(),
        rowDataSignal: this.rejectedRowData,
        showRemarksList: false,
        showBtn: false,
      });
    } catch (error: any) {
      this.toast.error(
        error?.error?.message ||
          'Failed to fetch rejected data. Please try again.',
        'Error'
      );
    }
  }
  async showConfirmSelectedBackupsDialog() {
    const stationId = this.dynamicForm.form.get('station')?.value?.id;

    // Get all report data
    const reportData = this.state().reportData || [];

    // Build confirmation data based on checkedLocationIds and checkedBackupIds
    const confirmationData: any[] = [];

    // Iterate through checkedLocationIds (location_id -> fids[])
    const locationsWithoutBackups: string[] = [];
    const insufficientBackups: string[] = [];
    Object.entries(this.checkedLocationIds).forEach(
      ([locationId, fids]: [string, any]) => {
        const locationIdNum = Number(locationId);
        fids.forEach((fid: string) => {
          const reportRow = reportData.find(
            (row: any) => row.fid === fid && row.location_id === locationIdNum
          );

          if (reportRow) {
            // Get backups for this fid from checkedBackupIds
            const backupsForFid: any[] = this.checkedBackupIds[fid] || [];
            if (backupsForFid.length === 0) {
              const locationInfo = `${reportRow.location_name} (Date: ${reportRow.date})`;
              locationsWithoutBackups.push(locationInfo);
              return; // Skip this record
            }
            if (backupsForFid.length < 3) {
              const locationInfo = `${reportRow.location_name} (Date: ${reportRow.date}) — selected ${backupsForFid.length}`;
              insufficientBackups.push(locationInfo);
              return; // Skip this record
            }
            const confirmationRow = {
              fid: fid,
              date: reportRow.date,
              location_id: reportRow.location_id,
              location_name: `${reportRow.location_id} - ${reportRow.location_name}`,
              location_obj_id: reportRow.location_obj_id,
              level1_name: reportRow.level1_name,
              level2_name: reportRow.level2_name,
              level3_name: reportRow.level3_name,
              project_id: reportRow.project_id,
              project_name: reportRow.project_name,
              remarks: '', // Initialize empty, will be filled by user
              backup_ids: backupsForFid, // Array of backup IDs
              backup_count: backupsForFid.length,
              backup_location_1: masterLocationList[backupsForFid[0]] || '',
              backup_location_2: masterLocationList[backupsForFid[1]] || '',
              backup_location_3: masterLocationList[backupsForFid[2]] || '',
            };

            confirmationData.push(confirmationRow);
          }
        });
      }
    );
    if (locationsWithoutBackups.length > 0) {
      const errorMessage = `Please select backup IDs for the following location(s):\n${locationsWithoutBackups.join(
        '\n'
      )}`;
      this.toast.error(errorMessage, 'Missing Backup IDs', {
        timeOut: 5000,
        enableHtml: true,
      });
      return;
    }
    if (insufficientBackups.length > 0) {
      const errorMessage = `Please select at least 3 backup IDs for:\n${insufficientBackups.join(
        '\n'
      )}`;
      this.toast.error(errorMessage, 'Insufficient Backups', {
        timeOut: 5000,
        enableHtml: true,
      });
      return;
    }
    // Validate if there's data to confirm
    if (confirmationData.length === 0) {
      this.toast.warning(
        'No data available for confirmation. Please select records and their backups first.',
        'Warning'
      );
      return;
    }

    // Update confirmationRowData signal with the prepared data
    this.confirmationRowData.set(confirmationData);

    // Open modal with populated data
    this.openGridModal({
      title: `Confirm Selected Backups`,
      config: this.confirmationGridConfig(),
      rowDataSignal: this.confirmationRowData,
      showRemarksList: false,
      showBtn: true,
      isBtnDisabled: false,
      size: 'xl',
      btnName: 'Confirm',
      onSaveCallback: async (data: any) => {
        return await this.proceedWithFillGap(data, stationId);
      },
    });
  }
  async savePointDataToAPI(
    data: any,
    stationId: string,
    params: any
  ): Promise<any> {
    const projectId = this.dynamicForm.form.get('project')?.value?.id;

    // Validation check - Remark is required
    if (!data?.selectedRemark) {
      this.toast.error('Please select a remark before saving.', 'Error');
      throw new Error('Remark is required');
    }

    // Validation check - Row data exists
    if (!data?.rowData || data.rowData.length === 0) {
      this.toast.error('No data to save.', 'Error');
      throw new Error('Row data is empty');
    }

    try {
      this.loaderService.show();

      // ✅ STEP 1: Filter the data - Remove unwanted fields
      let filteredData = data.rowData.map((item: any) => {
        const {
          create_date,
          status,
          id,
          DMaxTemp,
          DMinTemp,
          invalidTempAlert,
          BatteryVoltage,
          CRain,
          SWT,
          SgnSt,
          errorReported,
          CDID,
          ...newItem
        } = item;
        return newItem;
      });
      // ✅ STEP 2: Validate required fields for each row
      let firstInvalidRow: { deviceDate: string; fields: string[] } | null =
        null;

      // Define required fields based on station type
      const getRequiredFieldsByStationType = (): string[] => {
        if (stationId === '67c7f059000ebae1e5775ceb') {
          // AWS Station
          return AWSrequiredPointFields;
        } else if (stationId === '67c7f084000ebae1e5775cec') {
          // ARG Station
          return ARGrequiredPointFields;
        } else {
          // ARG Temp Station
          return ARGTemprequiredPointFields;
        }
      };

      const requiredFields = getRequiredFieldsByStationType();

      for (let row of filteredData) {
        // Skip rows that have already had errors reported
        if (row.errorReported) {
          continue;
        }
        if (row.source === 'Web') {
          // Find missing required fields
          const missingFields = requiredFields.filter((field) => {
            const value = row[field];
            return value === undefined || value === null || value === '';
          });

          if (missingFields.length > 0) {
            firstInvalidRow = {
              deviceDate: row.DeviceDate,
              fields: missingFields,
            };
            row.errorReported = true;
            break;
          }
        }
      }

      // STEP 3: If validation failed, show error and throw
      // if (firstInvalidRow) {
      //   const errorMessage = `Missing required fields (${firstInvalidRow.fields.join(
      //     ', '
      //   )}) for row with Device Date: ${firstInvalidRow.deviceDate}`;

      //   throw new Error(errorMessage);
      // }

      // STEP 4: Build payload with filtered data

      filteredData = filteredData.map((item: any) => {
        const { errorReported, ...newItem } = item;
        return newItem;
      });
      const obj = {
        user_id: userId,
        fid: params.fid,
        project_id: projectId,
        location_obj_id: params.location_obj_id,
        location_id: params.location_id,
        remark_id: data.selectedRemark,
        role: this.role,
        manual_filling_point: filteredData, // Use filtered data
        station_type: stationId,
      };

      console.log('Payload for Save Point Data API:', obj);
      return;
      // ✅ STEP 5: Call API
      const response: any = await firstValueFrom(
        this.masterService.apiPost(ApiConstant.SAVE_POINT_DATA, obj)
      );

      // ✅ STEP 6: Validate response
      if (!response || !response?.success) {
        const errorMsg =
          response?.message || 'Failed to save data. Invalid response.';
        this.toast.error(errorMsg, 'Error');
        throw new Error(errorMsg);
      }

      // ✅ SUCCESS: Return response
      this.toast.success('Data saved successfully!', 'Success');
      return {
        success: true,
        message: 'Data saved successfully',
        data: response,
      };
    } catch (error: any) {
      // ✅ Error handling
      const errorMessage =
        error?.error?.message ||
        error?.message ||
        'Failed to save point data. Please try again.';

      this.toast.error(errorMessage, 'Error');
      console.error('Save Point Data Error:', error);

      // Re-throw to prevent modal close
      throw error;
    } finally {
      this.loaderService.hide();
    }
  }
  async handleBackupListDataReportResult(
    data: any,
    location_obj_id: any,
    fid: any,
    date: any
  ): Promise<any> {
    try {
      // Get selected rows from the backup grid
      const selectedRows = data?.selectedRows || [];

      if (!selectedRows || selectedRows.length === 0) {
        this.toast.error(
          'Please select at least one backup record.',
          'Validation Error'
        );
        throw new Error('No backup records selected');
      }

      // Extract backup IDs from selected rows

      const backupIds = selectedRows.map((row: any) => row.location_obj_id); // Adjust field name as needed

      if (!this.checkedBackupIds[fid]) {
        this.checkedBackupIds[fid] = [];
      }
      const existing = this.checkedBackupIds[fid];

      // Compute additions: in backupIds but not in existing
      const toAdd = backupIds.filter((id: string) => !existing.includes(id));
      // Compute removals: in existing but not in backupIds
      const toRemove = existing.filter((id: string) => !backupIds.includes(id));

      // Apply additions
      toAdd.forEach((id: string) => existing.push(id));
      // Apply removals
      toRemove.forEach((id: string) => {
        const idx = existing.indexOf(id);
        if (idx > -1) existing.splice(idx, 1);
      });

      // Optional: Deduplicate to be safe
      this.checkedBackupIds[fid] = Array.from(
        new Set(this.checkedBackupIds[fid])
      );
      console.log('Master Location List:', masterLocationList);
      this.toast.success(
        `${backupIds.length} backup record(s) selected for location: ${
          masterLocationList[location_obj_id] || fid
        } - (${date})`,
        'Success'
      );

      return {
        success: true,
        message: 'Backup records selected successfully',
        data: {
          location_obj_id,
          fid,
          backupIds: backupIds,
        },
      };
    } catch (error: any) {
      const errorMessage =
        error?.message || 'Failed to process backup selection.';
      this.toast.error(errorMessage, 'Error');
      throw error;
    }
  }
  async proceedWithFillGap(data: any, stationId: string): Promise<any> {
    const projectId = this.dynamicForm.form.get('project')?.value?.id;
    const eventFromFillGap = data;
    const temp = data?.rowData.map((item: any) => {
      const formattedDate = new Date(item.date).toISOString().split('T')[0];
      return {
        gap_id: item.fid,
        date: formattedDate,
        backup_location: item.backup_ids,
      };
    });
    const payload = {
      user_id: userId,
      project_id: projectId,
      location_id: data?.rowData[0]?.location_id,
      location_obj_id: data?.rowData[0]?.location_obj_id,
      role: this.role,
      station_type: stationId,
      backup_filling_data: temp,
    };
    try {
      this.loaderService.show();
      const res: any = await firstValueFrom(
        this.masterService.apiPost(
          ApiConstant.PROCEED_WITH_FILL_GAP_INSERT_BACKUP_FILLING,
          payload
        )
      );
      this.fillGapRowData.set(res?.fillingdata || []);
      const isARG = stationId === '67c7f084000ebae1e5775cec';
      const config = getFillGapGridConfig(stationId);
      this.fillGapGridConfig.update(
        () =>
          ({
            ...config,
            fitColumnsOnGridReady: true,
            autoSizeColumns: isARG ? false : true,
            rowData: res?.fillingdata || [],
            context: {
              componentParent: this,
            },
            getRowStyle: (params: any) => {
              if (params.data.IMEINo === '') {
                return { background: '#f7f5f5' }; // Light gray for no data
              }
              return null;
            },
          } as GridConfig)
      );
      this.openGridModal({
        title: `Fill Gap Data Report`,
        config: this.fillGapGridConfig(),
        rowDataSignal: this.fillGapRowData,
        showRemarksList: false,
        showBtn: true,

        onSaveCallback: async (event: any) => {
          return await this.saveFillGap({
            rowData: event.rowData,
            location_obj_id: data?.rowData[0]?.location_obj_id,
            location_id: data?.rowData[0]?.location_id,
            gap_id: data?.rowData[0]?.fid,
            eventFromFillGap: eventFromFillGap,
          });
        },
      });
      this.loaderService.hide();
    } catch (error: any) {
      this.toast.error(
        error?.error?.message ||
          'Failed to proceed with fill gap. Please try again.',
        'Error'
      );
    } finally {
      this.loaderService.hide();
    }
  }
  async saveFillGap(data: any): Promise<any> {
    console.log('Data received for Save Fill Gap:', data);
    const projectId = this.dynamicForm.form.get('project')?.value?.id;
    const stationId = this.dynamicForm.form.get('station')?.value?.id;
    const emptyFields: { date: string; fields: string[] }[] = [];
    const fieldsToCheck =
      requiredFieldsByStation[stationId] ||
      requiredFieldsByStation['67c7f059000ebae1e5775ceb'];

    // Validate each row
    for (let data_row of data?.rowData || []) {
      // Only validate Web source rows with valid IMEI
      if (data_row.source === 'Web' && data_row.IMEINo !== '') {
        const missingFields = fieldsToCheck.filter((field) => {
          const value = data_row[field];
          return value === undefined || value === null || value === '';
        });

        if (missingFields.length > 0) {
          emptyFields.push({
            date: data_row.DeviceDate || 'Unknown Date',
            fields: missingFields,
          });
        }
      }
    }

    // STEP 2: Show error if validation failed
    // if (emptyFields.length > 0) {
    //   let errorMessage = 'Please fill in the following required fields:\n\n';
    //   emptyFields.forEach((entry) => {
    //     errorMessage += `Date ${entry.date}:\n- ${entry.fields.join(
    //       '\n- '
    //     )}\n\n`;
    //   });

    //   this.toast.error(errorMessage, 'Validation Error', {
    //     timeOut: 0,
    //     enableHtml: true,
    //     closeButton: true,
    //     disableTimeOut: true,
    //   });
    //   throw new Error('Validation failed: Required fields are missing');
    // }

    // STEP 3: Filter out unwanted fields and group by date
    const fillingdataMap: { [date: string]: any[] } = {};
    const gapDates = (data?.eventFromFillGap?.rowData || []).map(
      (item: any) => {
        const date = new Date(item.date);
        return {
          key: date.toISOString().split('T')[0], // e.g., "2025-10-01"
          date: date,
        };
      }
    );
    gapDates.forEach((gapItem: any) => {
      const dateKey = gapItem.key;
      const currentDate = new Date(gapItem.date);

      // Calculate the previous day at 03:15:00
      const startDate = new Date(currentDate);
      startDate.setDate(startDate.getDate() - 1);
      startDate.setHours(3, 1, 0, 0);

      // Calculate current date at 03:00:00
      const endDate = new Date(currentDate);
      endDate.setHours(3, 0, 0, 0);

      // Filter and collect rows for this date range
      const filteredRows = (data?.rowData || [])
        .filter((row: any) => {
          // Filter out rows with empty CDID
          if (!row.CDID || row.CDID.trim() === '') {
            return false;
          }
          const rowDate = new Date(row.DeviceDate);

          // Check if row date is within range: previous day 03:15:00 to current date 03:00:00
          return rowDate >= startDate && rowDate <= endDate;
        })
        .map((row: any) => {
          // Remove unwanted fields
          const { fid, location_id, location_obj_id, SgnSt, ...cleanedRow } =
            row;
          return cleanedRow;
        });

      // Only add to map if there are filtered rows
      if (filteredRows.length > 0) {
        fillingdataMap[dateKey] = filteredRows;
      }
    });
    const gapIdMap = (data?.eventFromFillGap?.rowData || []).reduce(
      (acc: any, item: any) => {
        acc[item.date] = item.fid;
        return acc;
      },
      {}
    );
    const payload = {
      user_id: userId,
      project_id: projectId,
      location_obj_id: data?.location_obj_id,
      role: this.role,
      gapId: gapIdMap,
      fillingdata: fillingdataMap, // Now structured as { "date": [data] }
      station_type: stationId,
    };

    console.log('Payload for Save Fill Gap API:', payload);

    try {
      // this.loaderService.show();
      return;
      const res: any = await firstValueFrom(
        this.masterService.apiPost(
          ApiConstant.VALIDATE_BACKUP_FILLING_SAVE_FILL_GAP,
          payload
        )
      );

      // ✅ STEP 4: Handle success response
      if (res?.success) {
        this.toast.success('Fill gap data saved successfully!', 'Success');

        // Reset checked data after successful save
        this.checkedBackupIds = {};
        this.checkedLocationIds = {};

        // Refresh main grid
        const formData = this.dynamicForm.form.value;
        await this.onFormSubmit(formData);

        return {
          success: true,
          message: 'Fill gap data saved successfully',
          data: res,
        };
      } else {
        const errorMsg = res?.message || 'Failed to save fill gap data.';
        this.toast.error(errorMsg, 'Error');
        throw new Error(errorMsg);
      }
    } catch (error: any) {
      const errorMessage =
        error?.error?.message ||
        error?.message ||
        'Failed to save fill gap data. Please try again.';

      this.toast.error(errorMessage, 'Error');
      console.error('Save Fill Gap Error:', error);

      // Re-throw to prevent modal close
      throw error;
    } finally {
      this.loaderService.hide();
    }
  }
  resetSelections() {
    this.checkedBackupIds = {};
    this.checkedLocationIds = {};
    this.state.update((s) => {
      const updatedReportData = (s.reportData || []).map((row: any) => ({
        ...row,
        isChecked: false,
      }));
      return {
        ...s,
        reportData: updatedReportData,
      };
    });
    this.toast.success('Selections have been reset.', 'Success');
  }
  async getAllBackups() {
    const stationId = this.dynamicForm.form.get('station')?.value?.id;
    const reportData = this.state().reportData || [];
    const dates: string[] = [];
    let location_obj_id: string = '';
    const allSelectedBackupIds: string[] = [];
    const allFids: string[] = [];

    // Build date-to-backupIds map for preselection
    const dateToPreselectedBackupMap: { [date: string]: Set<string> } = {};

    Object.entries(this.checkedLocationIds).forEach(
      ([locationId, fids]: [string, any]) => {
        fids.forEach((fid: string) => {
          allFids.push(fid);
          const row = reportData.find(
            (r: any) => r.fid === fid && r.location_id === Number(locationId)
          );

          if (row) {
            if (row.date) {
              dates.push(row.date);

              // Map this FID's date to its backup IDs
              const fidDate = new Date(row.date).toISOString().split('T')[0];
              if (!dateToPreselectedBackupMap[fidDate]) {
                dateToPreselectedBackupMap[fidDate] = new Set<string>();
              }

              // Add this FID's backup IDs to the date's set
              const backupIdsForFid = this.checkedBackupIds[fid] || [];
              backupIdsForFid.forEach((backupId: string) => {
                dateToPreselectedBackupMap[fidDate].add(backupId);
                if (!allSelectedBackupIds.includes(backupId)) {
                  allSelectedBackupIds.push(backupId);
                }
              });
            }
            if (row.location_obj_id && !location_obj_id) {
              location_obj_id = row.location_obj_id;
            }
          }
        });
      }
    );

    const payload: any = {
      date: dates,
      location_id: location_obj_id,
      station_type: stationId,
      user_id: userId,
    };

    const isARG = stationId === '67c7f084000ebae1e5775cec';
    try {
      if (dates.length === 0 || !location_obj_id) {
        this.toast.info(
          'No dates or location ID found for backup retrieval. Select a location first',
          'Info'
        );
        return;
      }
      this.loaderService.show();
      const res: any = await firstValueFrom(
        this.masterService.apiPost(ApiConstant.BACKUP_LIST, payload)
      );
      const config = getBackupGridConfig(stationId);
      this.backupDataGridConfig.update(
        () =>
          ({
            ...config,
            fitColumnsOnGridReady: true,
            enableRowSelection: true,
            rowSelectionMode: 'multiple',
            autoSizeColumns: isARG ? false : true,
            rowData: res?.backupList || [],
            context: {
              componentParent: this,
              selectedBackupIds: allSelectedBackupIds,
              onGridReady: (api: any) => {
                this.gridApi = api;
              },
              onFirstDataRendered: (event: any) => {
                const api = event.api;
                if (allSelectedBackupIds.length > 0) {
                  api.forEachNode((node: any) => {
                    if (node.data) {
                      const backupDate = new Date(node.data.date)
                        .toISOString()
                        .split('T')[0];
                      const backupId = node.data.location_obj_id;

                      // Only select if this backup ID is preselected for THIS date
                      if (
                        dateToPreselectedBackupMap[backupDate]?.has(backupId)
                      ) {
                        node.setSelected(true);
                      }
                    }
                  });
                }
              },
            },
            isRowSelectable: (rowNode: any) => {
              return rowNode.data?.data_count != 0;
            },
          } as GridConfig)
      );
      this.backupDataRowData.set(res?.backupList || []);

      this.openGridModal({
        title: `Backup List Data Report`,
        config: this.backupDataGridConfig(),
        rowDataSignal: this.backupDataRowData,
        showRemarksList: false,
        showBtn: true,
        onSaveCallback: async (data: any) => {
          return handleBackupSelectionSave(
            data,
            allFids,
            reportData,
            this.checkedBackupIds,
            location_obj_id
          );
        },
      });
    } catch (error: any) {
      this.toast.error(
        error?.error?.message ||
          'Failed to fetch backup data. Please try again.',
        'Error'
      );
    } finally {
      this.loaderService.hide();
    }
  }
}
