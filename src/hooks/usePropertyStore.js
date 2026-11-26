import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { productService } from "../services";

const STORAGE_KEY = "rumahimpian.property-overrides";

const EMPTY_OVERRIDES = { created: [], updated: {}, deleted: [] };

/** Hasil baca storage + penanda bila data tersimpan rusak (jangan ditimpa diam-diam). */
function readOverrides() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { data: EMPTY_OVERRIDES, corrupt: false };
    const parsed = JSON.parse(raw);
    return {
      corrupt: false,
      data: {
        created: Array.isArray(parsed.created) ? parsed.created : [],
        updated: parsed.updated ?? {},
        deleted: Array.isArray(parsed.deleted) ? parsed.deleted : [],
      },
    };
  } catch {
    return { data: EMPTY_OVERRIDES, corrupt: true };
  }
}

function saveOverrides(value) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    /* localStorage bisa diblokir di mode private */
  }
}

/**
 * Fake Store API mensimulasikan POST/PUT/DELETE tanpa menyimpan data.
 * Hook ini tetap memanggil endpoint asli, lalu menyimpan hasilnya secara lokal
 * supaya perubahan tetap terlihat setelah refresh.
 */
export function usePropertyStore() {
  const initial = useMemo(
    () => (typeof window === "undefined" ? { data: EMPTY_OVERRIDES, corrupt: false } : readOverrides()),
    []
  );
  const [overrides, setOverrides] = useState(initial.data);
  const [storageCorrupt] = useState(initial.corrupt);
  // Data rusak tidak boleh ditimpa sebelum pengguna melihat peringatan.
  const blocked = useRef(initial.corrupt);

  useEffect(() => {
    if (blocked.current) return;
    saveOverrides(overrides);
  }, [overrides]);

  const apply = useCallback((list = []) => {
    const deleted = new Set(overrides.deleted.map(String));
    const patch = (item) => ({
      ...item,
      ...(overrides.updated[item.id] ?? overrides.updated[String(item.id)] ?? {}),
    });
    return [...overrides.created, ...list].map(patch).filter((item) => !deleted.has(String(item.id)));
  }, [overrides]);

  const create = useCallback(async (payload) => {
    const result = await productService.create(payload);
    const stamp = result?.id ?? Date.now();
    const record = {
      ...payload,
      id: `local-${stamp}`,
      listingId: `local-${stamp}`,
      fakeId: result?.id ?? stamp,
      local: true,
      reviews: 0,
      rating: 0,
    };
    setOverrides((prev) => ({ ...prev, created: [record, ...prev.created] }));
    return record;
  }, []);

  const update = useCallback(async (id, payload) => {
    await productService.update(id, payload);
    const patch = { ...payload };
    setOverrides((prev) => ({
      ...prev,
      updated: {
        ...prev.updated,
        [String(id)]: { ...(prev.updated[String(id)] ?? {}), ...patch },
      },
    }));
    return patch;
  }, []);

  const remove = useCallback(async (id) => {
    await productService.remove(id);
    setOverrides((prev) => ({
      ...prev,
      deleted: Array.from(new Set([...prev.deleted, String(id)])),
      created: prev.created.filter((item) => String(item.id) !== String(id)),
    }));
  }, []);

  const reset = useCallback(() => {
    setOverrides({ created: [], updated: {}, deleted: [] });
  }, []);

  const counts = useMemo(
    () => ({
      created: overrides.created.length,
      updated: Object.keys(overrides.updated).length,
      deleted: overrides.deleted.length,
    }),
    [overrides]
  );

  return { overrides, apply, create, update, remove, reset, counts, storageCorrupt };
}
