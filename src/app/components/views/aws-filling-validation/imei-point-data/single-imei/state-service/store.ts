import { Signal, WritableSignal } from '@angular/core';
import { updateFilterField } from '../../../../../../shared/utils/shared-utility';

export interface imeiState {
  imeiOptions?: any;
  providerOptions?: any;
  locationOptions?: any;
  rowData: any[];
  gridConfig?: any;
}
export const initialImeiState: imeiState = {
  imeiOptions: {},
  providerOptions: {},
  locationOptions: {},
  rowData: [],
  gridConfig: {},
};
export function updateStateWithInitialData(
  state: WritableSignal<imeiState>,
  filterFields: WritableSignal<any[]>,
  data: any
): void {
  const currentState = state();
  const newState: imeiState = {
    ...currentState,
    imeiOptions: data['imei'] || [],
    providerOptions: data['type'] || [],
    locationOptions: data['location'] || [],
  };
  state.update(() => newState);
  console.log('Updated IMEI State:', newState);
  // Update filter fields with the new options
  updateFilterField(
    filterFields,
    'registered_imei',
    newState.imeiOptions?.IMEIMasterList || []
  );
  updateFilterField(
    filterFields,
    'type',
    newState.providerOptions?.typeList || []
  );
  const locationList = Object.entries(
    newState.locationOptions?.locationList || {}
  ).map(([key, value]) => ({ id: key, name: value }));

  updateFilterField(filterFields, 'location', locationList);
  console.log('Updated Filter Fields:', filterFields());
}
