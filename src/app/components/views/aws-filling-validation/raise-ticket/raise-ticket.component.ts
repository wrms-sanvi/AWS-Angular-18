import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import {
  FieldConfig,
  FilterFormComponent,
} from '../../../../shared/components/filter-form/filter-form.component';
import { CollapseWrapperComponent } from '../../../../shared/components/collapse-wrapper/collapse-wrapper.component';
import {
  ApiResponse,
  buildPayload,
  filterFields,
  formatKeyToTitle,
  LocationRemarkPair,
  RemarkItem,
  ReportData,
  TabConfig,
} from './state-service/utils';
import {
  getGridConfig,
  initialState,
  validateState,
} from './state-service/store';
import { MasterService } from '../../../../shared/services/master.service';
import { firstValueFrom, forkJoin } from 'rxjs';
import {
  mapObjToOptions,
  updateFilterField,
  userId,
} from '../../../../shared/utils/shared-utility';
import { ApiConstant } from '../../../../shared/ApiConstant';
import { LoaderService } from '../../../../shared/services/loader.service';
import {
  AdvancedGridComponent,
  GridConfig,
} from '../../../../shared/components/ag-grid/ag-grid/ag-grid.component';
import { ModuleRegistry, AllCommunityModule, ColDef } from 'ag-grid-community';
import { ToastrService } from 'ngx-toastr';
import { FilterHandlerService } from '../../../../shared/services/filter-handler.service';
import { CommonModule } from '@angular/common';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-raise-ticket',
  standalone: true,
  imports: [
    FilterFormComponent,
    CollapseWrapperComponent,
    AdvancedGridComponent,
    CommonModule,
  ],
  templateUrl: './raise-ticket.component.html',
  styleUrl: './raise-ticket.component.scss',
})
export class RaiseTicketComponent implements OnInit {
  private masterService = inject(MasterService);
  private loaderService = inject(LoaderService);
  private filterHandler = inject(FilterHandlerService);
  private toast = inject(ToastrService);

  // Signals
  submit_button = signal<string>('Filter');
  public state = signal<validateState>(initialState);
  gridConfig = signal<GridConfig>({
    columns: [],
    theme: 'alpine',
    autoHeight: true,
    enableColumnResizing: true,
    context: { componentParent: this },
  });
  tabList = signal<TabConfig[]>([]);
  rowData = signal<any[]>([]);
  columnDefs = signal<any[]>([]);
  dataTypeButtons = signal<string[]>(['Day Data', 'Point Data']);
  activeTabIndex = signal<number>(0);
  activeDataTypeIndex = signal<number>(0);
  isLoading = signal<boolean>(false);

  // ViewChildren
  @ViewChild('accordionCollapseWrapper')
  accordionWrapper!: CollapseWrapperComponent;
  @ViewChild('dynamicForm') dynamicForm!: FilterFormComponent;

  filterFields = signal<FieldConfig[]>(filterFields);

  // Data properties
  activeperil: string = '';
  activetype: string = 'Day Data';
  activeIndex: number = 0;
  activeIndex1: number = 0;
  completedaydata: Record<string, ReportData> = {};
  completePointData: Record<string, ReportData> = {};
  locationRemarkPairs: LocationRemarkPair[] = [];
  remarkList: RemarkItem[] = [];

