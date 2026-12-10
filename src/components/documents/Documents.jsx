import { useEffect, useRef, useState } from "react";
import { Download, ExternalLink, Eye, FileImage, FileText, FileX } from "lucide-react";
import { Modal, Spinner } from "../ui/primitives";

const IMAGE_TYPES = ["jpg", "jpeg", "png", "gif", "webp", "bmp"];

const pathOf = (url) => {
  try {
    return decodeURIComponent(new URL(url, window.location.origin).pathname);
  } catch {
    return String(url);
  }
};

const extensionOf = (url) => {
  const match = pathOf(url).match(/\.([a-z0-9]+)$/i);
  return match ? match[1].toLowerCase() : "";
};

/** Uploaded keys look like `name-<timestamp>.ext`; drop the timestamp for display. */
const fileNameOf = (url) =>
  (pathOf(url).split("/").pop() || "document").replace(/-\d{13}(?=\.[a-z0-9]+$|$)/i, "");

const fetchBlob = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Request failed with ${response.status}`);
  return response.blob();
};

const Message = ({ children }) => (
  <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-sm text-muted-foreground">
    <FileX className="size-8 text-gold" aria-hidden="true" />
    {children}
  </div>
);

const Loading = () => (
  <div className="flex h-full items-center justify-center" role="status" aria-label="Loading document">
    <Spinner className="size-7 text-gold" />
  </div>
);

const ImagePreview = ({ url, label }) => {
  const [state, setState] = useState("loading");
  if (state === "error") return <Message>This image could not be loaded.</Message>;
  return (
    <>
      {state === "loading" && <Loading />}
      <img
        src={url}
        alt={label}
        onLoad={() => setState("ready")}
        onError={() => setState("error")}
        className={state === "ready" ? "mx-auto h-full w-full object-contain" : "hidden"}
      />
    </>
  );
};

const PdfPreview = ({ url, label }) => {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    let objectUrl;
    let cancelled = false;
    fetchBlob(url)
      .then((blob) => {
        if (cancelled) return;
        // Force the PDF type so a file stored as octet-stream still renders.
        objectUrl = URL.createObjectURL(new Blob([blob], { type: "application/pdf" }));
        setSrc(objectUrl);
      })
      // Storage may not allow cross-origin reads; the frame can still load the link.
      .catch(() => !cancelled && setSrc(url));
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url]);

  if (!src) return <Loading />;
  return <iframe src={src} title={label} className="h-full w-full border-0 bg-white" />;
};

const DocxPreview = ({ url }) => {
  const containerRef = useRef(null);
  const [state, setState] = useState("loading");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [{ renderAsync }, blob] = await Promise.all([import("docx-preview"), fetchBlob(url)]);
        const target = document.createElement("div");
        // altChunks embed raw HTML from the uploaded file, so they stay off.
        await renderAsync(blob, target, undefined, { renderAltChunks: false });
        target.querySelectorAll("a[href]").forEach((link) => {
          if (!/^(https?:|mailto:|#)/i.test(link.getAttribute("href"))) link.removeAttribute("href");
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        });
        if (cancelled) return;
        containerRef.current?.replaceChildren(target);
        setState("ready");
      } catch (error) {
        console.error("Error previewing document:", error);
        if (!cancelled) setState("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [url]);

  return (
    <>
      {state === "loading" && <Loading />}
      {state === "error" && (
        <Message>This Word file could not be previewed. Use Download to open it.</Message>
      )}
      <div ref={containerRef} className={state === "ready" ? "h-full overflow-auto" : "hidden"} />
    </>
  );
};

const Preview = ({ doc }) => {
  const type = extensionOf(doc.url);
  if (IMAGE_TYPES.includes(type)) return <ImagePreview url={doc.url} label={doc.label} />;
  if (type === "pdf") return <PdfPreview url={doc.url} label={doc.label} />;
  if (type === "docx") return <DocxPreview url={doc.url} />;
  return (
    <Message>
      <p>
        A preview isn&apos;t available for {type ? `.${type}` : "this type of"} files. Use Download to
        open it.
      </p>
    </Message>
  );
};

const ViewerDialog = ({ doc, onClose }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadFailed, setDownloadFailed] = useState(false);

  const handleDownload = async () => {
    setIsDownloading(true);
    setDownloadFailed(false);
    try {
      const objectUrl = URL.createObjectURL(await fetchBlob(doc.url));
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = fileNameOf(doc.url);
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (error) {
      console.error("Error downloading document:", error);
      setDownloadFailed(true);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={doc.label} size="max-w-4xl" dismissOnOverlay>
      <p className="truncate text-xs text-muted-foreground">{fileNameOf(doc.url)}</p>
      <div className="mt-3 h-[65vh] overflow-hidden rounded-lg border border-border bg-secondary">
        <Preview key={doc.url} doc={doc} />
      </div>
      {downloadFailed && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          The file couldn&apos;t be downloaded directly.{" "}
          <a href={doc.url} target="_blank" rel="noopener noreferrer" className="font-bold underline">
            Open it in a new tab <ExternalLink className="inline size-3.5" />
          </a>{" "}
          and save it from there.
        </p>
      )}
      <div className="mt-4 flex justify-end gap-3">
        <button type="button" onClick={onClose} className="btn-outline">
          Close
        </button>
        <button type="button" onClick={handleDownload} disabled={isDownloading} className="btn-gold">
          {isDownloading ? <Spinner /> : <Download className="size-4" />}
          {isDownloading ? "Downloading..." : "Download"}
        </button>
      </div>
    </Modal>
  );
};

export const EmptyDocuments = ({ message }) => (
  <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border px-4 py-6 text-center">
    <FileX className="size-6 text-muted-foreground" aria-hidden="true" />
    <p className="text-sm text-muted-foreground">{message}</p>
  </div>
);

/** Buttons that open each document in a dialog, or a placeholder when there are none. */
export const DocumentList = ({ documents, emptyMessage = "No documents uploaded." }) => {
  const [active, setActive] = useState(null);

  if (!documents.length) return <EmptyDocuments message={emptyMessage} />;

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {documents.map((doc, idx) => {
          const Icon = IMAGE_TYPES.includes(extensionOf(doc.url)) ? FileImage : FileText;
          return (
            <button
              key={`${doc.url}-${idx}`}
              type="button"
              onClick={() => setActive(doc)}
              className="btn-outline btn-sm inline-flex items-center gap-1.5"
              title={`View ${fileNameOf(doc.url)}`}
            >
              <Icon className="size-3.5 text-gold" />
              <span>{doc.label}</span>
              <Eye className="size-3" />
            </button>
          );
        })}
      </div>
      {active && <ViewerDialog doc={active} onClose={() => setActive(null)} />}
    </>
  );
};
