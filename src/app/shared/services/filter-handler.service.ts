// d:\AWS-Angular18\src\app\shared\services\filter-handler.service.ts

import { Injectable, signal, WritableSignal } from '@angular/core';
import { MasterService } from './master.service';
import { LoaderService } from './loader.service';
import { ToastrService } from 'ngx-toastr';
import {
  getBlockOptions,
  getLocationOptions,
  getDistrictOptionsFromLevel2List,
  updateFilterField,
  fetchStationAndDataStatus,
  mapObjToOptions,
} from '../utils/shared-utility';
import { firstValueFrom, forkJoin } from 'rxjs';
import { environment } from '../../../environments/environment';
import { StorageService } from './storage.service';

export interface FilterState {
  level1List?: any;
  level2List?: any;
  projectOptions?: any[];
  stationOptions?: any[];
  dataStatusOptions?: any[];
  districtOptions?: any[];
  blockOptions?: any[];
  locationOptions?: any[];
  [key: string]: any;
}

export interface GridContextUpdate {
  stationType?: string;
  [key: string]: any;
}
export interface InitialDataLoadConfig {
  userId: string | any;
  role: string;
  apiUrl?: string;
}

export interface InitialDataResponse {
  projectRes: any;
  recoveryRes: any;
  remarkRes: any;
  projectOptions: any[];
  level1List: any;
  level2List: any;
}
@Injectable({
  providedIn: 'root',
})
export class FilterHandlerService {
  constructor(
    private masterService: MasterService,
    private loaderService: LoaderService,
    private toast: ToastrService,
  ) {}

  /**
   * Handle project change - resets dependent fields and fetches station/data status
   */
  async handleProjectChange(
    value: any,
    dynamicForm: any,
    state: WritableSignal<FilterState>,
    filterFields: WritableSignal<any[]>,
    role: string,
    storageService: StorageService,
    onStateUpdated?: (selectedValue: any) => Promise<void>,
  ): Promise<void> {
    try {
      const projectId = value?.id ?? value?.value ?? value;

      const stateCtrl = dynamicForm?.form?.get('state');
      const level1ListForProject: any = state().level1List?.[projectId];
      const firstStateKey = level1ListForProject
        ? Object.keys(level1ListForProject)[0]
        : null;

      const selectedValue = firstStateKey
        ? { id: firstStateKey, name: level1ListForProject?.[firstStateKey] }
        : null;

      stateCtrl?.setValue(selectedValue, { emitEvent: false });

      if (onStateUpdated) {
        await onStateUpdated(selectedValue);
      }

      state.update((s) => ({
        ...s,
        stationOptions: [],
        dataStatusOptions: [],
        selectedProject: projectId,
        districtOptions: [],
        blockOptions: [],
        locationOptions: [],
      }));

      await fetchStationAndDataStatus(
        projectId,
        state().level1List ?? {},
        this.masterService,
        storageService,
        role,
        filterFields,
        (options) => {
          state.update((s) => ({
            ...s,
            stationOptions: options.stationOptions,
            dataStatusOptions: options?.dataStatusOptions,
          }));
        },
      );
    } catch (error: any) {
      this.toast.error('Failed to handle project change', 'Error');
    }
  }

  /**
   * Handle state change - resets block/location and fetches district options
   */
  async handleStateChange(
    value: any,
    dynamicForm: any,
    state: WritableSignal<FilterState>,
    filterFields: WritableSignal<any[]>,
  ): Promise<void> {
    try {
      debugger;
      const stateId = value?.id ?? value?.value ?? value;

      const districtCtrl = dynamicForm?.form?.get('district');
      const blockCtrl = dynamicForm?.form?.get('block');
      const locationCtrl = dynamicForm?.form?.get('location');

      districtCtrl?.setValue([], { emitEvent: false });
      blockCtrl?.setValue([], { emitEvent: false });
      locationCtrl?.setValue([], { emitEvent: false });

      const projectId = dynamicForm?.form?.get('project')?.value?.id;
      const districtOptions = getDistrictOptionsFromLevel2List(
        state().level2List ?? {},
        projectId,
        stateId,
      );

      updateFilterField(filterFields, 'district', districtOptions);

      const locationOptions = await getLocationOptions(
        dynamicForm,
        this.masterService,
      );

      updateFilterField(filterFields, 'location', locationOptions);

      state.update((s) => ({
        ...s,
        districtOptions,
        locationOptions,
        selectedState: stateId,
      }));
    } catch (error: any) {
      this.toast.error('Failed to handle state change', 'Error');
    }
  }

  /**
   * Handle district change - fetches block and location options in parallel
   */
  async handleDistrictChange(
    value: any,
    dynamicForm: any,
    state: WritableSignal<FilterState>,
    filterFields: WritableSignal<any[]>,
  ): Promise<void> {
    try {
      const districtId = value?.id ?? value?.value ?? value;

      const blockCtrl = dynamicForm?.form?.get('block');
      const locationCtrl = dynamicForm?.form?.get('location');

      blockCtrl?.setValue([], { emitEvent: false });
      locationCtrl?.setValue([], { emitEvent: false });

      this.loaderService.show();

      const [blockOptions, locationOptions] = await Promise.all([
        getBlockOptions(dynamicForm, this.masterService, state),
        getLocationOptions(dynamicForm, this.masterService),
      ]);

      this.loaderService.hide();

      updateFilterField(filterFields, 'block', blockOptions);
      updateFilterField(filterFields, 'location', locationOptions);

      state.update((s) => ({
        ...s,
        blockOptions,
        locationOptions,
        selectedDistrict: districtId,
      }));
    } catch (error: any) {
      this.loaderService.hide();
      this.toast.error('Failed to handle district change', 'Error');
    }
  }

