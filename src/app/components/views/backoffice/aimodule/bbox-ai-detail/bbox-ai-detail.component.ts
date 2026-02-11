import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { MasterService } from '../../../../../shared/services/master.service';
import { ApiConstant } from '../../../../../shared/ApiConstant';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../../../../../shared/services/loader.service';
import { ImageAnnotatorComponent } from '../../../../../shared/components/image-annotator/image-annotator.component';

@Component({
  selector: 'app-bbox-ai-detail',
  standalone: true,
  imports: [CommonModule, ImageAnnotatorComponent],
  templateUrl: './bbox-ai-detail.component.html',
  styleUrl: './bbox-ai-detail.component.scss',
})
export class BboxAiDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private masterService = inject(MasterService);
  private toast = inject(ToastrService);
  private loader = inject(LoaderService);
  imageId = signal<any>(null);
  imageData = signal<any>(null);
  requestId = signal<any>('');
  ngOnInit(): void {
    const request_id = sessionStorage.getItem('request_id');
    if (request_id) {
      // Debug log
      this.requestId.set(request_id); // Clean up after retrieval
    }
    // Get route params (image_id)
    this.route.params.subscribe((params) => {
      this.imageId.set(params['id']);
      this.loadImageData();
    });
  }

  async loadImageData() {
    const payload = {
      sync: ApiConstant.BBoxAIDetail,
      image_id: this.imageId(),
      request_id: this.requestId(),
    };

    try {
      this.loader.show();
      const res: any = await firstValueFrom(
        this.masterService.apiPostAIMgmt(payload),
      );

      if (res?.status === 'success') {
        this.imageData.set(res.image_data);
      } else {
        this.toast.info('No data found for the given image ID');
      }
    } catch (error: any) {
      this.toast.error(error?.message || 'Failed to load image data');
    } finally {
      this.loader.hide();
    }
  }
}
