import { CranixDocumentViewerComponent, DocumentViewItem } from './cranix-document-viewer.component';

describe('CranixDocumentViewerComponent', () => {

  function create(): CranixDocumentViewerComponent {
    return new CranixDocumentViewerComponent({} as any, {} as any, {} as any);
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
});
