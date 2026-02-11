import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { FilterFormComponent } from '../../../../shared/components/filter-form/filter-form.component';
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
ModuleRegistry.registerModules([AllCommunityModule]);
@Component({
  selector: 'app-site-mismatch',
  standalone: true,
  imports: [
    FilterFormComponent,
    CollapseWrapperComponent,
    AdvancedGridComponent,
  ],
  templateUrl: './site-mismatch.component.html',
  styleUrl: './site-mismatch.component.scss',
})
export class SiteMismatchComponent implements OnInit {
  public masterService = inject(MasterService);
  public loaderService = inject(LoaderService);
  public toast = inject(ToastrService);
  @ViewChild('accordionCollapseWrapper')
  accordionWrapper!: CollapseWrapperComponent;
  ngOnInit(): void {
    // Initialization logic here
    this.loadInitialData();
  }
  filterFields = signal(filterFields);
  submit_button = signal<string>('Fetch Data');
  state = signal<any>({
    siteMismatchData: [],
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
        this.masterService.apiPost(ApiConstant.GET_PROJECT_LIST, payload)
      );
      const projectOptions = mapObjToOptions(
        list?.projectList ?? list?.data?.projectList ?? null
      );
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
    const projectId = this.dynamicForm.form.get('project')?.value?.id;
    const data = { project_id: projectId, user_id: userId };
    try {
      this.loaderService.show();
      const res: any = await firstValueFrom(
        this.masterService.apiPost(ApiConstant.GET_SITE_MISMATCH_REPORT, data)
      );
      if (!res?.SiteMismatchData?.length) {
        this.toast.info('No data found for the selected project');
        this.loaderService.hide();
        return;
      }
      this.accordionWrapper.toggleCollapse();
      this.state.update((s) => ({
        ...s,
        siteMismatchData: res?.SiteMismatchData || [],
        error: null,
      }));
      this.setupGrid();
    } catch (error: any) {
      this.toast.error(error?.error?.message || 'Error fetching data');
    } finally {
      this.loaderService.hide();
    }
  }
}
