import { validateState } from '../../data-validation-checker/state-service/store';

export const initialState: validateState = {
  isLoading: false,
  projectList: null,
  recoveryActions: null,
  raiseRemarks: null,
  error: null,
  reportData: [],
};
