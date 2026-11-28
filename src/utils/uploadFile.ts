export const ensureGzipped = async (file: File): Promise<File> => {
  if (file.name.endsWith(".gz")) return file;
  const stream = file.stream().pipeThrough(new CompressionStream("gzip"));
  const blob = await new Response(stream).blob();
  return new File([blob], `${file.name}.gz`, { type: "application/gzip" });
};

export const uploadWithProgress = (
  url: string,
  lang: string,
  formData: FormData,
  onProgress: (percent: number) => void,
): Promise<unknown> => {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url, true);
    xhr.withCredentials = true;
    xhr.setRequestHeader("Accept-Language", lang);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      let data: unknown = null;
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        data = xhr.responseText;
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(data);
      } else {
        reject({ status: xhr.status, data });
      }
    };

    xhr.onerror = () => reject({ status: "FETCH_ERROR", data: null });

    xhr.send(formData);
  });
};
