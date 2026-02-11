import { Component, inject, OnInit, signal } from '@angular/core';
import {
  AdvancedGridComponent,
  GridConfig,
} from '../../../../../shared/components/ag-grid/ag-grid/ag-grid.component';
import { getGridConfig, getModalGridConfig } from './state-service/config';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import {
  GridModalConfig,
  GridModalService,
} from '../../../../../shared/services/grid-modal.service';
import { LoaderService } from '../../../../../shared/services/loader.service';
import { firstValueFrom } from 'rxjs';
import { MasterService } from '../../../../../shared/services/master.service';
import { ApiConstant } from '../../../../../shared/ApiConstant';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { handleResponseToast } from '../../../../../shared/utils/shared-utility';
ModuleRegistry.registerModules([AllCommunityModule]);
@Component({
  selector: 'app-model-list',
  standalone: true,
  imports: [AdvancedGridComponent],
  templateUrl: './model-list.component.html',
  styleUrl: './model-list.component.scss',
})
export class ModelListComponent implements OnInit {
  private gridModalService = inject(GridModalService);
  private loader = inject(LoaderService);
  private masterService = inject(MasterService);
  private toast = inject(ToastrService);
  private router = inject(Router);
  dummyData: any[] = [
    {
      id: '65311de4a092235b33386343',
      modal_name: 'Jassid',
      type: 'Disease',
      sub_type: 'Jassids Disease',
      ai_model: 'Faster RCNN',
      threshold: null,
      status: 3,
      create_date: '2023-10-19 17:45:32',
      training_start_date: '2023-10-19 18:18:35',
      training_complete_date: '2023-10-19 19:00:02',
      selected_model_id: 'undefined',
      selected_model_name: 'Faster RCNN',
    },
    {
      id: '65311de4a092235b33386344',
      modal_name: 'Jassid D1',
      type: 'Disease',
      sub_type: 'Jassids Disease',
      ai_model: 'Faster RCNN',
      threshold: null,
      status: 3,
      create_date: '2023-10-31 16:52:21',
      training_start_date: '2023-11-01 15:54:02',
      training_complete_date: '2023-11-01 16:30:03',
      selected_model_id: 'undefined',
      selected_model_name: 'Faster RCNN',
    },
    {
      id: '65311de4a092235b33386345',
      modal_name: 'Whitefly_p',
      type: 'Pest',
      sub_type: 'Whitefly',
      ai_model: 'Faster RCNN',
      threshold: 0.5,
      status: 3,
      create_date: '2023-11-25 11:37:10',
      training_start_date: '2023-11-25 15:00:59',
      training_complete_date: '2023-11-25 15:30:02',
      selected_model_id: 'undefined',
      selected_model_name: 'Faster RCNN',
    },
    {
      id: '65311de4a092235b33386346',
      modal_name: 'Pink Bollworm_P',
      type: 'Pest',
      sub_type: 'Pink Bollworm',
      ai_model: 'Faster RCNN',
      threshold: 0.55,
      status: 3,
      create_date: '2024-01-04 13:08:35',
      training_start_date: '2024-01-05 18:51:40',
      training_complete_date: '2024-01-05 19:30:03',
      selected_model_id: 'undefined',
      selected_model_name: 'Faster RCNN',
    },
    {
      id: '65311de4a092235b33386347',
      modal_name: 'whitefly-275-01022023',
      type: 'Pest',
      sub_type: 'Whitefly',
      ai_model: 'Faster RCNN',
      threshold: 0.48,
      status: 3,
      create_date: '2023-02-01 12:05:25',
      training_start_date: '2023-02-06 19:38:00',
      training_complete_date: '2023-02-06 20:03:00',
      selected_model_id: 'undefined',
      selected_model_name: 'Faster RCNN',
    },
    {
      id: '65311de4a092235b33386348',
      modal_name: 'Nematode',
      type: 'Disease',
      sub_type: 'Nematode',
      ai_model: 'Faster RCNN',
      threshold: 0.6,
      status: 3,
      create_date: '2024-03-29 11:45:51',
      training_start_date: '2024-03-29 16:10:06',
      training_complete_date: '2024-03-29 17:00:02',
      selected_model_id: 'undefined',
      selected_model_name: 'Faster RCNN',
    },
    {
      id: '65311de4a092235b33386349',
      modal_name: 'Root Rot_model',
      type: 'Disease',
      sub_type: 'Root rot',
      ai_model: 'Faster RCNN',
      threshold: 0.52,
      status: 3,
      create_date: '2023-10-11 15:03:29',
      training_start_date: '2023-10-13 13:47:22',
      training_complete_date: '2023-10-13 14:13:30',
      selected_model_id: 'undefined',
      selected_model_name: 'Faster RCNN',
    },
  ];
  state = signal<any>({
    modelImageList: [],
  });
  ngOnInit(): void {
    this.setUpGrid();
    this.loadInitialData();
  }
  gridConfig = signal<GridConfig>({
    columns: [],
    theme: 'alpine',
    autoHeight: true,
    enableColumnResizing: true,
    context: { componentParent: this },
  });
  modalGridConfig = signal<GridConfig>({
    columns: [],
    theme: 'alpine',
    autoHeight: true,
    enableColumnResizing: true,
    context: { componentParent: this },
  });
  async setUpGrid() {
    const config = getGridConfig();
    this.gridConfig.set({
      ...config,
      context: { componentParent: this },
    } as GridConfig);
    const modalConfig = getModalGridConfig();
    this.modalGridConfig.set({
      ...modalConfig,
      context: { componentParent: this },
    } as GridConfig);
  }
  private async loadInitialData() {
    this.loader.show();
    try {
      const payload = { sync: ApiConstant.MODEL_LIST };
      const res: any = await firstValueFrom(
        this.masterService.apiPostAIMgmt(payload),
      );
      this.state.update((state) => {
        return {
          ...state,
          modelImageList: res?.modelList || [],
        };
      });
      this.gridConfig.update((state) => {
        return {
          ...state,
          rowData: this.state().modelImageList,
        };
      });
      handleResponseToast(
        res,
        this.toast,
        'An error occurred while fetching data',
      );
    } catch (error: any) {
    } finally {
      this.loader.hide();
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
  modelData = signal<any[]>([]);
  async viewDetail(params: any) {
    const data = params.data;
    const payload = {
      sync: ApiConstant.MODEL_DETAIL,
      model_id: data.id,
    };
    console.log('Viewing details for:', payload);
    this.loader.show();
    try {
      const res: any = await firstValueFrom(
        this.masterService.apiPostAIMgmt(payload),
      );

      this.modelData.set(res?.image_list || []);
      this.openGridModal({
        title: `Request Detail`,
        config: this.modalGridConfig(),
        rowDataSignal: this.modelData,
        showRemarksList: false,
        showBtn: false,
        isBtnDisabled: !params?.data?.isChecked,
      });
      console.log('Config', this.modalGridConfig());
    } catch (error: any) {
      this.modelData.set([]);
      this.toast.error(
        error?.error?.message ||
          'Failed to load model details. Please try again.',
      );
    } finally {
      this.loader.hide();
    }
  }
  public viewBBox(params: any): void {
    if (params?.data?.id) {
      this.router.navigate([]).then(() => {
        window.open('/backoffice/bboxdetail/' + params.data.id, '_blank');
      });
    }
  }
}
