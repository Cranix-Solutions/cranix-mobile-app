import { UseridToNamePipe } from './userid-to-name.pipe';

describe('UseridToNamePipe', () => {
  it('create an instance', () => {
    const pipe = new UseridToNamePipe({} as any, {} as any);
    expect(pipe).toBeTruthy();
  });
});
