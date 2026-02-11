import { userId } from '../../../../../shared/utils/shared-utility';

export interface validateState {
  isLoading: boolean;
  projectList?: any;
  projectOptions?: { name: string; id: any }[];
  level1List?: Record<string, Record<string, any>>; // nested object for states per project
  level2List?: Record<string, Record<string, Record<string, any>>>; // nested object for district/station per project/state
  selectedProject?: string;
  stateOptions?: { name: string; id: any }[];
  districtOptions?: { name: string; id: any }[];
  locationOptions?: { name: string; id: any }[];
  stationOptions?: { name: string; id: any }[];
  dataStatusOptions?: { name: string; id: any }[];
  recoveryActions?: any;
  reportData?: any;
  raiseRemarks?: any;
  error?: any;
}
export const initialState: validateState = {
  isLoading: false,
  projectList: null,
  recoveryActions: null,
  raiseRemarks: null,
  error: null,
  reportData: [],
};
export function formatFormDataForAPI(
  formData: any,
  role: 'Checker' | 'Authorizer'
): any {
  console.log('Form Data in util', formData);
  const payload: any = {
    user_id: userId,
    role: role,
    project_id: formData.project?.id,
    from_date: formData.from,
    to_date: formData.to,
    station_type: formData.station?.id,
  };

  // Handle level1_id (state) - convert to array of integers
  if (formData.state?.id) {
    payload.level1_id = [parseInt(formData.state.id)];
  }

  // Handle data_type array - extract ids as integers
  if (formData.data && Array.isArray(formData.data)) {
    payload.data_type = formData.data.map((item: any) => parseInt(item.id));
  }

  // Handle level2_id (district) - extract ids as integers
  if (
    formData.district &&
    Array.isArray(formData.district) &&
    formData.district.length > 0
  ) {
    payload.level2_id = formData.district.map((item: any) => parseInt(item.id));
  }

  // Handle level3_id (block) - extract ids as integers
  if (
    formData.block &&
    Array.isArray(formData.block) &&
    formData.block.length > 0
  ) {
    payload.level3_id = formData.block.map((item: any) => parseInt(item.id));
  }

  // Handle location_id - keep as strings
  if (
    formData.location &&
    Array.isArray(formData.location) &&
    formData.location.length > 0
  ) {
    payload.location_id = formData.location.map((item: any) => String(item.id));
  }

  return payload;
}
