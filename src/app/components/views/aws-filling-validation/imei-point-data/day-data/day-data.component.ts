import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { CollapseWrapperComponent } from '../../../../../shared/components/collapse-wrapper/collapse-wrapper.component';
import { FilterFormComponent } from '../../../../../shared/components/filter-form/filter-form.component';
import { filterFields } from './state-service/config';
import {
  imeiState,
  initialImeiState,
  updateStateWithInitialData,
} from './state-service/store';
import { firstValueFrom, forkJoin } from 'rxjs';
import { userId } from '../../../../../shared/utils/shared-utility';
import { ApiConstant } from '../../../../../shared/ApiConstant';
import { LoaderService } from '../../../../../shared/services/loader.service';
import { MasterService } from '../../../../../shared/services/master.service';
import { ToastrService } from 'ngx-toastr';
import { GridConfig } from '../../../../../shared/services/grid-modal.service';
import { getGridConfig } from './state-service/config';
import { AdvancedGridComponent } from '../../../../../shared/components/ag-grid/ag-grid/ag-grid.component';
@Component({
  selector: 'app-day-data',
  standalone: true,
  imports: [
    CollapseWrapperComponent,
    FilterFormComponent,
    AdvancedGridComponent,
  ],
  templateUrl: './day-data.component.html',
  styleUrl: './day-data.component.scss',
})
export class DayDataComponent implements OnInit {
  constructor() {}
  private loaderService = inject(LoaderService);
  private masterService = inject(MasterService);
  private toast = inject(ToastrService);
  @ViewChild('accordionCollapseWrapper')
  accordionWrapper!: CollapseWrapperComponent;
  ngOnInit(): void {
    this.loadInitialData();
  }
  filterFields = signal<any[]>(filterFields);
  submit_button = signal<string>('Get Report');
  state = signal<imeiState>(initialImeiState);
  gridConfig = signal<any>({});
  loadInitialData() {
    const payload = {
      user_id: userId,
    };
    this.loaderService.show();
    forkJoin([
      this.masterService.apiPost(ApiConstant.GET_IMEI_MASTER, payload),
      this.masterService.apiPost(ApiConstant.PROVIDER_TYPE, payload),
    ]).subscribe({
      next: ([imeiResponse, providerResponse]) => {
        // Handle responses
        const combinedData = {
          imei: imeiResponse,
          type: providerResponse,
        };
        // Update filter fields with the loaded data
        updateStateWithInitialData(this.state, this.filterFields, combinedData);
      },
      error: (error: any) => {
        // Handle error
        this.toast.error(error.error?.message || 'Failed to load initial data');
      },
      complete: () => {
        this.loaderService.hide();
      },
    });
  }
  async onFormSubmit(event: any) {
    const payload: any = {
      user_id: userId,
      date_from: event.from,
      date_to: event.to,
      type: event.type?.id,
    };
    if (event.registered_imei) {
      payload['registered_imei_no'] = event.registered_imei?.id;
    }
    if (event.unregistered_imei) {
      payload['unregistered_imei_no'] = event.unregistered_imei;
    }
    console.log('Payload for API:', payload);
    this.loaderService.show();
    try {
      const res: any = await firstValueFrom(
        this.masterService.apiPost(ApiConstant.DAY_DATA, payload)
      );
      if (res.dayData?.length === 0) {
        this.toast.info(res.message || 'No data found for the given criteria');
      }
      this.toggleAccordion();
      const config = getGridConfig();
      this.gridConfig.set({
        ...config,
        context: { componentParent: this },
      } as GridConfig);
      console.log('API Response:', res);
      this.state.update((state) => ({
        ...state,
        rowData: res.dayData || [],
      }));
      this.loaderService.hide();
    } catch (error: any) {
      this.loaderService.hide();
      this.toast.error(error.error?.message || 'Failed to fetch IMEI data');
    }
  }
  toggleAccordion(): void {
    this.accordionWrapper.toggleCollapse();
  }
}
