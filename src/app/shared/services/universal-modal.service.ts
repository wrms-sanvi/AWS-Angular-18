// services/universal-modal.service.ts
import { Injectable, TemplateRef } from '@angular/core';
import {
  NgbModal,
  NgbModalRef,
  NgbModalOptions,
} from '@ng-bootstrap/ng-bootstrap';
import { Type } from '@angular/core';
import {
  FormModalComponent,
  FormModalConfig,
} from '../../shared/components/reusable-modal/shared/form-modal/form-modal.component';
// import { MapModalComponent, MapModalData } from '../components/google-map-viewer/map-modal';

export interface ModalData {
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  backdrop?: boolean | 'static';
  centered?: boolean;
  [key: string]: any; // Allow any additional data
}

@Injectable({
  providedIn: 'root',
})
export class UniversalModalService {
  constructor(private modalService: NgbModal) {}

  /**
   * Open any component as modal content
   * @param component - The component to display
   * @param data - Data to pass to the component
   * @param options - Modal configuration options
   * @returns Promise that resolves with result or rejects if dismissed
   */
  open<T, D extends ModalData = ModalData, R = any>(
    component: Type<T>,
    data?: D,
    options?: NgbModalOptions,
  ): Promise<R> {
    const modalRef = this.modalService.open(component, {
      backdrop: data?.backdrop !== false ? 'static' : false,
      centered: data?.centered !== false,
      size: data?.size || 'md',
      scrollable: false,
      ...options,
    });

    // Pass all data to the component instance
    if (data) {
      Object.assign(modalRef.componentInstance, data);
    }
    console.log('Opened modal with data:', data);
    return modalRef.result;
  }
  /**
   * Open component with signal-based inputs
   * Works with both @Input() and input() signal properties
   */
  openSignalBased<T, D extends ModalData = ModalData, R = any>(
    component: Type<T>,
    data?: D,
    options?: NgbModalOptions,
  ): Promise<R> {
    const modalRef = this.modalService.open(component, {
      backdrop: data?.backdrop !== false ? 'static' : false,
      centered: data?.centered !== false,
      size: data?.size || 'md',
      scrollable: false,
      ...options,
    });

    if (data) {
      // ✅ Use Angular's change detection to ensure proper initialization
      setTimeout(() => {
        const instance = modalRef.componentInstance as any;

        Object.entries(data).forEach(([key, value]) => {
          // Check if it's a signal (has .set method)
          if (
            instance[key] &&
            typeof instance[key] === 'function' &&
            instance[key].set
          ) {
            instance[key].set(value);
          } else {
            // Regular @Input() property
            instance[key] = value;
          }
        });
      }, 0);
    }

    console.log('Opened modal with data:', data);
    return modalRef.result;
  }

  /**
   * ADD THIS NEW METHOD
   * Opens an <ng-template> as modal content.
   * @param templateRef - The TemplateRef to display.
   * @param options - Standard NgbModalOptions.
   * @returns A promise that resolves when the modal is closed.
   */
  openTemplate<R = any>(
    templateRef: TemplateRef<any>,
    options?: NgbModalOptions,
  ): Promise<R> {
    // Note: Data is not passed here because the template uses the context
    // of the component where it is defined.
    return this.modalService.open(templateRef, {
      scrollable: true,
      ...options,
    }).result;
  }

  public openForm(config: FormModalConfig): Promise<any> {
    const options: NgbModalOptions = {
      centered: true,
      size: config.size || 'md',
      backdrop: 'static',
      keyboard: false,
    };

    const modalRef = this.modalService.open(FormModalComponent, options);

    // ✅ Set via signal for reactivity (post-instantiation safe)
    (modalRef.componentInstance as FormModalComponent).config.set(config);

    return modalRef.result;
  }

  // public openMapModal(config: MapModalData): Promise<any> {
  //   const options: NgbModalOptions = {
  //     centered: true,
  //     size: config.size || 'md',
  //     backdrop: 'static',
  //     keyboard: false,
  //   };

  //   const modalRef = this.modalService.open(MapModalComponent, options);

  //   // ✅ Set via signal for reactivity (post-instantiation safe)
  //   (modalRef.componentInstance as MapModalComponent).config.set(config);

  //   return modalRef.result;
  // }
}
