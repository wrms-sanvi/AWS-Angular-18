import { firstValueFrom, forkJoin, catchError } from 'rxjs';
import { ApiConstant } from '../ApiConstant';
import { StorageService } from '../services/storage.service';
import { MasterService } from '../services/master.service';
import { ToastrService } from 'ngx-toastr';
import {
  AdvancedGridComponent,
  GridConfig,
} from '../components/ag-grid/ag-grid/ag-grid.component';
import { Component, input, output, signal } from '@angular/core';
import { ReusableModalComponent } from '../components/reusable-modal/reusable-modal.component';
import { CommonModule } from '@angular/common';
import { NgSelectComponent } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

export function createFormData(
  token: string,
  params: Record<string, string> = {},
): FormData {
  const formData = new FormData();
  formData.append('AccessToken', token);
  Object.entries(params).forEach(([key, value]) => {
    formData.append(key, value || '');
  });
  return formData;
}
export function mapObjToOptions(
  obj: Record<string, any> | null,
): { name: string; id: any }[] {
  if (!obj) return [];
  return Object.entries(obj).map(([k, v]) => ({
    name: String(v),
    id: k,
  }));
}
/**
 * Handle toast notification based on API response status
 * Shows success toast if status is 'success', otherwise shows info toast
 * @param response API response object with status and message
 * @param toast ToastrService instance
 * @param errorMessage Fallback error message if response.message is not available
 */
export function handleResponseToast(
  response: any,
  toast: ToastrService,
  errorMessage: string = 'An error occurred while fetching data',
): void {
  if (response?.status === 'success') {
    toast.success(response.message || 'Operation successful');
  } else {
    toast.info(response?.message || errorMessage);
  }
}
export const userId = localStorage.getItem('userId') || '';
/**
 * Fetch station and data status options for a selected project.
 * Updates filterFields and returns normalized options via signal update callback.
 * @param projectId Selected project ID
 * @param level1List Raw level1List (for extracting state options)
 * @param masterService MasterService instance
 * @param storageService StorageService instance
 * @param role User role (e.g., 'Maker')
 * @param filterFields Signal holding filterFields array
 * @param stateUpdateCallback Function to update component state with fetched options
 */
export async function fetchStationAndDataStatus(
  projectId: any,
  level1List: Record<string, any> | null,
  masterService: MasterService,
  storageService: StorageService,
  role: string,
  filterFields: any, // Signal<any[]>
  stateUpdateCallback: (options: {
    stationOptions: any[];
    dataStatusOptions: any[];
  }) => void,
  toast?: ToastrService,
): Promise<void> {
  // extract state options from level1List
  const stateObj = level1List?.[projectId] ?? null;
  const stateOptions = mapObjToOptions(stateObj);
  updateFilterField(filterFields, 'state', stateOptions);
  if (!projectId) {
    // If no project selected, clear station and data status options
    updateFilterField(filterFields, 'station', []);
    updateFilterField(filterFields, 'data', []);
    stateUpdateCallback({ stationOptions: [], dataStatusOptions: [] });
    return;
  }
  // prepare payload for station and data status endpoints
  const payload = {
    project_id: projectId,
    user_id: storageService.getItem('userId'),
    role: role,
  };

  // fetch station and data status in parallel
  return firstValueFrom(
    forkJoin([
      masterService.apiPost(ApiConstant.STATION_TYPE_LIST_MAKER, {
        ...payload,
        is_parameter_required: false,
      }),
      masterService.apiPost(ApiConstant.DATA_TYPE_LIST_MAKER, payload),
    ]).pipe(
      catchError((error) => {
        toast?.error(
          error?.error?.message || 'Error fetching station/data status options',
        );
        throw error;
      }),
    ),
  ).then(([stationRes, dataStatusRes]) => {
    // normalize station options
    const stationArray = Array.isArray((stationRes as any)?.stationTypeList)
      ? (stationRes as any)?.stationTypeList
      : [];
    const stationOptions = stationArray.map((s: any) => ({
      name: s.type ?? s.name ?? s.label,
      id: s.id ?? s.value,
    }));

    // normalize data status options
    const dataStatusArray = Array.isArray((dataStatusRes as any)?.dataTypeList)
      ? (dataStatusRes as any)?.dataTypeList
      : [];
    const dataStatusOptions = dataStatusArray.map((d: any) => ({
      name: d.name ?? d.label,
      id: d.id ?? d.value,
    }));
    updateFilterField(filterFields, 'station', stationOptions);
    updateFilterField(filterFields, 'data', dataStatusOptions);

    // call the callback to update component state
    stateUpdateCallback({ stationOptions, dataStatusOptions });
  });
}

