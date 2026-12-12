import { describe, expect, it, jest } from '@jest/globals';
import { replaceOwnedPhoto } from '../src/features/favourites/services/photoReplacement';

describe('replaceOwnedPhoto', () => {
  it('keeps the previous photo and deletes the unused copy if metadata persistence fails', async () => {
    const storage = {
      copy: jest.fn<() => Promise<string>>().mockResolvedValue('file:///owned/new.jpg'),
      remove: jest.fn<(uri: string) => Promise<void>>().mockResolvedValue(undefined),
    };
    const persist = jest.fn<(uri: string) => Promise<void>>().mockRejectedValue(new Error('storage failed'));

    await expect(replaceOwnedPhoto('file:///picker/new.jpg', '52772', 'file:///owned/old.jpg', persist, storage))
      .rejects.toThrow('storage failed');

    expect(storage.remove).toHaveBeenCalledTimes(1);
    expect(storage.remove).toHaveBeenCalledWith('file:///owned/new.jpg');
    expect(storage.remove).not.toHaveBeenCalledWith('file:///owned/old.jpg');
  });
});

it('reports a saved replacement with a cleanup warning when the previous file cannot be deleted', async () => {
  const persist = jest.fn<(uri: string) => Promise<void>>().mockResolvedValue(undefined);
  const storage = {
    copy: async () => 'file:///owned/new.jpg',
    remove: jest.fn<() => Promise<void>>().mockRejectedValue(new Error('file busy')),
  };
  await expect(replaceOwnedPhoto('picker.jpg', '42', 'file:///owned/old.jpg', persist, storage))
    .resolves.toBe('saved-with-old-file');
  expect(persist).toHaveBeenCalledWith('file:///owned/new.jpg');
  expect(storage.remove).toHaveBeenCalledTimes(1);
});
