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
  level1List: {},
  level2List: {},
  districtOptions: [],
  locationOptions: [],
  stationOptions: [],
  dataStatusOptions: [],
};
export function getGridConfig() {
  return {
    theme: 'alpine',
    autoHeight: true,
    Title: 'Inactive Location List Report',
    autoSizeColumns: true,
    columns: [],
  };
}