  /**
   * Handle block change - fetches location options
   */
  async handleBlockChange(
    value: any,
    dynamicForm: any,
    state: WritableSignal<FilterState>,
    filterFields: WritableSignal<any[]>,
  ): Promise<void> {
    try {
      const blockId = value?.id ?? value?.value ?? value;

      const locationCtrl = dynamicForm?.form?.get('location');
      locationCtrl?.setValue([], { emitEvent: false });

      this.loaderService.show();

      const [locationOptions] = await Promise.all([
        getLocationOptions(dynamicForm, this.masterService),
      ]);

      updateFilterField(filterFields, 'location', locationOptions);
      this.loaderService.hide();

      state.update((s) => ({
        ...s,
        locationOptions,
        selectedBlock: blockId,
      }));
    } catch (error: any) {
      this.loaderService.hide();
      this.toast.error('Failed to handle block change', 'Error');
    }
  }

  /**
   * Handle station change - updates grid contexts with new station type
   */
  handleStationChange(
    value: any,
    gridConfigs: WritableSignal<any>[],
    onContextUpdate?: (stationType: string) => void,
  ): void {
    try {
      const stationType = value?.id ?? value?.value ?? value;

      // Update all provided grid configs
      gridConfigs.forEach((config) => {
        config.update((currentConfig: any) => ({
          ...currentConfig,
          context: { ...currentConfig.context, stationType },
        }));
      });

      if (onContextUpdate) {
        onContextUpdate(stationType);
      }
    } catch (error: any) {
      this.toast.error('Failed to handle station change', 'Error');
    }
  }

  /**
   * Create dispatcher for filter change events
   */
  createDispatcher(handlers: {
    handleProjectChange?: (val: any) => Promise<void>;
    handleStateChange?: (val: any) => Promise<void>;
    handleDistrictChange?: (val: any) => Promise<void>;
    handleBlockChange?: (val: any) => Promise<void>;
    handleStationChange?: (val: any) => Promise<void>;
  }) {
    return {
      project: handlers.handleProjectChange,
      state: handlers.handleStateChange,
      district: handlers.handleDistrictChange,
      block: handlers.handleBlockChange,
      station: handlers.handleStationChange,
    };
  }
  async loadInitialFilterData(
    config: InitialDataLoadConfig,
  ): Promise<InitialDataResponse> {
    const payload = {
      user_id: config.userId,
    };
    config.apiUrl = config.apiUrl || environment.awsApiUrl;
    try {
      const [projectRes, recoveryRes, remarkRes] = await firstValueFrom(
        forkJoin([
          this.masterService.post(
            `${config.apiUrl}/getProjectListAndLevels`,
            payload,
          ),
          this.masterService.post(
            `${config.apiUrl}/getRecoveryActionMaster`,
            payload,
          ),
          this.masterService.post(
            `${config.apiUrl}/getRaiseTicketRemark`,
            payload,
          ),
        ]),
      );
      const pr: any = projectRes as any;
      const projectOptions = mapObjToOptions(
        pr?.projectList ?? pr?.data?.projectList ?? null,
      );
      const level1List = pr?.level1List ?? pr?.data?.level1List ?? null;
      const level2List = pr?.level2List ?? pr?.data?.level2List ?? null;

      return {
        projectRes,
        recoveryRes,
        remarkRes,
        projectOptions,
        level1List,
        level2List,
      };
    } catch (error: any) {
      this.toast.error(
        error?.error?.message || 'Failed to load initial data',
        'Error',
      );
      throw error;
    }
  }
  updateStateWithInitialData(
    state: WritableSignal<FilterState>,
    filterFields: WritableSignal<any[]>,
    data: InitialDataResponse,
  ): void {
    // Update filter field options
    updateFilterField(filterFields, 'project', data.projectOptions);

    // Update component state
    state.update((s) => ({
      ...s,
      isLoading: false,
      projectList: data.projectRes,
      projectOptions: data.projectOptions,
      level1List: data.level1List,
      level2List: data.level2List,
      recoveryActions: data.recoveryRes,
      raiseRemarks: data.remarkRes || [],
      error: null,
    }));
  }
  /**
   * Handle project change for Location Mappings - simplified version without role/storage requirements
   * Resets dependent fields and updates state with new project selection
   */
  async handleProjectChangeForLocationMappings(
    value: any,
    dynamicForm: any,
    state: WritableSignal<FilterState>,
    filterFields: WritableSignal<any[]>,
    onStateUpdated?: (selectedState: any) => Promise<void>,
  ): Promise<void> {
    try {
      const projectId = value?.id ?? value?.value ?? value;
      const level1List = state().level1List ?? {};
      const stateListForProject = level1List[projectId] || {};

      // Get first state from the list
      const firstStateKey = Object.keys(stateListForProject)[0];
      const selectedState = firstStateKey
        ? { id: firstStateKey, name: stateListForProject[firstStateKey] }
        : null;

      // Update state control with first state
      const stateCtrl = dynamicForm?.form?.get('state');
      if (selectedState) {
        stateCtrl?.setValue(selectedState, { emitEvent: false });
      }

      // Update component state
      state.update((s) => ({
        ...s,
        selectedProject: projectId,
        districtOptions: [],
        blockOptions: [],
        locationOptions: [],
      }));

      // Update filter field options
      updateFilterField(
        filterFields,
        'state',
        mapObjToOptions(stateListForProject),
      );
      updateFilterField(filterFields, 'district', []);
      updateFilterField(filterFields, 'block', []);
      updateFilterField(filterFields, 'location', []);

      // Call callback if provided (e.g., handleStateChange)
      if (onStateUpdated && selectedState) {
        await onStateUpdated(selectedState);
      }
    } catch (error: any) {
      this.toast.error('Failed to handle project change', 'Error');
    }
  }
}
