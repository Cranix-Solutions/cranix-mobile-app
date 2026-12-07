import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { User } from 'src/app/shared/models/data-model';

export interface ParentEditDialogData {
  parent: User;
  children: User[];
  selectedChildren: User[];
}

/** Desktop (Angular Material) editor for a parent and their children. */
@Component({
  standalone: false,
  selector: 'crx-parent-edit-dialog',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './parent-edit-dialog.component.html',
  styleUrls: ['./parent-edit-dialog.component.scss'],
})
export class ParentEditDialogComponent {
  parent: User;
  children: User[];
  selectedChildIds: number[];

  constructor(
    public dialogRef: MatDialogRef<ParentEditDialogComponent, { parent: User; children: User[] }>,
    @Inject(MAT_DIALOG_DATA) public data: ParentEditDialogData,
  ) {
    this.parent = data.parent;
    this.children = data.children;
    this.selectedChildIds = (data.selectedChildren || []).map(child => child.id);
  }

  save(): void {
    const selected = this.children.filter(child => this.selectedChildIds.includes(child.id));
    this.dialogRef.close({ parent: this.parent, children: selected });
  }

  cancel(): void {
    this.dialogRef.close(undefined);
  }
}
