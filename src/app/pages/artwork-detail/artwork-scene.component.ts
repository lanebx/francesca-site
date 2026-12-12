import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { layoutScene, Scene, scenes } from './scene-layout';

@Component({
  selector: 'app-artwork-scene',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`
    :host { position: absolute; inset: 0; z-index: 1; pointer-events: none; }
    svg { width: 100%; height: 100%; }
    .canvas { filter: drop-shadow(0 2px 1px #211b1855) drop-shadow(2px 7px 7px #221b1938); }
    .distant { filter: drop-shadow(1px 3px 3px #211b1855); }
    rect { fill: #efefee; filter: drop-shadow(0 2px 2px #19191944); }
    small { position: absolute; bottom: 8px; right: 12px; background: var(--paper); padding: 4px 8px; font-size: 11px; }
  `],
  template: `
    <svg [attr.viewBox]="'0 0 ' + wall.width + ' ' + wall.height" role="img" [attr.aria-label]="title">
      <image [attr.href]="'assets/images/site/' + wall.file + '.jpg'" [attr.width]="wall.width" [attr.height]="wall.height" />
      @if (layout; as p) {
        <image class="canvas" [class.distant]="scene !== 'close'" [attr.href]="src"
          [attr.x]="p.x" [attr.y]="p.y" [attr.width]="p.width" [attr.height]="p.height"
          preserveAspectRatio="xMidYMid meet" />
        @if (scene !== 'room') {
          <rect [attr.x]="p.labelX" [attr.y]="p.labelY" [attr.width]="p.label" [attr.height]="p.label * 0.55" />
        }
      }
    </svg>
    @if (layout?.approximate) { <small>{{ scaleNote }}</small> }
  `,
})
export class ArtworkSceneComponent {
  @Input({ required: true }) scene!: Scene;
  @Input({ required: true }) src!: string;
  @Input({ required: true }) dimensions!: string;
  @Input({ required: true }) ratio!: number;
  @Input({ required: true }) title!: string;
  @Input({ required: true }) scaleNote!: string;

  get wall() { return scenes[this.scene]; }
  get layout() { return this.ratio ? layoutScene(this.scene, this.dimensions, this.ratio) : null; }
}
