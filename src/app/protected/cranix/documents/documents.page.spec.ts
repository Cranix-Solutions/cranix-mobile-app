import { DocumentsPage } from './documents.page';
import { Document } from 'src/app/shared/models/data-model';

describe('DocumentsPage', () => {

  function create(): DocumentsPage {
    return new DocumentsPage({} as any, {} as any, {} as any, {} as any, {} as any, {} as any, {} as any);
  }

  function image(id: number): Document {
    const document = new Document();
    document.id = id;
    document.name = 'img' + id;
    document.fileName = 'img' + id + '.png';
    document.mimeType = 'image/png';
    return document;
  }

  it('collects all images of the view for the slideshow', () => {
    const page = create();
    const docs = [image(1), image(2), image(3)];
    const source = page.buildDocumentSource(docs[1], docs);
    expect(source.items.length).toBe(3);
    expect(source.startIndex).toBe(1);
  });

  it('collects only the image itself when it is not part of the candidates', () => {
    const page = create();
    const source = page.buildDocumentSource(image(9), []);
    expect(source.items.length).toBe(1);
    expect(source.startIndex).toBe(0);
  });
});
