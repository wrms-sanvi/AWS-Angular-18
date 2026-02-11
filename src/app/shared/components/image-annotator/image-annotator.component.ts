// src/app/shared/components/image-annotator/image-annotator.component.ts
import { Component, OnInit, signal, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BboxOverlayComponent } from '../box-overlay/box-overlay.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-image-annotator',
  standalone: true,
  imports: [CommonModule, BboxOverlayComponent, NgSelectModule, FormsModule],
  templateUrl: './image-annotator.component.html',
  styleUrl: './image-annotator.component.scss',
})
export class ImageAnnotatorComponent implements OnInit {
  // Input signals
  imageData = input<any>(null);
  showControls = input<boolean>(true);
  showGridLines = input<boolean>(true);

  // Local state
  showAiBbox = signal(true);
  showManualBbox = signal(true);
  selectedConfidence = signal<number | null>(null);
  originalImageData = signal<any>(null);
  filteredImageData = signal<any>(null);

  zoom = 1;
  minZoom = 0.5;
  maxZoom = 4;

  panX = 0;
  panY = 0;
  isDragging = false;
  startX = 0;
  startY = 0;

  confidenceList = computed(() => [
    { label: 'Select', value: null },
    { label: '> 0.3', value: 0.3 },
    { label: '> 0.4', value: 0.4 },
    { label: '> 0.5', value: 0.5 },
    { label: '> 0.6', value: 0.6 },
  ]);

  imageDataContent = computed(
    () => this.imageData() || this.filteredImageData(),
  );

  ngOnInit() {
    if (this.imageData()) {
      this.originalImageData.set(this.imageData());
      this.filteredImageData.set(this.imageData());
    }
  }

  /* ---------------- CONFIDENCE FILTER ---------------- */

  onConfidenceChange(confidenceValue: number | null) {
    this.selectedConfidence.set(confidenceValue);

    if (confidenceValue === null) {
      // Reset to original data
      this.filteredImageData.set(this.originalImageData());
      return;
    }

    this.filterByConfidence(confidenceValue);
  }

  filterByConfidence(confidenceValue: number) {
    const original = this.originalImageData();

    if (!original?.coordinates_ai) return;

    // Filter coordinates_ai by confidence threshold
    const filteredAi = original.coordinates_ai.filter(
      (coord: any) => coord.Confidence >= confidenceValue,
    );
    // Update imageData with filtered AI coordinates but keep manual coordinates unchanged
    this.filteredImageData.set({
      ...original,
      coordinates_ai: filteredAi,
    });
  }

  /* ---------------- ZOOM ---------------- */

  zoomIn() {
    this.zoom = Math.min(this.zoom + 0.2, this.maxZoom);
  }

  zoomOut() {
    this.zoom = Math.max(this.zoom - 0.2, this.minZoom);
  }

  resetZoom() {
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
  }

  /* ---------------- PAN ---------------- */

  onMouseDown(e: MouseEvent) {
    if (this.zoom <= 1) return;
    this.isDragging = true;
    this.startX = e.clientX - this.panX;
    this.startY = e.clientY - this.panY;
  }

  onMouseMove(e: MouseEvent) {
    if (!this.isDragging) return;
    this.panX = e.clientX - this.startX;
    this.panY = e.clientY - this.startY;
  }

  onMouseUp() {
    this.isDragging = false;
  }

  onWheel(e: WheelEvent) {
    e.preventDefault();
    e.deltaY < 0 ? this.zoomIn() : this.zoomOut();
  }

  getTransformStyle() {
    return {
      transform: `translate(${this.panX}px, ${this.panY}px) scale(${this.zoom})`,
      cursor: this.zoom > 1 ? 'grab' : 'default',
    };
  }

  /* ---------------- UTILS ---------------- */

  hasImage(): boolean {
    return !!(this.imageDataContent() && this.imageDataContent().image_url);
  }

  toggleAiBbox() {
    this.showAiBbox.update((val) => !val);
  }

  toggleManualBbox() {
    this.showManualBbox.update((val) => !val);
  }
}
