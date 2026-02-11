import { Component, inject, OnInit, signal } from '@angular/core';
import { CollapseWrapperComponent } from '../../../../../shared/components/collapse-wrapper/collapse-wrapper.component';
import { FilterFormComponent } from '../../../../../shared/components/filter-form/filter-form.component';
import { filterFields, getGridConfig } from './state-service/config';
import { userId } from '../../../../../shared/utils/shared-utility';
import { firstValueFrom, forkJoin } from 'rxjs';
import { NgxSpinnerService } from 'ngx-spinner';
import { MasterService } from '../../../../../shared/services/master.service';
import { LoaderService } from '../../../../../shared/services/loader.service';
import { ToastrService } from 'ngx-toastr';
import { ApiConstant } from '../../../../../shared/ApiConstant';
import {
  imeiState,
  initialImeiState,
  updateStateWithInitialData,
} from './state-service/store';
import { GridConfig } from '../../../../../shared/services/grid-modal.service';
import { AdvancedGridComponent } from '../../../../../shared/components/ag-grid/ag-grid/ag-grid.component';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
ModuleRegistry.registerModules([AllCommunityModule]);
@Component({
  selector: 'app-single-imei',
  standalone: true,
  imports: [
    CollapseWrapperComponent,
    FilterFormComponent,
    AdvancedGridComponent,
  ],
  templateUrl: './single-imei.component.html',
  styleUrl: './single-imei.component.scss',
})
export class SingleImeiComponent implements OnInit {
  constructor() {}
  private loaderService = inject(LoaderService);
  private masterService = inject(MasterService);
  private toast = inject(ToastrService);
  state = signal<imeiState>(initialImeiState);
  ngOnInit(): void {
    this.loadInitialData();
  }
  filterFields = signal<any[]>(filterFields);
  // 863877070681512
  async onFormSubmit(event: any) {
    console.log('Form Submitted with values:', event);
    if (
      (!event.registered_imei ||
        event.registered_imei.length === 0 ||
        event.registered_imei === null ||
        event.unregistered_imei === undefined ||
        event.unregistered_imei === '') &&
      event.type?.id !== 3
    ) {
      this.toast.info(
        'Please select at least one Registered IMEI or enter Unregistered IMEI'
      );
      return;
    }
    const payload: any = {
      user_id: userId,
      date_from: event.from,
      date_to: event.to,
      type: event.type?.id,
    };
    if (event.type?.id === 3) {
      payload['location_mongo_id'] = event.location?.id;
    }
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
        this.masterService.apiPost(ApiConstant.SINGLE_IMEI_DATA, payload)
      );
      if (res.data?.length === 0) {
        this.toast.info(res.message || 'No data found for the given criteria');
      }
      const config = getGridConfig(event.type?.id);
      this.gridConfig.set({
        ...config,
        context: { componentParent: this },
      } as GridConfig);
      console.log('API Response:', res);
      this.state.update((state) => ({
        ...state,
        rowData: res.data || [],
      }));
      this.loaderService.hide();
    } catch (error: any) {
      this.loaderService.hide();
      this.toast.error(error.error?.message || 'Failed to fetch IMEI data');
    }
  }
  submit_button = signal<string>('Get Report');
  gridConfig = signal<any>({});
  setupGrid() {
    const config = getGridConfig();
    this.gridConfig.set({
      ...config,
      context: { componentParent: this },
    } as GridConfig);
  }
  loadInitialData() {
    const payload = {
      user_id: userId,
    };
    this.loaderService.show();
    forkJoin([
      this.masterService.apiPost(ApiConstant.GET_IMEI_MASTER, payload),
      this.masterService.apiPost(ApiConstant.PROVIDER_TYPE, payload),
      this.masterService.apiPost(ApiConstant.LOCATION_LIST, payload),
    ]).subscribe({
      next: ([imeiResponse, providerResponse, locationResponse]) => {
        // Handle responses
        const combinedData = {
          imei: imeiResponse,
          type: providerResponse,
          location: locationResponse,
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
  async onFilterChange(event: any) {
    if (event.controlName === 'type') {
      if (event.value) {
        const selectedTypes = event.value?.id;
        console.log(selectedTypes);

        this.filterFields.update((fields) =>
          fields.map((field) => {
            if (selectedTypes === 3) {
              // Type is 3: Show location, hide registered_imei and unregistered_imei
              if (field.name === 'location') {
                return {
                  ...field,
                  class: field.class?.replace('d-none', '').trim(),
                };
              } else if (
                field.name === 'registered_imei' ||
                field.name === 'unregistered_imei'
              ) {
                return {
                  ...field,
                  class: `${field.class} d-none`
                    .replace(/d-none\s+d-none/, 'd-none')
                    .trim(),
                };
              }
            } else {
              // Type is not 3: Show registered_imei and unregistered_imei, hide location
              if (
                field.name === 'registered_imei' ||
                field.name === 'unregistered_imei'
              ) {
                return {
                  ...field,
                  class: field.class?.replace('d-none', '').trim(),
                };
              } else if (field.name === 'location') {
                return {
                  ...field,
                  class: `${field.class} d-none`
                    .replace(/d-none\s+d-none/, 'd-none')
                    .trim(),
                };
              }
            }
            return field;
          })
        );
      }
    }
  }
}
