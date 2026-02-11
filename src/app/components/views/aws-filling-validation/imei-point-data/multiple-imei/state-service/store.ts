import { WritableSignal } from '@angular/core';
import { updateFilterField } from '../../../../../../shared/utils/shared-utility';
export interface imeiState {
  imeiOptions?: any;
  providerOptions?: any;
  rowData: any[];
}
export const initialImeiState: imeiState = {
  imeiOptions: {},
  providerOptions: {},
  rowData: [],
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
  console.log('Updated Filter Fields:', filterFields());
}
