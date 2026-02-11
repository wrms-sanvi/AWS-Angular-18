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
} from './state-service/config';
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
ModuleRegistry.registerModules([AllCommunityModule]);
@Component({
  selector: 'app-location-mappings',
  standalone: true,
  imports: [
    FilterFormComponent,
    CollapseWrapperComponent,
    AdvancedGridComponent,
  ],
  templateUrl: './location-mappings.component.html',
  styleUrl: './location-mappings.component.scss',
})
export class LocationMappingsComponent implements OnInit {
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
  dummyData = [
    {
      projectName: 'Project A / User 1',
      level1Name: 'Maharashtra',
      level2Name: 'Mumbai',
      level3Name: 'Andheri',
      locationId: 'LOC001',
      locationName: 'Mumbai Central Office',
      siteId: 'SITE001',
      CDID: 'DEVICE001',
      type: 'Primary',
    },
    {
      projectName: 'Project B / User 2',
      level1Name: 'Gujarat',
      level2Name: 'Ahmedabad',
      level3Name: 'Thaltej',
      locationId: 'LOC002',
      locationName: 'Ahmedabad Tech Hub',
      siteId: 'SITE002',
      CDID: 'DEVICE002',
      type: 'Secondary',
    },
    {
      projectName: 'Project A / User 3',
      level1Name: 'Delhi',
      level2Name: 'New Delhi',
      level3Name: 'Connaught Place',
      locationId: 'LOC003',
      locationName: 'Delhi Headquarters',
      siteId: 'SITE003',
      CDID: 'DEVICE003',
      type: 'Primary',
    },
    {
      projectName: 'Project C / User 1',
      level1Name: 'Karnataka',
      level2Name: 'Bangalore',
      level3Name: 'Whitefield',
      locationId: 'LOC004',
      locationName: 'Bangalore IT Park',
      siteId: 'SITE004',
      CDID: 'DEVICE004',
      type: 'Tertiary',
    },
    {
      projectName: 'Project B / User 4',
      level1Name: 'Tamil Nadu',
      level2Name: 'Chennai',
      level3Name: 'OMR',
      locationId: 'LOC005',
      locationName: 'Chennai Office',
      siteId: 'SITE005',
      CDID: 'DEVICE005',
      type: 'Secondary',
    },
  ];
  state = signal<any>({
    locationMappingData: this.dummyData,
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
        this.masterService.apiPost(ApiConstant.LOCATION_MAPPINGS_LIST, payload),
      );
      const locationMappingData = res?.visitList || [];
      this.state.update((s) => ({
        ...s,
        locationMappingData: locationMappingData,
      }));

      this.loaderService.hide();
    } catch (error: any) {
      toggleAccordion(this.accordionWrapper);
      this.toast.error(error?.error?.message || 'Error fetching data');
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
}
