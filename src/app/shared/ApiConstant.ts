export const ApiConstant = {
  LOGOUT: 'logout',
  Login: 'ai_login',

  // Common APIS
  STATION_TYPE_LIST_MAKER: 'maker/stationTypeList',
  DATA_TYPE_LIST_MAKER: 'maker/dataTypeList',
  LOCATION_LIST: 'getLocationList',
  BLOCK_LIST: 'getBlockList',
  GET_PROJECT_LIST: 'getProjectListAndLevels',

  // MAKER APIS VALIDATE DATA FILLING
  GET_AWS_FILLING_VALIDATION_REPORT: 'maker/dataFillingList',
  GET_AWS_FILLING_VALIDATION_POINT_DATA: 'manualPointDataList',
  BACKUP_LIST: 'getBackupList',
  GET_AWS_FILLING_VALIDATION_BACKUP_POINT_DATA: 'backupPointDataList',
  GET_AWS_FILLING_VALIDATION_REJECTED_DATA: 'maker/rejectedData',
  SAVE_POINT_DATA: 'maker/insertManualFilling',
  PROCEED_WITH_FILL_GAP_INSERT_BACKUP_FILLING: 'maker/insertBackupFilling',
  VALIDATE_BACKUP_FILLING_SAVE_FILL_GAP: 'maker/insertValidateBackupFillingg',

  // CHECKER APIS
  GET_DATA_FILLING_LIST: 'checker/dataFillingList',
  CHECKER_ACCEPT_DATA_ENDPOINT: 'checker/acceptData',
  CHECKER_REJECT_DATA_ENDPOINT: 'checker/rejectData',

  // AUTHORIZER APIS
  GET_DATA_FILLING_LIST_AUTHORIZER: 'authorizer/dataFillingList',
  AUTHORIZER_ACCEPT_DATA_ENDPOINT: 'authorizer/acceptData',
  AUTHORIZER_REJECT_DATA_ENDPOINT: 'authorizer/rejectData',

  // SITE MISMATCH REPORT
  GET_SITE_MISMATCH_REPORT: 'getSiteMismatchReport',

  // inactive location list
  GET_GAP_DETAILS: 'getGapDetails',
  GET_INACTIVE_LOCATION_REPORT: 'getInActiveLocationList',

  // Dummy Winds Data Upload
  DUMMY_WINDS_UPLOAD_LIST: 'getRequest',
  DUMMY_WINDS_FILE_UPLOAD: 'WeatherDataPush',

  // IMEI Point Data
  GET_IMEI_MASTER: 'imeiMaster',
  PROVIDER_TYPE: 'providerType',
  SINGLE_IMEI_DATA: 'imeiPointDataList',
  MULTIPLE_IMEI_DATA: 'multiImeiPointDataList',
  DAY_DATA: 'dayData',

  // Data validation raise ticket
  GET_IMD_SOURCE_LIST: 'getSourceList',
  RAISE_TICKET_AWS_FILLING_VALIDATION: 'dataValidationAndRaiseTicketList',
  POINT_DATA: 'pointDataValidationAndRaiseTicketList',
  GET_REMARKS_LIST: 'getRaiseTicketRemark',
  SUBMIT_RAISE_TICKET: 'submitRaiseTicket',

  // Recovery Confirmation
  RECOVERY_CONFIRMATION_DATA: 'getLoggerDataRecoveryVisit',
  GET_RECOVERY_ACTIONS: 'getRecoveryActionMaster',
  SAVE_LOGGER_DATA_RECOVERY_ACTION: 'saveLoggerDataRecoveryAction',

  GET_EXECUTIVE_LIST: 'aws/manage/getImeiSearchList',
  GET_VISIT_REPORT_FIELD_EXECUTIVE: 'aws/manage/getVisitReportByFieldExecutive',

  // wind speed 0 report
  WIND_SPEED_ZERO_REPORT: 'getWindSpeedZeroReport',

  // Location Mappings
  LOCATION_MAPPINGS_LIST: 'getLocationMappingsList',

  // Client Station Site ID
  GET_CLIENT_STATION_SITE_ID: 'getSiteID',
  ADD_CLIENT_SITE: 'addSiteID',
  ADD_CLIENT_SITE_FILE: 'addSiteIdCsv',

  // AI MODEL
  GET_AI_MODEL_TYPE: 'type_ai_master',
  GET_AI_MODEL_LEVEL1: 'level1',
  GET_AI_MODEL_LEVEL2: 'level2',
  USE_MODEL_MASTER: 'use_model_master',
  AI_MODEL_MASTER: 'ai_model_master',
  SUBTYPE_AI_MASTER: 'subtype_ai_master',
  PEST_IMAGE_LIST: 'pest_image_list',
  ADD_MODEL: 'add_model',

  // BBox Detail
  BBoxDetail: 'get_bbox_detail',

  // Model List
  MODEL_LIST: 'model_list',
  MODEL_DETAIL: 'get_model_detail',

  // Use Model List
  USE_MODEL_LIST: 'use_model_list',
  USE_MODEL_DETAIL: 'get_use_model_detail',

  // BBox AI Detail
  BBoxAIDetail: 'get_bbox_ai_detail',

  // Use Model Run
  ADD_USE_MODEL: 'add_use_model',
};
