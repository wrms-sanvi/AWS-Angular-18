// d:\AWS-Angular18\src\app\shared\services\grid-modal.service.ts

import { Injectable, signal, WritableSignal } from '@angular/core';
import { UniversalModalService } from './universal-modal.service';
import { GridModalComponent } from '../../shared/utils/shared-utility';

export interface GridConfig {
  columns?: any[];
  theme?: string;
  autoHeight?: boolean;
  enableColumnResizing?: boolean;
  context?: any;
  rowData?: any[];
  [key: string]: any;
}

export interface GridModalConfig {
  title: string;
  config: GridConfig;
  rowDataSignal: WritableSignal<any[]>;
  showRemarksList?: boolean;
  showBtn?: boolean;
  isBtnDisabled?: boolean;
  size?: 'xl' | 'lg' | 'md' | 'sm';
  btnName?: string;
  onSaveCallback?: (data: any) => Promise<any>;
  remarkList?: any[];
}
export interface GridModalOptions {
  title: string;
  config: GridConfig;
  rowDataSignal: any;
  showRemarksList?: boolean;
  showBtn?: boolean;
  isBtnDisabled?: boolean;
  size?: 'xl' | 'lg' | 'md' | 'sm';
  btnName?: string;
  onSaveCallback?: (data: any) => Promise<any>;
}
@Injectable({
  providedIn: 'root',
})
export class GridModalService {
  constructor(private universalModalService: UniversalModalService) {}

  /**
   * Open a grid modal with standardized configuration
   * No component-level signal manipulation needed
   */
  async openGridModal(options: GridModalConfig): Promise<any> {
    const {
      title,
      config,
      rowDataSignal,
      showRemarksList = true,
      showBtn = true,
      isBtnDisabled = false,
      size = 'xl',
      btnName = 'Save',
      onSaveCallback,
      remarkList = [],
    } = options;

    // Create signals only for modal-specific data (not component state)
    const showBtnSignal = signal<boolean>(showBtn);
    const raiseRemarksSignal = signal<any[]>(remarkList);
    const showRemarksListSignal = signal<boolean>(showRemarksList);
    const isBtnDisabledSignal = signal<boolean>(isBtnDisabled);
    const btnNameSignal = signal<string>(btnName);
    const onSaveCallbackSignal = signal<((data: any) => Promise<any>) | null>(
      onSaveCallback || null,
    );

    // Open modal with config passed directly (no component signal mutation)
    const modalRef: any = await this.universalModalService.open(
      GridModalComponent,
      {
        title: title,
        size,
        config: config, // ✅ Pass config directly, no need for modalGridConfig signal
        rowDataSignal: rowDataSignal, // ✅ Pass the row data signal directly
        showBtn: showBtnSignal,
        remarkListData: raiseRemarksSignal,
        showRemarksList: showRemarksListSignal,
        isBtnDisabled: isBtnDisabledSignal,
        btnName: btnNameSignal,
        onSaveCallback: onSaveCallbackSignal,
      },
    );

    return modalRef;
  }

  /**
   * Convenience method for grid modal with remarks
   */
  async openGridModalWithRemarks(
    title: string,
    rowDataSignal: WritableSignal<any[]>,
    config: GridConfig,
    remarkList: any[],
    onSaveCallback?: (data: any) => Promise<any>,
  ): Promise<any> {
    return this.openGridModal({
      title,
      config,
      rowDataSignal,
      showRemarksList: true,
      showBtn: true,
      remarkList,
      onSaveCallback,
    });
  }

  /**
   * Convenience method for simple grid modal (no remarks)
   */
  async openSimpleGridModal(
    title: string,
    rowDataSignal: WritableSignal<any[]>,
    config: GridConfig,
    onSaveCallback?: (data: any) => Promise<any>,
  ): Promise<any> {
    return this.openGridModal({
      title,
      config,
      rowDataSignal,
      showRemarksList: false,
      showBtn: true,
      onSaveCallback,
    });
  }

  /**
   * Convenience method for read-only grid modal
   */
  async openReadOnlyGridModal(
    title: string,
    rowDataSignal: WritableSignal<any[]>,
    config: GridConfig,
  ): Promise<any> {
    return this.openGridModal({
      title,
      config,
      rowDataSignal,
      showRemarksList: false,
      showBtn: false,
    });
  }

  /**
   * Convenience method for confirmation dialog
   */
  async openConfirmationModal(
    title: string,
    rowDataSignal: WritableSignal<any[]>,
    config: GridConfig,
    onConfirm: (data: any) => Promise<any>,
  ): Promise<any> {
    return this.openGridModal({
      title,
      config,
      rowDataSignal,
      showRemarksList: false,
      showBtn: true,
      size: 'xl',
      btnName: 'Confirm',
      onSaveCallback: onConfirm,
    });
  }
}
