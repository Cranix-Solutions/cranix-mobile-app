import {Component, ChangeDetectionStrategy} from "@angular/core";

import {ICellRendererAngularComp} from "ag-grid-angular";

@Component({
    standalone: false,
    selector: 'datetime-cell',
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `{{ params.value | date:'yyyy-MM-dd HH:mm:ss' }}`,
})
export class DateTimeCellRenderer implements ICellRendererAngularComp {
     params: any;

    constructor(){ }
    agInit(params: any): void {
        this.params = params;
    }
    refresh(params: any): boolean {
        return true;
    }
}
