import { Component, OnInit, ChangeDetectionStrategy, ViewChild } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { AuthenticationService } from 'src/app/services/auth.service';
import { SelfManagementService } from 'src/app/services/selfmanagement.service';
import { UtilsService } from 'src/app/services/utils.service';
import { LoadingService } from 'src/app/services/loading.service';
import { DirEntry } from 'src/app/shared/models/data-model';
import { CranixDocumentViewerComponent, DocumentViewItem, DocumentViewerSource, documentViewKind } from 'src/app/shared/cranix-document-viewer/cranix-document-viewer.component';
import { firstValueFrom, map } from 'rxjs';

@Component({
  standalone: false,
  selector: 'app-my-data',
  templateUrl: './my-data.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./my-data.component.scss'],
})
export class MyDataComponent  implements OnInit {

  myHome: string = ""
  actDir: DirEntry = new DirEntry()
  dirList: DirEntry[] = []
  disabled: boolean = true
  files: any[];
  isCreateDirOpen: boolean = false
  isDeleteOpen: boolean = false
  isUploadOpen: boolean = false
  newDirName: string = ""
  selectedEntry: DirEntry;

  @ViewChild('viewer') viewer: CranixDocumentViewerComponent;
  constructor(
    private selfService: SelfManagementService,
    private objService: GenericObjectService,
    public authService: AuthenticationService,
    public utilsService: UtilsService,
    private loadingService: LoadingService
  ) {
    console.log('MyDataComponment called')
  }
  ngOnInit() {
    if(this.authService.session.role == 'sysadmins' ) {
      this.actDir.path = '/home'
      this.myHome = this.actDir.path
      this.listActDir()
    }else{
      this.selfService.getHome().subscribe(
        (val) => {
          this.actDir.path = val
          this.myHome = val.slice(0,-1)
          this.listActDir()
        }
      )
    }
  }

  listActDir(){
    console.log(this.actDir)
    this.selfService.getDir(this.actDir.path).subscribe(
      (val) => {
        this.actDir = val[0]
        this.dirList = val.slice(1)
        this.disabled = false
        console.log(this.actDir)
        console.log(this.dirList)
      }
    )
  }

  closeModal(modal){
    modal.dismiss()
    this.newDirName = ""
    this.isCreateDirOpen = false
    this.isDeleteOpen = false
    this.isUploadOpen = false
    this.disabled = false
    this.selectedEntry = new DirEntry();
  }

  open(entry: DirEntry) {
    this.disabled = true
    if(entry.type == "d") {
      if(entry.path && entry.path.startsWith(this.myHome)){
        this.actDir = entry
        this.listActDir()
      }else{
        this.disabled = false;
        this.objService.errorMessage("You have no access in this directory")
      }
    }else{
      this.disabled = false
      this.openFile(entry)
    }
  }

  /**
   * Shows a file inline in the shared document viewer instead of downloading it
   * immediately. When an image is opened all images of the current directory are
   * handed over so the viewer can offer a slideshow. Textual files may be edited
   * and are stored back into the same directory.
   */
  openFile(entry: DirEntry) {
    if(!this.viewer) { return }
    const kind = documentViewKind({ mimeType: entry.type, fileName: entry.name })
    let entries: DirEntry[] = [entry]
    let startIndex = 0
    if(kind === 'image') {
      const images = this.dirList.filter(e => e.type != 'd'
        && documentViewKind({ mimeType: e.type, fileName: e.name }) === 'image')
      const idx = images.findIndex(e => e.path == entry.path)
      if(idx >= 0) {
        entries = images
        startIndex = idx
      }
    }
    const items = entries.map((e, i) => this.toViewItem(e, i == startIndex && this.isEditableEntry(e)))
    const source: DocumentViewerSource = {
      items: items,
      startIndex: startIndex,
      loadContent: (item, index) => this.selfService.getFile(entries[index].path).pipe(map(resp => this.toBlob(resp, entries[index])))
    }
    if(items[startIndex].editable) {
      source.saveContent = (item, index, content) =>
        this.selfService.saveFile(this.parentPath(entries[index].path), entries[index].name, content, entries[index].type)
    }
    this.viewer.open(source)
  }

  private toViewItem(entry: DirEntry, editable: boolean = false): DocumentViewItem {
    return {
      name: entry.name,
      fileName: entry.name,
      mimeType: entry.type,
      size: entry.size,
      editable: editable
    }
  }

  private isEditableEntry(entry: DirEntry): boolean {
    const kind = documentViewKind({ mimeType: entry.type, fileName: entry.name })
    return entry.may_rm && (kind === 'html' || kind === 'markdown' || kind === 'text')
  }

  private toBlob(resp: HttpResponse<Blob>, entry: DirEntry): Blob {
    const contentType = resp.headers.get('Content-Type') || entry.type || 'application/octet-stream';
    return new Blob([resp.body!], { type: contentType });
  }

  private parentPath(path: string): string {
    const idx = path.lastIndexOf('/');
    return idx > 0 ? path.substring(0, idx) : '/';
  }
  createDir(){
    this.disabled = true
    this.isCreateDirOpen = true
  }

  createDirRealy(modal){
    this.selfService.createDir(this.actDir.path, this.newDirName).subscribe(
      (val) => {
        this.objService.responseMessage(val)
        this.listActDir()
        this.closeModal(modal)
      }
    )
  }

  delete(event, entry: DirEntry){
    event.stopPropagation()
    this.selectedEntry = entry
    this.isDeleteOpen = true
  }

  deleteRealy(modal){
    this.selfService.deleteFile(this.selectedEntry.path).subscribe(
      (val) => {
        this.objService.responseMessage(val)
        this.closeModal(modal)
        this.listActDir()
      }
    )
  }

  getIcon(entry: DirEntry){
    if (entry.type.startsWith('image')) return 'image'
    if (entry.type.startsWith('video')) return 'film'
    if (entry.type.startsWith('audio')) return 'recording'
    if (entry.type.startsWith('text')) return 'document-text'
    switch(entry.type){
      case ('application/x-sh'): return 'terminal'
      case ('application/pdf'): return 'document'
    }
    return 'reader'
  }

  onFilesAdded(event) {
    this.files = event.target.files;
  }

  upload(entry: DirEntry){
    this.isUploadOpen = true
    this.selectedEntry = entry
  }

  async uploadRealy(modal)
  {
    const count = this.files.length
    let i = 0
    if (!await this.loadingService.show()) { return; }
    this.disabled = true
    try {
      for(let file of this.files){
        let fd = new FormData();
        console.log(file.name)
        fd.append('dirPath',this.selectedEntry.path)
        fd.append('file', file, file.name);
        let val = await firstValueFrom(this.selfService.uploadFile(fd))
        this.objService.responseMessage(val)
      }
    } finally {
      await this.loadingService.hide();
    }
    this.disabled = false
    modal.dismiss()
    this.isUploadOpen = false;
    this.listActDir()
  }

  /* uploadRealy(modal)
  {
    this.disabled = true
    const count = this.files.length
    let i = 0
    for(let file of this.files){
      let fd = new FormData();
      console.log(file.name)
      fd.append('dirPath',this.selectedEntry.path)
      fd.append('file', file, file.name);
      this.selfService.uploadFile(fd).subscribe(
        (val) => {
          this.objService.responseMessage(val)
          i++
          if( i == count) {
            this.disabled = false
            modal.dismiss()
            this.isUploadOpen = false;
            this.listActDir()
          }
        }
      )
    }
  }*/
}
