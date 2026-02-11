// ...existing code...

import { userId } from '../../../../../shared/utils/shared-utility';

export function buildPayload(event: any): any {
  const data: any = { project_id: event.project?.id, user_id: userId };

  if (event.state?.id) {
    data.level1_id = [parseInt(event.state.id)];
  }
  if (
    event.district &&
    Array.isArray(event.district) &&
    event.district.length > 0
  ) {
    data.level2_id = event.district.map((item: any) => parseInt(item.id));
  }
  if (event.block && Array.isArray(event.block) && event.block.length > 0) {
    data.level3_id = event.block.map((item: any) => parseInt(item.id));
  }
  if (
    event.location &&
    Array.isArray(event.location) &&
    event.location.length > 0
  ) {
    data.location_id = event.location.map((item: any) => String(item.id));
  }
  return data;
}
// ...existing code...
