import {Component, ChangeDetectionStrategy} from "@angular/core";
import {ICellRendererAngularComp} from "ag-grid-angular";

@Component({
    standalone: false,
    selector: 'groupid-cell',
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `{{ params.value | idToName:'group' }}`,
})
export class GroupIdCellRenderer implements ICellRendererAngularComp {
     params: any;

    constructor(){ }
    agInit(params: any): void {
        this.params = params;
    }
    refresh(params: any): boolean {
        return true;
    }
}