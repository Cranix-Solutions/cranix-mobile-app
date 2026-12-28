import { ExternalDocumentAccessComponent } from './external-document-access.component';
import { Document } from 'src/app/shared/models/data-model';
import { of } from 'rxjs';

describe('ExternalDocumentAccessComponent', () => {

  function document(mayWrite: boolean): Document {
    const doc = new Document();
    doc.id = 3;
    doc.name = 'note';
    doc.fileName = 'note.md';
    doc.mimeType = 'text/markdown';
    doc.mayWrite = mayWrite;
    return doc;
  }

  function create(doc: Document): ExternalDocumentAccessComponent {
    const service = { getFree: () => of(doc) } as any;
    return new ExternalDocumentAccessComponent(
      { snapshot: { params: { id: doc.id } } } as any,
      service,
      { errorMessage: () => { } } as any,
      { session: {} } as any);
  }

  it('opens the viewer read only when the share has no write access', () => {
    const component = create(document(false));
    let source: any = null;
    component.viewer = { open: (val) => { source = val; } } as any;

    component.ngOnInit();

    expect(component.selectedDocument).toBeTruthy();
    expect(source).toBeTruthy();
    expect(source.items[0].editable).toBeFalse();
    expect(source.saveContent).toBeUndefined();
  });

  it('offers saving when the share grants write access', () => {
    const component = create(document(true));
    let source: any = null;
    component.viewer = { open: (val) => { source = val; } } as any;

    component.ngOnInit();

    expect(source.items[0].editable).toBeTrue();
    expect(typeof source.saveContent).toBe('function');
  });
});
