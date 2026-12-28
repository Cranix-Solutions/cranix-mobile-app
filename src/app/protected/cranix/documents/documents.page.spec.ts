import { DocumentsPage } from './documents.page';
import { Document, DocumentShare } from 'src/app/shared/models/data-model';
import { of } from 'rxjs';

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

  it('labels a share by the user or the email address', () => {
    const page = create();
    const internal = new DocumentShare();
    internal.sharedWith = { fullName: 'Jane Doe' } as any;
    expect(page.shareRecipient(internal)).toBe('Jane Doe');
    const external = new DocumentShare();
    external.emailAddress = 'jane@example.com';
    expect(page.shareRecipient(external)).toBe('jane@example.com');
  });

  it('builds and sends a share request from user, email and validity', async () => {
    const service = {
      share: jasmine.createSpy('share').and.returnValue(of({ code: 'OK' })),
      getShares: () => of([])
    } as any;
    const objects = { responseMessage: () => { }, warningMessage: () => { } } as any;
    const loading = { show: () => Promise.resolve(true), hide: () => Promise.resolve() } as any;
    const page = new DocumentsPage(
      { isAllowed: () => true } as any, objects, { trans: (t) => t } as any,
      {} as any, service, loading, {} as any);
    page.selectedDocument = image(7);
    page.shareUsers = [{ id: 5 } as any];
    page.shareMayWrite = true;
    page.shareValidFrom = '2026-01-01T00:00:00';
    page.shareValidUntil = '2026-02-01T00:00:00';

    await page.submitShare();

    expect(service.share).toHaveBeenCalled();
    const args = service.share.calls.mostRecent().args;
    expect(args[0]).toBe(7);
    expect(args[1].userIds).toEqual([5]);
    expect(args[1].mayWrite).toBeTrue();
    expect(args[1].validFrom).toBe('2026-01-01T00:00:00');
    expect(args[1].validUntil).toBe('2026-02-01T00:00:00');
  });

  it('builds a share request for a group', async () => {
    const service = {
      share: jasmine.createSpy('share').and.returnValue(of({ code: 'OK' })),
      getShares: () => of([])
    } as any;
    const objects = { responseMessage: () => { }, warningMessage: () => { } } as any;
    const loading = { show: () => Promise.resolve(true), hide: () => Promise.resolve() } as any;
    const page = new DocumentsPage(
      { isAllowed: () => true } as any, objects, { trans: (t) => t } as any,
      {} as any, service, loading, {} as any);
    page.selectedDocument = image(8);
    page.shareGroups = [{ id: 4 } as any];

    await page.submitShare();

    expect(service.share).toHaveBeenCalled();
    const args = service.share.calls.mostRecent().args;
    expect(args[0]).toBe(8);
    expect(args[1].groupIds).toEqual([4]);
  });

  it('keeps the form when the server answers with an error code', async () => {
    const service = {
      share: jasmine.createSpy('share').and.returnValue(of({ code: 'ERROR', value: 'nope' })),
      getShares: () => of([])
    } as any;
    const objects = { responseMessage: () => { }, warningMessage: () => { } } as any;
    const loading = { show: () => Promise.resolve(true), hide: () => Promise.resolve() } as any;
    const page = new DocumentsPage(
      { isAllowed: () => true } as any, objects, { trans: (t) => t } as any,
      {} as any, service, loading, {} as any);
    page.selectedDocument = image(7);
    page.shareUsers = [{ id: 5 } as any];
    page.shareEmail = 'jane@example.com';
    page.shareValidFrom = '2026-01-01T10:00';

    await page.submitShare();
    await new Promise(resolve => setTimeout(resolve));

    expect(page.shareUsers.length).toBe(1);
    expect(page.shareEmail).toBe('jane@example.com');
    expect(page.shareValidFrom).toBe('2026-01-01T10:00');
  });

  it('does not send a share request without a recipient', async () => {
    const service = { share: jasmine.createSpy('share') } as any;
    let warned = false;
    const objects = { responseMessage: () => { }, warningMessage: () => { warned = true; } } as any;
    const loading = { show: () => Promise.resolve(true), hide: () => Promise.resolve() } as any;
    const page = new DocumentsPage(
      { isAllowed: () => true } as any, objects, { trans: (t) => t } as any,
      {} as any, service, loading, {} as any);
    page.selectedDocument = image(7);

    await page.submitShare();

    expect(service.share).not.toHaveBeenCalled();
    expect(warned).toBeTrue();
  });

  it('keeps the share form when reopened for the same document and resets it for another', () => {
    const service = { getShares: () => of([]) } as any;
    const page = new DocumentsPage(
      { isAllowed: () => true } as any, {} as any, { trans: (t) => t } as any,
      {} as any, service, {} as any, {} as any);
    const first = image(1);
    const second = image(2);

    page.openShares(first);
    page.shareValidFrom = '2026-01-01T10:00';
    page.shareValidUntil = '2026-02-01T10:00';
    page.shareEmail = 'jane@example.com';

    page.openShares(first);
    expect(page.shareValidFrom).toBe('2026-01-01T10:00');
    expect(page.shareValidUntil).toBe('2026-02-01T10:00');
    expect(page.shareEmail).toBe('jane@example.com');

    page.openShares(second);
    expect(page.shareValidFrom).toBe('');
    expect(page.shareValidUntil).toBe('');
    expect(page.shareEmail).toBe('');
  });
});
