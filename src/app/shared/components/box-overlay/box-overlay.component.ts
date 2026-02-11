// bbox-overlay.component.ts
import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-bbox-overlay',
  standalone: true,
  imports: [CommonModule],
  template: `
    <svg
      class="bbox-overlay"
      [attr.viewBox]="viewBox()"
      preserveAspectRatio="xMidYMid meet"
    >
      <g class="grid-lines">
        <!-- Vertical lines -->
        <line
          [attr.x1]="imgWidth() / 3"
          [attr.y1]="0"
          [attr.x2]="imgWidth() / 3"
          [attr.y2]="imgHeight()"
          class="grid-line"
        />
        <line
          [attr.x1]="(imgWidth() / 3) * 2"
          [attr.y1]="0"
          [attr.x2]="(imgWidth() / 3) * 2"
          [attr.y2]="imgHeight()"
          class="grid-line"
        />
        <!-- Horizontal lines -->
        <line
          [attr.x1]="0"
          [attr.y1]="imgHeight() / 3"
          [attr.x2]="imgWidth()"
          [attr.y2]="imgHeight() / 3"
          class="grid-line"
        />
        <line
          [attr.x1]="0"
          [attr.y1]="(imgHeight() / 3) * 2"
          [attr.x2]="imgWidth()"
          [attr.y2]="(imgHeight() / 3) * 2"
          class="grid-line"
        />
      </g>
      <rect
        *ngFor="let coord of coordinates()"
        [attr.x]="coord.left"
        [attr.y]="coord.top"
        [attr.width]="coord.width"
        [attr.height]="coord.height"
        [ngClass]="bboxClass()"
        [ngStyle]="bboxStyle()"
      />
    </svg>
  `,
  styles: [
    `
      .bbox-overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
      }
      .grid-lines {
        pointer-events: none;
      }

      .grid-line {
        stroke: rgba(0, 0, 0, 0.7);
        stroke-width: 1;
        // stroke-dasharray: 5, 5;
      }
      .bbox-rect-ai {
        fill: none;
        stroke: #2328c0;
        stroke-width: 2;
      }

      .bbox-rect-manual {
        fill: none;
        stroke: #ff471e;
        stroke-width: 4;
      }
    `,
  ],
})
export class BboxOverlayComponent {
  coordinates = input<any[]>([]);
  imgWidth = input<number>(0);
  imgHeight = input<number>(0);
  bboxClass = input<string>('bbox-rect-ai'); // default to AI boxes
  bboxStyle = input<{ [key: string]: any }>({}); // default to AI boxes

  viewBox = () => `0 0 ${this.imgWidth()} ${this.imgHeight()}`;
}
