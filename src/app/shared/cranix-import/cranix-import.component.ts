import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ModalController } from '@ionic/angular/lazy';

//own modules
import { ImportService } from 'src/app/services/import.service';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { LanguageService } from 'src/app/services/language.service';
import { AuthenticationService } from 'src/app/services/auth.service';
import { LoadingService } from 'src/app/services/loading.service';

@Component({
  standalone: false,
  selector: 'cranix-import',
  templateUrl: './cranix-import.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./cranix-import.component.scss'],
})
export class CranixImportComponent implements OnInit {
  disabled: boolean = false;
  fileToUpload: File = null;
  fileName: string = "";
  header: string[] = [];
  previewRows: string[][] = [];
  missing: string[] = [];
  rowCount: number = 0;
  expectedColumns: string[] = [];
  previewLimit: number = 10;

  @Input() objectType: string;

  constructor(
    public authService: AuthenticationService,
    public objectService: GenericObjectService,
    public languageS: LanguageService,
    public modalController: ModalController,
    private importService: ImportService,
    private loadingService: LoadingService
  ) {
  }

  ngOnInit() {
    this.expectedColumns = this.importService.expectedColumns(this.objectType);
  }

  closeWindow() {
    this.modalController.dismiss();
  }

  async handleFileInput(event) {
    const file = event.target.files.item(0);
    if (!file) {
      return;
    }
    this.fileToUpload = file;
    this.fileName = file.name;
    try {
      const rows = await this.importService.parseCsv(file);
      if (rows.length == 0) {
        this.header = [];
        this.previewRows = [];
        this.rowCount = 0;
        this.missing = [];
        return;
      }
      // A header line is mandatory for rooms and devices. For groups it is
      // optional, there it is only used if the first field is 'name'.
      const hasHeader = this.importService.requiresHeader(this.objectType) || this.looksLikeHeader(rows[0]);
      if (hasHeader) {
        this.header = rows[0];
        this.previewRows = rows.slice(1, this.previewLimit + 1);
        this.rowCount = rows.length - 1;
        this.missing = this.importService.requiresHeader(this.objectType) ?
          this.importService.missingRequiredColumns(this.objectType, this.header) : [];
      } else {
        this.header = this.importService.expectedColumns(this.objectType);
        this.previewRows = rows.slice(0, this.previewLimit);
        this.rowCount = rows.length;
        this.missing = [];
      }
    } catch (err) {
      console.log(err);
      this.objectService.errorMessage(this.languageS.trans("The file could not be read."));
    }
  }

  /**
   * The server treats the first line as a header if its first field is 'name'.
   */
  looksLikeHeader(row: string[]): boolean {
    return row.length > 0 && row[0].trim().toLowerCase() == 'name';
  }

  async onSubmit() {
    if (this.disabled || !this.fileToUpload) {
      return;
    }
    this.disabled = true;
    if (!await this.loadingService.show()) { return; }
    let subs = this.importService.importObject(this.objectType, this.fileToUpload).subscribe({
      next: async (val) => {
        await this.loadingService.hide();
        // Device imports answer with a list of responses, one per device.
        if (Array.isArray(val)) {
          let ok = 0;
          let errors: string[] = [];
          for (let resp of val) {
            if (resp.code == 'OK') {
              ok++;
            } else {
              errors.push(this.languageS.transResponse(resp));
            }
          }
          if (errors.length > 0) {
            this.objectService.errorMessage(errors.join("<br>"));
          } else {
            this.objectService.okMessage(this.languageS.trans("Objects were imported successfully."));
          }
          this.disabled = false;
          if (ok > 0) {
            this.objectService.getAllObject(this.objectType);
          }
        } else {
          this.objectService.responseMessage(val);
          if (val.code == 'OK') {
            this.objectService.getAllObject(this.objectType);
            this.modalController.dismiss("succes");
          } else {
            this.disabled = false;
          }
        }
      },
      error: async (error) => {
        await this.loadingService.hide();
        this.objectService.errorMessage(this.languageS.trans("A Server Error is accoured:") + error);
        this.disabled = false;
      },
      complete: () => { subs.unsubscribe() }
    })
  }
}
