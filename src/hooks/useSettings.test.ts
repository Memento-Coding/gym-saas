import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { useSettings } from './useSettings';
import { getStorageService, resetStorageService } from '@/services/storage/StorageService';

describe('useSettings.importBackup (adversarial)', () => {
  beforeEach(() => {
    localStorage.clear();
    resetStorageService();
  });

  afterEach(() => {
    localStorage.clear();
    resetStorageService();
  });

  it('rechaza un archivo de más de 10 MB sin leerlo ni tocar los datos', async () => {
    const storage = await getStorageService();
    await storage.set('students', [{ id: 'stu-001' }]);
    const { result } = renderHook(() => useSettings());
    await waitFor(() => expect(result.current.loading).toBe(false));

    const huge = new File(['x'.repeat(10 * 1024 * 1024 + 1)], 'respaldo.json', { type: 'application/json' });
    let res: Awaited<ReturnType<typeof result.current.importBackup>> | undefined;
    await act(async () => { res = await result.current.importBackup(huge); });

    expect(res).toEqual({ success: false, errors: ['El archivo supera el tamaño máximo de 10 MB.'] });
    expect(await storage.get('students')).toEqual([{ id: 'stu-001' }]);
  });
});