  ngOnInit(): void {
    this.setupGrid();
    this.loadInitialData();
    // this.loadRemarksList();
  }
  async loadInitialData() {
    const payload = {
      user_id: userId,
    };
    try {
      const list: any = await firstValueFrom(
        this.masterService.apiPost(ApiConstant.GET_PROJECT_LIST, payload),
      );
      const sourceList: any = await firstValueFrom(
        this.masterService.apiPost(ApiConstant.GET_IMD_SOURCE_LIST, payload),
      );
      const projectOptions = mapObjToOptions(
        list?.projectList ?? list?.data?.projectList ?? null,
      );
      const stateOptions = mapObjToOptions(
        list?.level1List?.[Object.keys(list?.projectList || {})[0]] || {},
      );
      this.state.update((s) => ({
        ...s,
        level1List: list?.level1List || {},
        level2List: list?.level2List || {},
        projectList: list?.projectList || [],
        imdSourceList: sourceList?.data || [],
      }));
      updateFilterField(this.filterFields, 'project', projectOptions);
      updateFilterField(this.filterFields, 'state', stateOptions);
      updateFilterField(
        this.filterFields,
        'imd_source',
        sourceList?.data || [],
      );
    } catch (error: any) {
      this.toast.error(error?.error?.message || 'Error fetching initial data');
    }
  }
  async onFormSubmit(formData: any) {
    this.isLoading.set(true);
    try {
      this.loaderService.show();
      const payload = buildPayload(formData);
      const remarkPayload = { user_id: userId };

      const response: any = await firstValueFrom(
        forkJoin({
          dayDataRes: this.masterService.apiPost(
            ApiConstant.RAISE_TICKET_AWS_FILLING_VALIDATION,
            payload,
          ),
          remarkRes: this.masterService.apiPost(
            ApiConstant.GET_REMARKS_LIST,
            remarkPayload,
          ),
          pointDataRes: this.masterService.apiPost(
            ApiConstant.POINT_DATA,
            payload,
          ),
        }),
      );

      const { dayDataRes, remarkRes, pointDataRes } = response;

      // Populate tabList and data from response
      if (dayDataRes?.data || dayDataRes) {
        this.processReportData(
          (dayDataRes?.data || dayDataRes) as ApiResponse,
          'day',
        );
      }

      // Process point data
      if (pointDataRes?.data || pointDataRes) {
        await this.processPointData(
          (pointDataRes?.data || pointDataRes) as ApiResponse,
        );
      }

      // Process remarks list
      if (remarkRes?.data || remarkRes) {
        this.remarkList = (remarkRes?.remarkList || remarkRes) as RemarkItem[];
      }

      // If no tabs loaded from day data, try from point data
      if (
        this.tabList().length === 0 &&
        this.completePointData &&
        Object.keys(this.completePointData).length > 0
      ) {
        await this.loadTabsFromPointData();
      }
      console.log('Hidden loaderservice');

      // this.loaderService.hide();
    } catch (error: any) {
      this.toast.error(error?.error?.message || 'Failed to fetch report data');
      // this.loaderService.hide();
    }
  }
  private processReportData(
    data: ApiResponse,
    type: 'day' | 'point' = 'day',
  ): void {
    if (!data || typeof data !== 'object') {
      this.toast.info('No report data received');
      return;
    }

    const tabs: TabConfig[] = [];
    const keys = Object.keys(data);

    // Extract keys and create tab configs
    keys.forEach((key) => {
      const reportData = data?.[key];
      const title = formatKeyToTitle(key);

      tabs.push({
        title,
        key,
      });

      // Store the complete report data for the key
      // this.completedaydata[key] = reportData;
      if (type === 'day') {
        this.completedaydata[key] = reportData;
      } else {
        this.completePointData[key] = reportData;
      }
    });
    // Update tabList signal
    this.tabList.set(tabs);

    // Auto-select the first tab if available
    if (tabs.length > 0 && type === 'day') {
      this.activeTabIndex.set(0);
      this.activeDataTypeIndex.set(0);
      this.activeperil = tabs[0].key;
      this.activetype = 'Day Data';

      // Load data for the first tab
      this.filterdataperilwise(tabs[0].key, 0);
    }
  }
  private async processPointData(data: ApiResponse): Promise<void> {
    if (!data || typeof data !== 'object') {
      console.warn('No point data received');
      return;
    }

    const keys = Object.keys(data);

    keys.forEach((key) => {
      const reportData = data[key];

      if (
        reportData &&
        reportData.report1 &&
        Array.isArray(reportData.report1)
      ) {
        this.completePointData[key] = reportData;
      }
    });
    await Promise.resolve();
  }
  private async loadTabsFromPointData(): Promise<void> {
    const tabs: TabConfig[] = [];
    const keys = Object.keys(this.completePointData);

    keys.forEach((key) => {
      const title = formatKeyToTitle(key);
      tabs.push({
        title,
        key,
      });
    });

    if (tabs.length > 0) {
      this.tabList.set(tabs);
      this.activeTabIndex.set(0);
      this.activeDataTypeIndex.set(1); // Set to Point Data
      this.activeperil = tabs[0].key;
      this.activetype = 'Point Data';

      await this.filterdataperilwise(tabs[0].key, 0);
    }
    await Promise.resolve();
  }
  async filterdatatypewise(type: string): Promise<void> {
    if (type === 'point') {
      if (this.completePointData.hasOwnProperty(this.activeperil)) {
        this.activetype = 'Point Data';
        this.activeIndex1 = 1;
        const rep1 = this.completePointData[this.activeperil].report1;
        const rep2 = this.completePointData[this.activeperil].report2;
        const rep3 = this.completePointData[this.activeperil].report3;

        // this.rowData.set(rep1.concat(rep2, rep3));
        this.rowData.set(rep1);
        const column = Object.keys(
          this.completePointData[this.activeperil].report1[0],
        );
        this.buildColumnDefs(column, false);
        // this.configTable();

        this.configTableWithPinnedData(rep2, rep3, 'Point Data');
      } else {
        this.toast.info('Point data not available for this report type');
      }
    } else {
      this.activetype = 'Day Data';
      this.activeIndex1 = 0;
      if (this.completedaydata.hasOwnProperty(this.activeperil)) {
        const rep1 = this.completedaydata?.[this.activeperil]?.report1;
        const rep2 = this.completedaydata?.[this.activeperil]?.report2;
        const rep3 = this.completedaydata?.[this.activeperil]?.report3;

        this.rowData.set(rep1);
        // this.rowData.set(rep1);
        if (!this.completedaydata?.[this.activeperil]?.report1?.[0]) {
          this.toast.info('No day data available for this report type');
          this.rowData.set([]);
          return;
        }
        const column = Object.keys(
          this.completedaydata?.[this.activeperil]?.report1?.[0],
        );

        this.buildColumnDefs(column, true);
        this.configTableWithPinnedData(rep2, rep3, 'Day Data');
      }
    }
  }
  async filterdataperilwise(peril: string, index: number): Promise<void> {
    this.activeperil = peril;
    this.activeIndex = index;

    let rep1, rep2, rep3, column;
    if (this.activetype === 'Day Data') {
      if (!this.completedaydata.hasOwnProperty(peril)) {
        this.toast.info('No day data available for this report type');
        return;
      }
      rep1 = this.completedaydata?.[peril]?.report1;
      rep2 = this.completedaydata?.[peril]?.report2;
      rep3 = this.completedaydata?.[peril]?.report3;
      if (!this.completedaydata?.[peril]?.report1?.[0]) {
        this.toast.info('No day data available for this report type');
        return;
      }
      column = Object.keys(this.completedaydata?.[peril]?.report1?.[0]);
    } else {
      if (!this.completePointData.hasOwnProperty(peril)) {
        this.toast.info('No point data available for this report type');
        return;
      }
      rep1 = this.completePointData?.[peril]?.report1;
      rep2 = this.completePointData?.[peril]?.report2;
      rep3 = this.completePointData?.[peril]?.report3;
      if (!this.completePointData?.[peril]?.report1?.[0]) {
        this.toast.info('No point data available for this report type');
        return;
      }
      column = Object.keys(this.completePointData?.[peril]?.report1?.[0]);
    }

    this.rowData.set(rep1.concat(rep2, rep3));
    this.buildColumnDefs(column, this.activetype === 'Day Data');
    this.configTableWithPinnedData(rep2, rep3, this.activetype);
  }
  private configTableWithPinnedData(
    report2: any[],
    report3: any[],
    activeType: string,
  ): void {
    const remarksRow = {
      _isRemarksRow: true,
      date: 'Select Action & Raise Ticket',
      level1Id: 'remarks_row',
    };
    let pinnedBottomData: any[] = [];
    if (activeType === 'Day Data') {
      pinnedBottomData = [...(report2 || []), ...(report3 || []), remarksRow];
    } else {
      pinnedBottomData = [...(report2 || []), ...(report3 || [])];
    }
    this.gridConfig.update((config) => ({
      ...config,
      columns: this.columnDefs(),
      pinnedBottomRowData: pinnedBottomData,
      height: '400px',
      getRowStyle: (params) => {
        if (params.node.rowPinned) {
          return { fontWeight: 'bold', background: '#e9eef2' };
        }
        return { fontWeight: 'normal', background: 'white' };
      },
    }));
  }
  private buildColumnDefs(columns: string[], isDayData: boolean): void {
    const newColumnDefs: ColDef[] = [];

    for (let index = 0; index < columns.length; index++) {
      const element = columns[index];
      const columnDef: ColDef = {
        field: element,
        headerName: element,
        headerTooltip: element,
        sortable: true,
      };
      columnDef.cellRenderer = (params: any) => {
        // Handle remarks row

        if (
          params.data._isRemarksRow &&
          element !== 'date' &&
          element !== 'MaxValue' &&
          element !== 'MinValue' &&
          element !== 'Deviation'
        ) {
          return this.createRemarksButtonContainer(params);
        }
        // Handle normal rows
        if (params.value === null || params.value === undefined) {
          return `<span></span>`;
        }
        return `<span>${params.value !== null ? params.value : ''}</span>`;
      };
      newColumnDefs.push(columnDef);
    }

    this.columnDefs.set(newColumnDefs);
  }
  private createRemarksButtonContainer(params: any): HTMLDivElement {
    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.alignItems = 'center';
    container.style.gap = '4px';
    container.style.width = '140px';
    container.style.padding = '2px';

    const select = document.createElement('select');
    select.className = 'form-select shadow-none';
    select.title = 'Select Action';
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Select action';
    defaultOption.disabled = true;
    defaultOption.selected = !params.data.action;
    select.appendChild(defaultOption);

    this.remarkList.forEach((item) => {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = item.name;
      select.appendChild(option);
    });

    select.addEventListener('change', (event) => {
      const selectedValue = (event.target as HTMLSelectElement).value;
      const selectedRemark = this.remarkList.find(
        (a) => a.id === selectedValue,
      );

      if (!params.data.remarks) params.data.remarks = {};
      params.data.remarks[params.column.colId] = selectedRemark
        ? selectedRemark.name
        : '';
      const locationId =
        params.column.colId || params.data.level1Id || params.data.date || ' ';
      const ext_locationId = locationId.split('_')[1];
      this.updateLocationRemarkPair(
        ext_locationId,
        selectedRemark ? selectedRemark.id : '',
      );
    });
    const raiseTicketBtn = document.createElement('button');
    const i = document.createElement('i');
    i.className = 'fa-solid fa-ticket'; // Example icon class, adjust as needed
    // raiseTicketBtn.innerHTML = '✓'; // Or use an icon class
    raiseTicketBtn.className = 'btn btn-sm btn-primary';
    raiseTicketBtn.style.padding = '1px 8px';
    raiseTicketBtn.style.cursor = 'pointer';
    raiseTicketBtn.title = 'Raise Ticket';
    raiseTicketBtn.style.height = 'auto';
    raiseTicketBtn.style.padding = '0px 8px';
    raiseTicketBtn.addEventListener('click', () => {
      this.submitRaiseTicket(params.data, params.column.colId);
    });
    raiseTicketBtn.style.borderRadius = '50%';
    raiseTicketBtn.appendChild(i);
    container.appendChild(select);
    container.appendChild(raiseTicketBtn);
    // container.appendChild(dateInput);

    return container;
  }
  private updateLocationRemarkPair(locationId: string, remarkId: string): void {
    const existing = this.locationRemarkPairs.find(
      (p) => p.locationId === locationId,
    );

    if (existing) {
      existing.remarkId = remarkId;
    } else {
      this.locationRemarkPairs.push({
        locationId,
        remarkId,
      });
    }
  }
  private async submitRaiseTicket(data: any, colId?: string) {
    const locationCurr = this.locationRemarkPairs.find(
      (pair) => pair.locationId === colId?.split('_')[1],
    );
    const ticketPayload = {
      user_id: userId,
      remark: locationCurr ? locationCurr.remarkId : [],
      location_id: locationCurr ? locationCurr.locationId : [],
    };
    console.log('Raise Ticket Payload:', ticketPayload);
    try {
      const res: any = await firstValueFrom(
        this.masterService.apiPost(
          ApiConstant.SUBMIT_RAISE_TICKET,
          ticketPayload,
        ),
      );
      console.log('Response', res);
    } catch (error: any) {
      this.toast.error(
        error?.error?.message || 'Failed to submit raise ticket',
      );
    }
  }
  // Event Handlers
  selectReportType(key: string, index: number): void {
    this.activeTabIndex.set(index);
    this.filterdataperilwise(key, index);
  }
  selectDataType(type: string, index: number): void {
    this.activeDataTypeIndex.set(index);
    this.filterdatatypewise(type);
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
  private setupGrid(): void {
    const config = getGridConfig();
    this.gridConfig.set({
      ...config,
      context: { componentParent: this },
      rowData: this.state().reportData || [],
    } as GridConfig);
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
}
