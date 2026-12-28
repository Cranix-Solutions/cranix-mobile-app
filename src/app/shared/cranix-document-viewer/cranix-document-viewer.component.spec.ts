import { CranixDocumentViewerComponent, DocumentViewItem, DocumentViewerSource } from './cranix-document-viewer.component';
import { of } from 'rxjs';

describe('CranixDocumentViewerComponent', () => {

  function create(): CranixDocumentViewerComponent {
    return new CranixDocumentViewerComponent({} as any, {} as any, {} as any);
  }

  function loadingSpy() {
    return {
      show: jasmine.createSpy('show').and.returnValue(Promise.resolve(true)),
      hide: jasmine.createSpy('hide').and.returnValue(Promise.resolve())
    };
  }

  function source(item: DocumentViewItem): DocumentViewerSource {
    return {
      items: [item],
      startIndex: 0,
      loadContent: () => of(new Blob(['hello'], { type: 'text/plain' }))
    };
  }

  function txt(name: string): DocumentViewItem {
    return { name: name, fileName: name + '.txt', mimeType: 'text/plain' };
  }

  function img(name: string): DocumentViewItem {
    return { name: name, fileName: name + '.png', mimeType: 'image/png' };
  }

  it('offers a slideshow when several images are present', () => {
    const component = create();
    component.items = [img('a'), img('b'), img('c')];
    component.index = 1;
    expect(component.hasSlideshow()).toBeTrue();
    expect(component.current().name).toBe('b');
  });

  it('does not offer a slideshow for a single image', () => {
    const component = create();
    component.items = [img('a')];
    component.index = 0;
    expect(component.hasSlideshow()).toBeFalse();
  });

  it('does not offer a slideshow when a non image is part of the set', () => {
    const component = create();
    component.items = [img('a'), { name: 'v', fileName: 'v.mp4', mimeType: 'video/mp4' }];
    component.index = 0;
    expect(component.hasSlideshow()).toBeFalse();
  });

  it('shows the loading overlay for a normal load', async () => {
    const loading = loadingSpy();
    const component = new CranixDocumentViewerComponent({} as any, { errorMessage: () => { } } as any, loading as any);
    component.source = source(txt('a'));
    component.items = component.source.items;
    await component.loadCurrent();
    expect(loading.show).toHaveBeenCalled();
  });

  it('does not show the loading overlay while the slideshow is running', async () => {
    const loading = loadingSpy();
    const component = new CranixDocumentViewerComponent({} as any, { errorMessage: () => { } } as any, loading as any);
    component.source = source(txt('a'));
    component.items = component.source.items;
    component.slideshowPlaying = true;
    await component.loadCurrent();
    expect(loading.show).not.toHaveBeenCalled();
  });
});

