import { Component, OnInit, ChangeDetectionStrategy, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpResponse } from '@angular/common/http';
import { map } from 'rxjs';
import { DocumentsService } from 'src/app/services/documents.service';
import { GenericObjectService } from 'src/app/services/generic-object.service';
import { Document } from 'src/app/shared/models/data-model';
import { CranixDocumentViewerComponent, DocumentViewItem, DocumentViewerSource } from 'src/app/shared/cranix-document-viewer/cranix-document-viewer.component';

/**
 * Trusted page that opens a document which was shared for external access.
 * The page is reached via a token link (trusted/registerDocument/&lt;id&gt;) and
 * loads the document through the token protected "free" endpoints.
 */
@Component({
  standalone: false,
  selector: 'app-register-document',
  templateUrl: './register-document.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./register-document.component.scss'],
})
export class RegisterDocumentComponent implements OnInit {

  @ViewChild('viewer') viewer: CranixDocumentViewerComponent;

  documentId: number;
  selectedDocument: Document = null;

  constructor(
    private route: ActivatedRoute,
    private documentsService: DocumentsService,
    private objectService: GenericObjectService
  ) { }

  ngOnInit() {
    this.documentId = this.route.snapshot.params['id'];
    this.loadDocument(true);
  }

  /**
   * Loads the metadata of the shared document. When open is true the viewer is
   * opened as well.
   */
  loadDocument(open: boolean = false) {
    this.documentsService.getFree(this.documentId).subscribe({
      next: (val) => {
        this.selectedDocument = val;
        if (open) { this.openViewer(); }
      },
      error: (err) => this.objectService.errorMessage(err)
    });
  }

  /**
   * Opens the document in the shared viewer. Textual documents can be edited
   * when the share grants write access.
   */
  openViewer() {
    if (!this.selectedDocument || !this.viewer) { return; }
    const item: DocumentViewItem = {
      name: this.selectedDocument.name,
      fileName: this.selectedDocument.fileName,
      mimeType: this.selectedDocument.mimeType,
      size: this.selectedDocument.size,
      editable: this.selectedDocument.mayWrite
    };
    const source: DocumentViewerSource = {
      items: [item],
      startIndex: 0,
      loadContent: () => this.documentsService.getFreeContent(this.documentId)
        .pipe(map(resp => this.toBlob(resp, this.selectedDocument)))
    };
    if (item.editable) {
      source.saveContent = (viewItem, index, content, comment) => {
        let fd = new FormData();
        fd.append('file', new Blob([content], { type: this.selectedDocument.mimeType || 'text/plain' }),
          this.selectedDocument.fileName || 'document');
        if (comment && comment.length > 0) { fd.append('comment', comment); }
        return this.documentsService.saveFreeVersion(this.documentId, fd);
      };
    }
    this.viewer.open(source);
  }

  private toBlob(resp: HttpResponse<Blob>, document: Document): Blob {
    const contentType = resp.headers.get('Content-Type') || document.mimeType || 'application/octet-stream';
    return new Blob([resp.body!], { type: contentType });
  }
}
