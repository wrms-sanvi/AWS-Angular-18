import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { FilterFormComponent } from '../../../../shared/components/filter-form/filter-form.component';
import { CollapseWrapperComponent } from '../../../../shared/components/collapse-wrapper/collapse-wrapper.component';
import { filterFields, getGridConfig } from './state-service/config';
import {
  mapObjToOptions,
  updateFilterField,
  userId,
} from '../../../../shared/utils/shared-utility';
import { firstValueFrom, forkJoin } from 'rxjs';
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
  selector: 'app-upload-dummy-winds-data',
  standalone: true,
  imports: [
    FilterFormComponent,
    CollapseWrapperComponent,
    AdvancedGridComponent,
  ],
  templateUrl: './upload-dummy-winds-data.component.html',
  styleUrl: './upload-dummy-winds-data.component.scss',
})
export class UploadDummyWindsDataComponent implements OnInit {
  public masterService = inject(MasterService);
  public loaderService = inject(LoaderService);
  public toast = inject(ToastrService);
  @ViewChild('accordionCollapseWrapper')
  accordionWrapper!: CollapseWrapperComponent;
  @ViewChild('dynamicForm') dynamicForm!: FilterFormComponent;
  submit_button = signal<string>('Upload Data');
  state = signal<any>({
    requestData: [],
  });
  gridConfig = signal<GridConfig>({
    columns: [],
    theme: 'alpine',
    autoHeight: true,
    enableColumnResizing: true,
    context: { componentParent: this },
  });
  filterFields = signal(filterFields);
  ngOnInit(): void {
    this.setupGrid();
    this.loadInitialData();
  }
  async onFormSubmit(event: any) {
    const formData = new FormData();
    formData.append('user_id', userId);
    formData.append('project_id', event.project?.id);
    formData.append('data_type', event?.data_frequency?.id);
    formData.append('server_type', event?.server_type?.id);
    formData.append('files', event?.file);
    this.loaderService.show();
    this.submit_button.set('Uploading...');
    try {
      const res: any = await firstValueFrom(
        this.masterService.apiPost(
          ApiConstant.DUMMY_WINDS_FILE_UPLOAD,
          formData
        )
      );
      if (res && res.status === 'success') {
        this.toast.success('Dummy winds data uploaded successfully');
        this.loadInitialData();
        this.dynamicForm.resetForm();
      }
    } catch (error: any) {
      this.toast.error(
        error?.error?.message || 'Error uploading dummy winds data'
      );
    }
    this.submit_button.set('Upload Data');
    this.loaderService.hide();
  }
  // Grid setup
  setupGrid() {
    const config = getGridConfig();
    this.gridConfig.set({
      ...config,
      context: { componentParent: this },
    } as GridConfig);
  }
  async loadInitialData() {
    try {
      this.loaderService.show();

      const payload1 = {
        user_id: userId,
        project_id: '67348e947b0f69816cf2b34b',
        data_type: 60,
        server_type: 1,
      };

      const payload2 = {
        user_id: userId,
      };

      // Call both APIs in parallel
      const { dummyWinds, projects } = (await firstValueFrom(
        forkJoin({
          dummyWinds: this.masterService.apiPost(
            ApiConstant.DUMMY_WINDS_UPLOAD_LIST,
            payload1
          ),
          projects: this.masterService.apiPost(
            ApiConstant.GET_PROJECT_LIST,
            payload2
          ),
        })
      )) as any;

      if (dummyWinds.data.length === 0) {
        this.toast.info('No dummy winds upload data found.');
      }
      if (dummyWinds && dummyWinds.status === 'success') {
        this.state.update((state) => {
          state.requestData = dummyWinds.data || [];
          return state;
        });
      }

      // Handle projects response
      const projectOptions = mapObjToOptions(
        projects?.projectList ?? projects?.data?.projectList ?? null
      );
      this.state.update((s) => ({
        ...s,
        level1List: projects?.level1List || {},
        level2List: projects?.level2List || {},
      }));
      updateFilterField(this.filterFields, 'project', projectOptions);
    } catch (error: any) {
      this.toast.error(error?.error?.message || 'Error fetching data');
    } finally {
      this.loaderService.hide();
    }
  }
}
