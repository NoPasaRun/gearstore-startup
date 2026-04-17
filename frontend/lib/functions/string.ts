const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      resolve(result)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

const normalizeJSON: any = (data: any) => {
    if (Array.isArray(data)) {
        return data.map(normalizeJSON);
    }

    if (data !== null && typeof data === 'object') {
        return Object.keys(data).reduce((acc, key) => {
            const newKey = key === "None" ? null : key;
            let value = data[key];
            if (value === "None") {
                value = null;
            } else {
                value = normalizeJSON(value);
            }
            // @ts-ignore
            acc[newKey] = value;
            return acc;
        }, {});
    }
    return data === "None" ? null : data;
};

const utils = {fileToBase64, normalizeJSON}
export default utils;