import {Component, ChangeDetectionStrategy} from "@angular/core";
import {ICellRendererAngularComp} from "ag-grid-angular";

@Component({
    standalone: false,
    selector: 'hwconfid-cell',
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `{{ params.value | idToName:'hwconf' }}`,
})
export class HwconfIdCellRenderer implements ICellRendererAngularComp {
     params: any;

    constructor(){ }
    agInit(params: any): void {
        this.params = params;
    }
    refresh(params: any): boolean {
        return true;
    }
}
