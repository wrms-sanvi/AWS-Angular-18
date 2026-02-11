import { ApiConstant } from '../../../../../../shared/ApiConstant';

export function buildPayload(formValues: any) {
  const payload: any = {
    pest_type: formValues.subtype?.id || [],
    from_date: formValues.from || '',
    to_date: formValues.to || '',
    level1_id: formValues.state?.id || '',
    level2_id: formValues.district.map((d: any) => d?.id) || '',
    date_type: formValues.dateType?.id || '',
    sync: ApiConstant.PEST_IMAGE_LIST,
  };
  return payload;
}
