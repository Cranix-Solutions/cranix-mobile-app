import { MyDataComponent } from './my-data.component';
import { DirEntry } from 'src/app/shared/models/data-model';
import { DocumentViewerSource } from 'src/app/shared/cranix-document-viewer/cranix-document-viewer.component';

describe('MyDataComponent', () => {

  function create(): MyDataComponent {
    return new MyDataComponent({} as any, {} as any, {} as any, {} as any, {} as any);
  }

  function image(path: string): DirEntry {
    const entry = new DirEntry();
    entry.name = path.split('/').pop();
    entry.path = path;
    entry.type = 'image/png';
    return entry;
  }

  it('hands over all images of the current directory for a slideshow', () => {
    const component = create();
    component.dirList = [image('/home/u/a.png'), image('/home/u/b.png'), image('/home/u/c.png')];
    let opened: DocumentViewerSource = null;
    component.viewer = { open: (source) => { opened = source; } } as any;

    component.openFile(component.dirList[1]);

    expect(opened.items.length).toBe(3);
    expect(opened.startIndex).toBe(1);
  });

  it('hands over a single item for a non image file', () => {
    const component = create();
    const pdf = new DirEntry();
    pdf.name = 'doc.pdf';
    pdf.path = '/home/u/doc.pdf';
    pdf.type = 'application/pdf';
    component.dirList = [image('/home/u/a.png'), pdf];
    let opened: DocumentViewerSource = null;
    component.viewer = { open: (source) => { opened = source; } } as any;

    component.openFile(pdf);

    expect(opened.items.length).toBe(1);
    expect(opened.startIndex).toBe(0);
  });
});