/**
 * Extract district options from level2List for a selected project and state.
 * @param level2List Raw level2List from state (nested object)
 * @param projectId Selected project ID
 * @param stateId Selected state ID
 * @returns Array of { name, id } district options
 */
export function getDistrictOptionsFromLevel2List(
  level2List: Record<string, Record<string, any>> | null,
  projectId: any,
  stateId: string,
): { name: string; id: any }[] {
  if (!level2List) return [];
  const obj = level2List?.[projectId]?.[stateId] ?? null;
  return mapObjToOptions(obj);
}
export let masterLocationList: any[] = [];
export async function getLocationOptions(
  dynamicForm: any,
  masterService: MasterService,
  toast?: ToastrService,
) {
  const level1_id = dynamicForm.form.get('state')?.value?.id;
  const level2_id = dynamicForm.form.get('district')?.value;
  const level3_id = dynamicForm.form.get('block')?.value;
  const payload: any = {
    user_id: userId,
    level1_id: [parseInt(level1_id)],
  };
  if (!payload['level1_id']) {
    return [];
  }
  if (level2_id?.map((d: any) => parseInt(d.id))?.length > 0) {
    payload['level2_id'] = level2_id?.map((d: any) => parseInt(d.id));
  }
  if (level3_id?.map((d: any) => parseInt(d.id))?.length > 0) {
    payload['level3_id'] = level3_id?.map((d: any) => parseInt(d.id));
  }
  try {
    const res: any = await firstValueFrom(
      masterService.apiPost(ApiConstant.LOCATION_LIST, payload),
    );
    masterLocationList = res.locationList || [];
    return res.locationList ? mapObjToOptions(res.locationList) : [];
  } catch (error: any) {
    toast?.error(error?.error?.message || 'Error fetching location options');
    return [];
  }
}
export async function getBlockOptions(
  dynamicForm: any,
  masterService: MasterService,
  state?: any,
  toast?: ToastrService,
) {
  const payload: any = {
    user_id: userId,
  };
  const level2_id = dynamicForm.form.get('district')?.value;

  console.log('State', state);
  if (level2_id[0]?.id == 'SELECT_ALL') {
    payload['level2_id'] = state()?.districtOptions?.map((d: any) =>
      parseInt(d.id),
    );
  } else if (level2_id?.map((d: any) => parseInt(d.id))?.length > 0) {
    payload['level2_id'] = level2_id?.map((d: any) => parseInt(d.id));
  }
  if (!payload['level2_id']) {
    return [];
  }
  try {
    const res: any = await firstValueFrom(
      masterService.apiPost(ApiConstant.BLOCK_LIST, payload),
    );
    // return res.level3List ? mapObjToOptions(res.level3List) : [];
    const level3List = res?.level3List;
    if (!level3List || typeof level3List !== 'object') {
      return [];
    }
    const options: { name: string; id: any }[] = [];
    Object.values(level3List).forEach((districtBlocks: any) => {
      if (districtBlocks && typeof districtBlocks === 'object') {
        Object.entries(districtBlocks).forEach(([blockId, blockName]) => {
          options.push({
            name: String(blockName),
            id: blockId,
          });
        });
      }
    });
    console.log('Block opt', options);
    return options;
  } catch (error: any) {
    toast?.error(error?.error?.message || 'Error fetching block options');
    return [];
  }
}
export function updateFilterField(
  filterFields: any,
  fieldName: string,
  options: any[],
) {
  return filterFields.update((fields: any[]) =>
    fields.map((f: any) =>
      f.name === fieldName ? { ...f, options: options } : f,
    ),
  );
}
@Component({
  selector: 'app-grid-modal',
  standalone: true,
  imports: [
    ReusableModalComponent,
    AdvancedGridComponent,
    CommonModule,
    NgSelectComponent,
    FormsModule,
  ],
  template: `
    <app-base-modal
      [title]="title"
      [subtitle]="subtitle"
      bodyClass="grid-modal-body"
      bodyHeight="fit-content"
      style="overflow: auto;"
    >
      <app-advanced-grid
        #modalGrid
        [config]="config!"
        [rowData]="rowDataSignal() ?? []"
        [showToolbar]="showToolbar"
        (selectionChanged)="onGridSelection($event)"
      >
        @if (showRemarksList()) {
          <div class="col-12 mb-2">
            <ng-select
              [items]="remarkListData()"
              [bindLabel]="bindLabel()"
              [bindValue]="bindValue()"
              placeholder="Select Remark"
              [(ngModel)]="selectedRemark"
              class="w-100"
            ></ng-select>
          </div>
        }
      </app-advanced-grid>
      @if (showBtn()) {
        <div class="modal-footer-cust">
          <button
            type="button"
            class="btn btn-primary"
            [disabled]="isBtnDisabled() || isSubmitting()"
            (click)="onSubmit()"
          >
            {{ isSubmitting() ? 'Saving...' : btnName() }}
          </button>
        </div>
      }
    </app-base-modal>
  `,
  styles: [
    `
      .grid-modal-body {
        padding: 0.5rem !important;
        max-height: 70vh;
        overflow: auto;
      }
      .modal-footer-cust {
        display: flex;
        justify-content: center;
        border-top: 1px solid #dee2e6;
        margin-top: 0.5rem;
        button {
          padding: 0.4rem;
          font-size: 0.9rem;
        }
      }
    `,
  ],
})
export class GridModalComponent {
  title: string = '';
  subtitle: string = '';
  config: GridConfig | null = null;
  rowDataSignal = input<any[]>();
  btnName = input<string>('Save');
  showBtn = input<boolean>(false);
  isBtnDisabled = input<boolean>(false);
  showToolbar: boolean = true;
  remarkListData = input<any[]>([]);
  showRemarksList = input<boolean>(false);
  bindLabel = input<string>('name');
  bindValue = input<string>('id');
  selectedRemark: any = null;
  onSave = output<any>();
  // ✅ NEW: Add callback for API call
  onSaveCallback = input<((data: any) => Promise<any>) | null>(null);
  selectedRows = signal<any[]>([]);
  isSubmitting = signal<boolean>(false); // ✅ NEW: Track loading state

