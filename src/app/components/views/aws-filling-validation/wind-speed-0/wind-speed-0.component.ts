import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import {
  FieldConfig,
  FilterFormComponent,
} from '../../../../shared/components/filter-form/filter-form.component';
import { CollapseWrapperComponent } from '../../../../shared/components/collapse-wrapper/collapse-wrapper.component';
import { filterFields, getGridConfig } from './state-service/config';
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
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import { FilterHandlerService } from '../../../../shared/services/filter-handler.service';
import { buildPayload } from '../inactive-location-list/state-service/utils';
import { StorageService } from '../../../../shared/services/storage.service';
ModuleRegistry.registerModules([AllCommunityModule]);
@Component({
  selector: 'app-wind-speed-0',
  standalone: true,
  imports: [
    FilterFormComponent,
    CollapseWrapperComponent,
    AdvancedGridComponent,
  ],
  templateUrl: './wind-speed-0.component.html',
  styleUrl: './wind-speed-0.component.scss',
})
export class WindSpeed0Component implements OnInit {
  public masterService = inject(MasterService);
  public loaderService = inject(LoaderService);
  public toast = inject(ToastrService);
  private filterHandler = inject(FilterHandlerService);
  private storageService = inject(StorageService);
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
    windData: [
      // {
      //   state: 'Kerala',
      //   district: 'Xxx1xx',
      //   block: 'Xxxxx',
      //   locationId: 'Xxxxx1',
      //   noDaysPending: 45,
      //   date: '15-01-2026',
      //   lastVisitDate: '20-12-2025',
      // },
      // {
      //   state: 'Kerala',
      //   district: 'Xxx2xx',
      //   block: 'Xxxxx',
      //   locationId: 'Xxxxx2',
      //   noDaysPending: 32,
      //   date: '10-01-2026',
      //   lastVisitDate: '18-12-2025',
      // },
      // {
      //   state: 'Kerala',
      //   district: 'Xxx3xx',
      //   block: 'Xxxxx',
      //   locationId: 'Xxxxx3',
      //   noDaysPending: 28,
      //   date: '05-01-2026',
      //   lastVisitDate: '25-12-2025',
      // },
      // {
      //   state: 'Kerala',
      //   district: 'Xxx4xx',
      //   block: 'Xxxxx',
      //   locationId: 'Xxxxx4',
      //   noDaysPending: 56,
      //   date: '22-01-2026',
      //   lastVisitDate: '10-12-2025',
      // },
    ],
    level1List: {},
    level2List: {},
    districtOptions: [],
    blockOptions: [],
    locationOptions: [],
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
  async onFormSubmit(event: any) {
    const payload = buildPayload(event);
    this.loaderService.show();
    try {
      const config = getGridConfig();
      this.gridConfig.set({
        ...config,
        context: { componentParent: this },
      } as GridConfig);
      const res: any = await firstValueFrom(
        this.masterService.apiPost(ApiConstant.WIND_SPEED_ZERO_REPORT, payload),
      );
      const windData = res?.visitList || [];
      this.state.update((s) => ({
        ...s,
        windData: windData,
      }));

      this.loaderService.hide();
    } catch (error: any) {
      this.toast.error(error?.error?.message || 'Error fetching data');
    }
  }
}
