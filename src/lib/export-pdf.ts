"use client";

export interface ExportPdfOptions {
  element: HTMLElement;
  filename: string;
}

/**
 * 将指定报告 DOM 节点导出为高清多页 A4 PDF 文件并直接触发浏览器下载。
 * 使用 html-to-image（原生浏览器渲染，兼容 Tailwind v4 oklch 颜色、中文字体与 Recharts SVG）
 * 配合 jsPDF 自动按 A4 尺寸分页，并动态按需加载不增加首屏体积。
 */
export async function exportElementToPdf({
  element,
  filename,
}: ExportPdfOptions): Promise<void> {
  const [{ toPng }, { jsPDF }] = await Promise.all([
    import("html-to-image"),
    import("jspdf"),
  ]);

  // 过滤所有带 no-print 类名的交互按钮
  const filter = (node: HTMLElement) => {
    if (node instanceof HTMLElement && node.classList?.contains("no-print")) {
      return false;
    }
    return true;
  };

  const dataUrl = await toPng(element, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: "#f7faf8",
    filter,
  });

  const img = await loadImage(dataUrl);

  // A4 纵向尺寸（单位：mm）
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = pdf.internal.pageSize.getWidth(); // 210mm
  const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm
  const margin = 10; // 四周留白 10mm
  const contentWidth = pageWidth - margin * 2; // 190mm
  const contentHeight = pageHeight - margin * 2; // 277mm

  const imgWidthMm = contentWidth;
  const imgHeightMm = (img.height * imgWidthMm) / img.width;

  // 若单页放得下，直接居中输出
  if (imgHeightMm <= contentHeight) {
    pdf.addImage(
      dataUrl,
      "PNG",
      margin,
      margin,
      imgWidthMm,
      imgHeightMm,
      undefined,
      "FAST"
    );
  } else {
    // 超过单页高度时，按 A4 有效页高切片成多张 canvas 逐页写入，避免单页上下边缘内容重叠错位
    const pxPerMm = img.width / imgWidthMm;
    const pageSliceHeightPx = Math.floor(contentHeight * pxPerMm);
    let offsetY = 0;
    let pageIndex = 0;

    while (offsetY < img.height) {
      const sliceHeightPx = Math.min(pageSliceHeightPx, img.height - offsetY);
      const sliceCanvas = document.createElement("canvas");
      sliceCanvas.width = img.width;
      sliceCanvas.height = sliceHeightPx;
      const ctx = sliceCanvas.getContext("2d");
      if (!ctx) {
        throw new Error("浏览器 Canvas 初始化失败");
      }

      ctx.fillStyle = "#f7faf8";
      ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      ctx.drawImage(
        img,
        0,
        offsetY,
        img.width,
        sliceHeightPx,
        0,
        0,
        img.width,
        sliceHeightPx
      );

      const sliceDataUrl = sliceCanvas.toDataURL("image/png");
      const sliceHeightMm = sliceHeightPx / pxPerMm;

      if (pageIndex > 0) {
        pdf.addPage();
      }
      pdf.addImage(
        sliceDataUrl,
        "PNG",
        margin,
        margin,
        imgWidthMm,
        sliceHeightMm,
        undefined,
        "FAST"
      );

      offsetY += sliceHeightPx;
      pageIndex += 1;
    }
  }

  const safeName = filename.endsWith(".pdf") ? filename : `${filename}.pdf`;
  pdf.save(safeName);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("报告图像渲染失败"));
    img.src = src;
  });
}
