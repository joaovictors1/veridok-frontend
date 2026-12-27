import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/request";
import { uploads } from "../client-api";
import { refusalOf, uploadFile } from "../upload-file";

vi.mock("../client-api", () => ({ uploads: { begin: vi.fn(), sendPart: vi.fn(), complete: vi.fn() } }));

const CONTENT = "%PDF-1.7 conteúdo";
const file = new File([CONTENT], "contrato.pdf");
const begun = {
  id: "u",
  sha256: "",
  partBytes: 4,
  partCount: Math.ceil(file.size / 4),
  receivedParts: [],
  completed: false,
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(uploads.begin).mockResolvedValue(begun);
  vi.mocked(uploads.complete).mockResolvedValue({ ...begun, completed: true });
});

const sentBytes = async () =>
  Buffer.concat(
    await Promise.all(vi.mocked(uploads.sendPart).mock.calls.map(async (c) => Buffer.from(await c[2].arrayBuffer()))),
  );

describe("uploadFile", () => {
  it("declares the file's SHA-256 and sends exactly its bytes, in order", async () => {
    await uploadFile(file);
    expect(uploads.begin).toHaveBeenCalledWith(file, createHash("sha256").update(CONTENT).digest("hex"), undefined);
    expect((await sentBytes()).toString()).toBe(CONTENT);
  });

  it("continues from the parts already received", async () => {
    vi.mocked(uploads.begin).mockResolvedValue({ ...begun, receivedParts: [0, 1] });
    await uploadFile(file);
    expect(vi.mocked(uploads.sendPart).mock.calls[0][1]).toBe(2);
  });

  it("sends a part again when the connection drops, but not when the API refuses it", async () => {
    vi.useFakeTimers();
    vi.mocked(uploads.sendPart).mockRejectedValueOnce(new ApiError(0, "offline"));
    const sending = uploadFile(file);
    await vi.waitFor(() => expect(uploads.sendPart).toHaveBeenCalled());
    await vi.runAllTimersAsync();
    await sending;
    expect(uploads.sendPart).toHaveBeenCalledTimes(begun.partCount + 1);
    vi.useRealTimers();

    vi.mocked(uploads.complete).mockRejectedValue(new ApiError(409, "não é idêntico"));
    await expect(uploadFile(file)).rejects.toThrow("não é idêntico");
    expect(uploads.complete).toHaveBeenCalledTimes(2);
  });

  it("refuses what the API would refuse anyway", () => {
    expect(refusalOf(new File([], "a.pdf"))).toMatch(/vazio/);
    expect(refusalOf(new File(["x"], "a.docx"))).toMatch(/PDF, JPG/);
    expect(refusalOf(new File(["x"], "IMG_01.HEIC"))).toBeUndefined();
  });
});
