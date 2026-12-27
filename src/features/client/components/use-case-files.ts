"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FileType } from "@/types/domain";
import { uploads } from "../api/client-api";
import { uploadFile } from "../api/upload-file";
import type { UploadStep } from "../api/upload-file";

export interface CaseFileItem {
  key: string;
  file: File;
  type: FileType;
  /** null: waiting for its turn. */
  step: UploadStep | null;
  /** Set once the API confirmed the file arrived identical. */
  uploadId?: string;
  sha256?: string;
  error?: string;
}

export const MAX_FILES = 20;

const isSameFile = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

/** The files of a case being written: each starts uploading when chosen, one at a time. */
export function useCaseFiles() {
  const [items, setItems] = useState<CaseFileItem[]>([]);
  const queue = useRef(Promise.resolve());
  const controllers = useRef(new Map<string, AbortController>());

  const patch = useCallback(
    (key: string, change: Partial<CaseFileItem>) =>
      setItems((all) => all.map((item) => (item.key === key ? { ...item, ...change } : item))),
    [],
  );

  const enqueue = useCallback(
    (key: string, file: File) => {
      const controller = new AbortController();
      controllers.current.set(key, controller);
      const { signal } = controller;
      queue.current = queue.current.then(async () => {
        if (signal.aborted) return;
        try {
          const upload = await uploadFile(file, { signal, onStep: (step) => patch(key, { step }) });
          patch(key, { uploadId: upload.id, sha256: upload.sha256 });
        } catch (error) {
          if (!signal.aborted) patch(key, { error: (error as Error).message });
        }
      });
    },
    [patch],
  );

  useEffect(() => {
    const running = controllers.current;
    return () => running.forEach((controller) => controller.abort());
  }, []);

  function add(files: File[]) {
    const added = files
      .filter(
        (file, i) =>
          !items.some((item) => isSameFile(item.file, file)) && files.findIndex((f) => isSameFile(f, file)) === i,
      )
      .slice(0, MAX_FILES - items.length)
      .map((file): CaseFileItem => ({ key: crypto.randomUUID(), file, type: "questioned", step: null }));
    setItems((all) => [...all, ...added]);
    added.forEach((item) => enqueue(item.key, item.file));
  }

  function remove({ key, uploadId }: CaseFileItem) {
    controllers.current.get(key)?.abort();
    setItems((all) => all.filter((item) => item.key !== key));
    // Best effort: what is not cancelled expires by itself.
    if (uploadId) void uploads.cancel(uploadId).catch(() => {});
  }

  function retry({ key, file }: CaseFileItem) {
    patch(key, { error: undefined, step: null });
    enqueue(key, file);
  }

  return {
    items,
    add,
    remove,
    retry,
    setType: (key: string, type: FileType) => patch(key, { type }),
    isSending: items.some((item) => !item.uploadId && !item.error),
    allReceived: items.length > 0 && items.every((item) => item.uploadId),
  };
}
