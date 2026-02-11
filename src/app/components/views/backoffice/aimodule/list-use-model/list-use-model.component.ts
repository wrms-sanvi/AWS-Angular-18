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
  selector: 'app-list-use-model',
  standalone: true,
  imports: [AdvancedGridComponent],
  templateUrl: './list-use-model.component.html',
  styleUrl: './list-use-model.component.scss',
})
export class ListUseModelComponent implements OnInit {
  private gridModalService = inject(GridModalService);
  private loader = inject(LoaderService);
  private masterService = inject(MasterService);
  private toast = inject(ToastrService);
  private router = inject(Router);

  state = signal<any>({
    useModelList: [],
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
      const payload = { sync: ApiConstant.USE_MODEL_LIST };
      const res: any = await firstValueFrom(
        this.masterService.apiPostAIMgmt(payload),
      );
      this.state.update((state) => {
        return {
          ...state,
          useModelList: res?.usemodelList || [],
        };
      });
      this.gridConfig.update((state) => {
        return {
          ...state,
          rowData: this.state().useModelList,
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
  requestId = signal<any>('');
  async viewDetail(params: any) {
    const data = params.data;
    this.requestId.set(data.id);
    const payload = {
      sync: ApiConstant.USE_MODEL_DETAIL,
      request_id: data.id,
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
      const url = this.router
        .createUrlTree(['/backoffice/bboxaidetail', params.data.id])
        .toString();
      sessionStorage.setItem('request_id', params.data.request_id); // For reloads
      window.open(url, '_blank');
    }
  }
}
