import {Component, ChangeDetectionStrategy} from "@angular/core";

import {ICellRendererAngularComp} from "ag-grid-angular";

@Component({
    standalone: false,
    selector: 'date-cell',
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `{{ params.value | date:'yyyy-MM-dd' }}`,
})
export class DateCellRenderer implements ICellRendererAngularComp {
     params: any;

    constructor(){ }
    agInit(params: any): void {
        this.params = params;
    }
    refresh(params: any): boolean {
        return true;
    }
}