  constructor(public activeModal: NgbActiveModal) {
    console.log('Remark List Data:', this.remarkListData());
  }

  async onGridSelection(event: any) {
    this.selectedRows.set(event);
  }
  async onSubmit() {
    const callback = this.onSaveCallback();

    // If no callback provided, just close normally
    if (!callback) {
      this.activeModal.close({
        selectedRemark: this.selectedRemark,
        rowData: this.rowDataSignal(),
        title: this.title,
        selectedRows: this.selectedRows(),
      });
      return;
    }

    try {
      this.isSubmitting.set(true);

      // Call the API callback with data from child
      const response = await callback({
        selectedRemark: this.selectedRemark,
        rowData: this.rowDataSignal(),
        title: this.title,
        selectedRows: this.selectedRows(),
      });

      // Only close modal if API call succeeds
      this.activeModal.close(response);
    } catch (error) {
      // API call failed, keep modal open
      console.error('API call failed:', error);
      // Toast error is handled in parent component
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
export const VALIDATION_RULES = {
  WindDirection: { min: 0, max: 360 },
  Rain: { min: 0, max: 250 },
  CRain: { min: 0, max: 250 },
  Temp: { min: -15, max: 60 },
  MinTemp: { min: -15, max: 60 },
  MaxTemp: { min: -15, max: 60 },
  Moisture: { min: 5, max: 100 },
  MinMoisture: { min: 5, max: 100 },
  MaxMoisture: { min: 5, max: 100 },
  BatteryVoltage: { min: 1, max: 4.2 },
  PanelVoltage: { min: 0, max: 24 },
  WindSpeed: { min: 0, max: 35 },
  SWS: { min: 0, max: 135 },
  Gust: { min: 0, max: 135 },
  MWDG: { min: 0, max: 360 },
  SWD: { min: 0, max: 360 },
  MWTG: { valueType: 'datetime' },
};
/**
 * Configuration for fetching data and opening a modal
 * Centralizes the pattern used by onBackupCountCellClick, onTBCellClick, onDataCountCellClick
 */
export interface DataFetchModalConfig {
  title: string;
  apiEndpoint: string;
  payload: any;
  gridConfigSignal: any; // WritableSignal<GridConfig>
  rowDataSignal: any; // WritableSignal<any[]>
  responseDataKey: string; // e.g., 'backupList', 'pointDataList'
  gridConfigFn: (stationId: string) => any;
  showRemarksList: boolean;
  showBtn: boolean;
  emptyCheckKey?: string; // optional field to check if empty
  emptyMessage?: string; // custom empty message
  autoSizeColumns?: boolean; // for ARG station type
  additionalContext?: Record<string, any>; // additional context data
}

/**
 * Common utility to fetch data from API and open modal
 * Eliminates duplication across: onBackupCountCellClick, onTBCellClick, onDataCountCellClick
 *
 * @param config DataFetchModalConfig with all parameters
 * @param masterService MasterService instance
 * @param loaderService LoaderService instance
 * @param toast ToastrService instance
 * @param openGridModalFn Function that opens the modal (passed from component)
 */
export async function fetchDataAndOpenModal(
  config: DataFetchModalConfig,
  masterService: MasterService,
  loaderService: any, // LoaderService
  toast: ToastrService,
  openGridModalFn: (options: any) => Promise<void>,
): Promise<void> {
  try {
    // Check if data is empty (optional)
    if (config.emptyCheckKey && parseInt(config.emptyCheckKey) === 0) {
      toast.info(
        config.emptyMessage || 'No data available for the selected entry.',
        'Information',
      );
      return;
    }

    loaderService.show();

    // API call to fetch data
    const res: any = await firstValueFrom(
      masterService.apiPost(config.apiEndpoint, config.payload),
    );

    // Get the grid config with station-specific columns
    const gridConfig = config.gridConfigFn(config.payload.station_type);

    // Build the updated grid config
    const gridConfigUpdate: GridConfig = {
      ...gridConfig,
      context: {
        componentParent: config.additionalContext?.['componentParent'],
        ...config.additionalContext,
      },
    };

    // Apply auto-size columns if specified (for ARG vs AWS)
    if (config.autoSizeColumns !== undefined) {
      gridConfigUpdate.autoSizeColumns = config.autoSizeColumns;
      gridConfigUpdate.fitColumnsOnGridReady = !config.autoSizeColumns;
    }

    // Update grid config and row data signals
    config.gridConfigSignal.update(() => gridConfigUpdate as GridConfig);
    config.rowDataSignal.set(res?.[config.responseDataKey] || []);

    // Open modal using the provided function
    await openGridModalFn({
      title: config.title,
      config: config.gridConfigSignal(),
      rowDataSignal: config.rowDataSignal,
      showRemarksList: config.showRemarksList,
      showBtn: config.showBtn,
    });
  } catch (error: any) {
    console.log('Error fetching data for modal:', error);
    if (error == 'close') return;
    toast.error(
      error?.error?.message || 'Failed to fetch data. Please try again.',
      'Error',
    );
  } finally {
    loaderService.hide();
  }
}
export function toggleAccordion(accordionWrapper: any): void {
  // let accWr = document.querySelector(accordionWrapper);
  if (accordionWrapper) {
    accordionWrapper.toggleCollapse();
  }
}
export function generateSyncPayload(sync: any) {
  return {
    sync: sync,
  };
}
