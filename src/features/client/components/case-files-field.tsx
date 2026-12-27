"use client";

import { FileUp, ShieldCheck } from "lucide-react";
import { useId, useState } from "react";
import { Button, Select, selectOptions } from "@/components/ui";
import { HashInk } from "@/components/shared/hash-ink";
import { FILE_TYPE_LABELS } from "@/lib/constants";
import { formatBytes } from "@/lib/format";
import type { FileType } from "@/types/domain";
import { ACCEPTED_FILES, MAX_FILE_MB } from "../api/upload-file";
import styles from "./case-files-field.module.css";
import { UploadProgress } from "./upload-progress";
import { MAX_FILES } from "./use-case-files";
import type { CaseFileItem, useCaseFiles } from "./use-case-files";

const TYPES = (["questioned", "standard", "test"] satisfies FileType[]).map(
  (type) => [type, FILE_TYPE_LABELS[type]] as const,
);

/** Chooses the files of a case and shows each one arriving, down to its SHA-256. */
export function CaseFilesField({ files }: { files: ReturnType<typeof useCaseFiles> }) {
  const id = useId();
  const [over, setOver] = useState(false);

  return (
    <div className={styles.field}>
      <div
        className={styles.drop}
        data-over={over || undefined}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          files.add([...e.dataTransfer.files]);
        }}
      >
        <FileUp size={22} aria-hidden="true" />
        <label htmlFor={id}>Escolher arquivos</label>
        <input
          id={id}
          type="file"
          multiple
          accept={ACCEPTED_FILES}
          aria-describedby={`${id}-hint`}
          onChange={(e) => {
            files.add([...(e.target.files ?? [])]);
            e.target.value = "";
          }}
        />
        <p id={`${id}-hint`}>
          PDF, JPG, PNG, TIFF, HEIC, P7S, P7M ou XML. Até {MAX_FILE_MB} MB cada e {MAX_FILES} arquivos por caso.
        </p>
      </div>

      {files.items.length > 0 && (
        <ul className={styles.list} aria-label="Arquivos do caso">
          {files.items.map((item) => (
            <FileRow key={item.key} item={item} files={files} />
          ))}
        </ul>
      )}
    </div>
  );
}

function FileRow({ item, files }: { item: CaseFileItem; files: ReturnType<typeof useCaseFiles> }) {
  const { file } = item;
  return (
    <li className={styles.item}>
      <div className={styles.text}>
        <strong>{file.name}</strong>
        <span className={styles.meta}>{formatBytes(file.size)}</span>
        {item.sha256 ? (
          <span className={styles.received}>
            <ShieldCheck size={14} aria-hidden="true" /> Chegou idêntico · SHA-256{" "}
            <HashInk value={item.sha256} group={8} />
          </span>
        ) : item.error ? (
          <span className={styles.error} role="alert">
            {item.error}
          </span>
        ) : item.step ? (
          <UploadProgress step={item.step} />
        ) : (
          <span className={styles.meta}>Na fila</span>
        )}
      </div>
      <div className={styles.controls}>
        <Select
          aria-label={`Tipo de ${file.name}`}
          value={item.type}
          onChange={(e) => files.setType(item.key, e.target.value as FileType)}
        >
          {selectOptions(TYPES)}
        </Select>
        {item.error && (
          <Button size="sm" onClick={() => files.retry(item)}>
            Tentar de novo
          </Button>
        )}
        <Button size="sm" variant="outline" onClick={() => files.remove(item)} aria-label={`Remover ${file.name}`}>
          Remover
        </Button>
      </div>
    </li>
  );
}
