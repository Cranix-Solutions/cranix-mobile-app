import {Component, ChangeDetectionStrategy} from "@angular/core";
import {ICellRendererAngularComp} from "ag-grid-angular";

@Component({
    standalone: false,
    selector: 'userid-to-name-cell',
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `{{ params.value | userIdToName }}`,
})
export class UserIdToNameCellRenderer implements ICellRendererAngularComp {
     params: any;

    constructor(){ }
    agInit(params: any): void {
        this.params = params;
    }
    refresh(params: any): boolean {
        return true;
    }
}